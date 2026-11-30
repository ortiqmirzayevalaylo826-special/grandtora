import { Controller, Get, Module, ServiceUnavailableException } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule, PrismaService } from './prisma/prisma.module';
import { MailModule } from './mail/mail.module';
import { AuthModule } from './auth/auth.module';
import { ScholarshipsModule } from './scholarships/scholarships.module';
import { MeModule } from './me/me.module';
import { AdminModule } from './admin/admin.module';
import { JobsModule } from './jobs/jobs.module';
import { StorageModule } from './storage/storage.module';
import { PublicModule } from './public/public.module';
import { InboxModule } from './admin/inbox.module';
import { PanelModule } from './admin/panel.module';
import { PushModule } from './push/push.module';

/** Render sog'liq tekshiruvi */
@SkipThrottle()
@Controller('health')
export class HealthController {
  constructor(private db: PrismaService) {}
  @Get() ok() { return { ok: true, t: Date.now() }; }
  /** Bazani ham tekshiradi (keep-alive shu manzilga murojaat qiladi => Supabase uxlab qolmaydi). */
  @Get('db') async dbOk() {
    try { await this.db.ping(); return { ok: true, db: true, t: Date.now() }; }
    catch { throw new ServiceUnavailableException('db_unreachable'); }
  }
}

@Module({
  controllers: [HealthController],
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]), // umumiy tezlik cheklovi
    ScheduleModule.forRoot(),
    JwtModule.register({ global: true }),
    PrismaModule, MailModule, StorageModule, AuthModule, ScholarshipsModule, MeModule, AdminModule, InboxModule, PanelModule, PublicModule, JobsModule, PushModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
