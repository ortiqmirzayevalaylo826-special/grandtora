import { Body, Controller, Get, Injectable, Logger, Module, OnModuleInit, Post, BadRequestException, UseGuards } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { Type } from 'class-transformer';
import { IsBoolean, IsDefined, IsOptional, IsString, MaxLength, ValidateNested } from 'class-validator';
import * as webpush from 'web-push';
import { PrismaService } from '../prisma/prisma.module';
import { AuthUser, CurrentUser, JwtAuthGuard } from '../common/auth';

/**
 * Telefon ekraniga xabar (Web Push, VAPID). Bepul: qo'shimcha xizmat yoki hisob kerak emas.
 * Kalitlar: VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY (ixtiyoriy). Berilmasa, birinchi ishga tushishda avtomatik yaratilib bazada saqlanadi.
 * Yangi Notification yozuvlari har 15 soniyada tekshiriladi va obuna bo'lgan qurilmalarga yuboriladi (pushedAt bilan takrorlanmaydi).
 */
const HOSTS = [/(^|\.)googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)notify\.windows\.com$/];
const allowed = (endpoint: string) => { try { const u = new URL(endpoint); return u.protocol === 'https:' && HOSTS.some((r) => r.test(u.hostname)); } catch { return false; } };

class KeysDto { @IsString() @MaxLength(200) p256dh: string; @IsString() @MaxLength(100) auth: string }
class SubDto {
  @IsString() @MaxLength(1000) endpoint: string;
  @IsDefined() @ValidateNested() @Type(() => KeysDto) keys: KeysDto;
  @IsOptional() @IsBoolean() reminders?: boolean;
}
class EndpointDto { @IsString() @MaxLength(1000) endpoint: string }

type Msg = { title: string; body: string; url: string; tag: string };

@Injectable()
export class PushService implements OnModuleInit {
  private log = new Logger('Push');
  publicKey = '';
  ready = false;
  private busy = false;
  constructor(private db: PrismaService) {}

  async onModuleInit() {
    try { await this.init(); } catch (e) { this.log.warn(`Push ishga tushmadi: ${(e as Error).message}`); }
  }
  private async init() {
    let pub = process.env.VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
    if (!pub || !priv) {
      const read = async () => { const rows = await this.db.keyValue.findMany({ where: { key: { in: ['vapid_public', 'vapid_private'] } } }); return [rows.find((r) => r.key === 'vapid_public')?.value, rows.find((r) => r.key === 'vapid_private')?.value] as const; };
      [pub, priv] = await read();
      if (!pub || !priv) {
        const k = webpush.generateVAPIDKeys();
        await this.db.keyValue.createMany({ data: [{ key: 'vapid_public', value: k.publicKey }, { key: 'vapid_private', value: k.privateKey }], skipDuplicates: true });
        [pub, priv] = await read();
      }
    }
    if (!pub || !priv) return;
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@grantora.app', pub, priv);
    this.publicKey = pub; this.ready = true;
    this.log.log('Web Push tayyor');
  }

  private text(n: { id: string; type: string; payload: any }, locale: string, gt: string): Msg {
    const L = (uz: string, ru: string, en: string) => (locale === 'ru' ? ru : locale === 'en' ? en : uz);
    const p = n.payload ?? {};
    const pre = `/${locale === 'ru' || locale === 'en' ? locale : 'uz'}`;
    const m = (title: string, body: string, url: string): Msg => ({ title, body, url: pre + url, tag: n.id });
    if (n.type === 'DEADLINE_REMINDER') return m(L('Muddat yaqinlashmoqda', 'Приближается срок', 'Deadline approaching'), `${gt} · ${L(`${p.level} kun qoldi`, `осталось ${p.level} дн.`, `${p.level} days left`)}`, `/app/grants/${p.slug ?? ''}`);
    if (p.kind === 'application') {
      const t: Record<string, [string, string, string]> = {
        IN_REVIEW: ["Arizangiz ko'rib chiqilmoqda", 'Ваша заявка на рассмотрении', 'Your application is under review'],
        NEEDS_INFO: ["Arizangiz uchun qo'shimcha ma'lumot kerak", 'Нужна дополнительная информация по заявке', 'More information needed for your application'],
        APPROVED: ['Arizangiz qabul qilindi', 'Ваша заявка одобрена', 'Your application was approved'],
        REJECTED: ['Ariza rad etildi', 'Заявка отклонена', 'Application was declined'],
      };
      const x = t[p.status] ?? t.IN_REVIEW;
      return m(L(...x), `${p.title ?? ''}${p.body ? `: ${p.body}` : ''}`.slice(0, 160), '/app/applications');
    }
    if (p.kind === 'chat') return m(L('Administratordan yangi xabar', 'Новое сообщение от администратора', 'New message from the administrator'), String(p.body ?? '').slice(0, 160), '/app/messages');
    if (p.kind === 'complaint') return m(L("Shikoyatingiz bo'yicha javob", 'Ответ по жалобе', 'Reply to your complaint'), String(p.body || p.title || '').slice(0, 160), String(p.link ?? '/app/help'));
    return m(String(p.title ?? L('Tizim xabari', 'Системное сообщение', 'System notice')), String(p.body ?? '').slice(0, 160), String(p.link ?? '/app/notifications'));
  }

  private async deliver(subs: { id: string; endpoint: string; p256dh: string; auth: string }[], msg: Msg) {
    let sent = 0;
    for (const s of subs) {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(msg), { TTL: 86400, urgency: 'high' });
        sent++;
      } catch (e: any) {
        if (e?.statusCode === 404 || e?.statusCode === 410) await this.db.pushSubscription.deleteMany({ where: { id: s.id } }).catch(() => undefined);
        else this.log.warn(`Push yuborilmadi (${e?.statusCode ?? e?.message})`);
      }
    }
    return sent;
  }

  @Interval(15000)
  async flush() {
    if (!this.ready || this.busy) return;
    this.busy = true;
    try {
      const rows = await this.db.notification.findMany({
        where: { pushedAt: null, createdAt: { gt: new Date(Date.now() - 30 * 60_000) } }, orderBy: { createdAt: 'asc' }, take: 100,
        include: { user: { select: { locale: true, blockedAt: true, pushSubs: true } } },
      });
      if (!rows.length) return;
      const sids = [...new Set(rows.map((r) => (r.payload as any)?.scholarshipId).filter(Boolean))] as string[];
      const sch = sids.length ? await this.db.scholarship.findMany({ where: { id: { in: sids } }, include: { translations: true } }) : [];
      for (const n of rows) {
        const subs = n.user.blockedAt ? [] : n.user.pushSubs.filter((s) => n.type !== 'DEADLINE_REMINDER' || s.reminders);
        if (subs.length) {
          const s = sch.find((x) => x.id === (n.payload as any)?.scholarshipId);
          const gt = s ? (s.translations.find((t) => t.locale === n.user.locale) ?? s.translations[0])?.title ?? s.slug : '';
          await this.deliver(subs, this.text(n, n.user.locale, gt));
        }
      }
      await this.db.notification.updateMany({ where: { id: { in: rows.map((r) => r.id) } }, data: { pushedAt: new Date() } });
    } catch (e) {
      this.log.warn(`Push flush xatosi: ${(e as Error).message}`);
    } finally { this.busy = false; }
  }

  async test(userId: string, locale: string) {
    const subs = await this.db.pushSubscription.findMany({ where: { userId } });
    const L = (uz: string, ru: string, en: string) => (locale === 'ru' ? ru : locale === 'en' ? en : uz);
    return this.deliver(subs, { title: 'Grantora', body: L('Telefon xabari ishlayapti ✅', 'Уведомления на телефоне работают ✅', 'Phone notifications are working ✅'), url: `/${locale === 'ru' || locale === 'en' ? locale : 'uz'}/app`, tag: 'test' });
  }
}

@UseGuards(JwtAuthGuard)
@Controller('me/push')
export class PushController {
  constructor(private db: PrismaService, private push: PushService) {}
  @Get('key') key() { return { key: this.push.publicKey, ready: this.push.ready }; }
  @Post('subscribe') async subscribe(@CurrentUser() u: AuthUser, @Body() d: SubDto) {
    if (!this.push.ready) throw new BadRequestException('push_unavailable');
    if (!allowed(d.endpoint)) throw new BadRequestException('bad_endpoint');
    await this.db.pushSubscription.upsert({
      where: { endpoint: d.endpoint },
      update: { userId: u.id, p256dh: d.keys.p256dh, auth: d.keys.auth, reminders: d.reminders ?? true },
      create: { userId: u.id, endpoint: d.endpoint, p256dh: d.keys.p256dh, auth: d.keys.auth, reminders: d.reminders ?? true },
    });
    const all = await this.db.pushSubscription.findMany({ where: { userId: u.id }, orderBy: { createdAt: 'desc' }, select: { id: true } });
    if (all.length > 10) await this.db.pushSubscription.deleteMany({ where: { id: { in: all.slice(10).map((x) => x.id) } } });
    return { ok: true };
  }
  @Post('unsubscribe') async unsubscribe(@CurrentUser() u: AuthUser, @Body() d: EndpointDto) {
    await this.db.pushSubscription.deleteMany({ where: { userId: u.id, endpoint: d.endpoint } });
    return { ok: true };
  }
  @Post('test') async test(@CurrentUser() u: AuthUser) {
    const me = await this.db.user.findUnique({ where: { id: u.id }, select: { locale: true } });
    return { sent: await this.push.test(u.id, me?.locale ?? 'uz') };
  }
}

@Module({ controllers: [PushController], providers: [PushService] })
export class PushModule {}
