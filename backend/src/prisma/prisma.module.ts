import { Global, Injectable, Logger, Module, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * Bepul rejada (Supabase + Render) baza ulanishi vaqti-vaqti bilan uziladi yoki sekin "uyg'onadi".
 * Shu uchun: (1) ulanish/pool kutish vaqtlari uzaytiriladi, (2) ulanish xatolarida so'rov avtomatik qayta uriniladi,
 * (3) ishga tushishda baza javob bermasa ham server yiqilmaydi.
 */
function tuneUrl(raw?: string): string | undefined {
  if (!raw) return raw;
  try {
    const u = new URL(raw);
    if (!u.searchParams.has('connect_timeout')) u.searchParams.set('connect_timeout', '30');
    if (!u.searchParams.has('pool_timeout')) u.searchParams.set('pool_timeout', '30');
    if (!u.searchParams.has('connection_limit')) u.searchParams.set('connection_limit', '5');
    if (u.port === '6543' && !u.searchParams.has('pgbouncer')) u.searchParams.set('pgbouncer', 'true');
    return u.toString();
  } catch {
    return raw;
  }
}

const CONN_CODES = new Set(['P1001', 'P1002', 'P1008', 'P1017', 'P2024']);
function isConnError(e: any): boolean {
  if (!e) return false;
  if (CONN_CODES.has(e.code)) return true;
  if (e.name === 'PrismaClientInitializationError') return true;
  const m = String(e.message ?? '');
  return /Can't reach database server|Server has closed the connection|Connection (terminated|reset|refused)|timed out fetching a new connection/i.test(m);
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger('Prisma');

  constructor() {
    const url = tuneUrl(process.env.DATABASE_URL);
    super(url ? { datasources: { db: { url } } } : undefined);
    this.$use(async (params, next) => {
      for (let i = 0; ; i++) {
        try {
          return await next(params);
        } catch (e: any) {
          if (params.runInTransaction || i >= 3 || !isConnError(e)) throw e;
          this.logger.warn(`DB ulanish xatosi, qayta uriniladi (${i + 1}/3): ${e?.code ?? e?.name}`);
          await sleep(2000 * (i + 1));
        }
      }
    });
  }

  async onModuleInit() {
    for (let i = 1; i <= 5; i++) {
      try { await this.$connect(); return; } catch (e: any) {
        this.logger.warn(`Bazaga ulanib bo'lmadi (${i}/5): ${e?.message?.split('\n')[0]}`);
        await sleep(3000 * i);
      }
    }
    this.logger.error("Baza hozircha javob bermayapti; server ishlashda davom etadi, so'rovlar qayta uriniladi.");
  }

  /** Sog'liq tekshiruvi uchun: bazaga haqiqiy so'rov (Supabase "faol" deb hisoblaydi). */
  async ping() { await this.$queryRaw`SELECT 1`; }
}

@Global()
@Module({ providers: [PrismaService], exports: [PrismaService] })
export class PrismaModule {}
