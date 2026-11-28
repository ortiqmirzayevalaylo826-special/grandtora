'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/client';
import { useL, useToast } from './admin/kit';
import { Icon } from './ui';
import { getPrefs, Prefs, setPrefs, showSystem } from './useInbox';

type Perm = 'granted' | 'denied' | 'default' | 'unsupported';

const b64 = (s: string) => { const p = '='.repeat((4 - (s.length % 4)) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, (c) => c.charCodeAt(0)); };
const pushSupported = () => typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window;
async function swReg() { await navigator.serviceWorker.register('/sw.js').catch(() => undefined); return navigator.serviceWorker.ready; }
/** Qurilmani serverga obuna qiladi (ilova yopiq bo'lsa ham xabar kelishi uchun). */
async function pushSubscribe(reminders: boolean) {
  const reg = await swReg();
  const k = await api<{ key: string; ready: boolean }>('/me/push/key');
  if (!k.ready || !k.key) throw new Error('push_unavailable');
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(k.key) }));
  const j = sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
  await api('/me/push/subscribe', { method: 'POST', body: { endpoint: j.endpoint, keys: j.keys, reminders } });
}
async function pushUnsubscribe() {
  if (!pushSupported()) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (sub) { await api('/me/push/unsubscribe', { method: 'POST', body: { endpoint: sub.endpoint } }).catch(() => undefined); await sub.unsubscribe().catch(() => undefined); }
}

/** Bildirishnoma sozlamalari: telefon ekrani xabari, kunlik hisobot, eslatma va maslahatlar (shaxsiy_yordamchi'dagi kabi). */
export default function NotifSettings() {
  const L = useL();
  const toast = useToast();
  const { user } = useAuth();
  const uid = user?.id ?? '';
  const [p, setP] = useState<Prefs>({ sys: false, daily: true, tips: true });
  const [perm, setPerm] = useState<Perm>('default');
  const [pushOn, setPushOn] = useState(false);
  const [ios, setIos] = useState(false);
  useEffect(() => {
    if (!uid) return;
    setP(getPrefs(uid));
    setPerm(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone;
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone);
    if (pushSupported()) navigator.serviceWorker.getRegistration().then((r) => r?.pushManager.getSubscription()).then((s) => {
      setPushOn(!!s);
      // avval "ekranda xabar" yoqilgan, lekin serverga obuna bo'lmagan qurilma: jimgina obuna qilamiz
      const pr = getPrefs(uid);
      if (!s && pr.sys && typeof Notification !== 'undefined' && Notification.permission === 'granted') pushSubscribe(pr.tips).then(() => setPushOn(true)).catch(() => undefined);
    }).catch(() => undefined);
  }, [uid]);
  const save = (n: Prefs) => { setP(n); setPrefs(uid, n); };
  async function toggleSys() {
    if (p.sys) { save({ ...p, sys: false }); await pushUnsubscribe(); setPushOn(false); return; }
    if (typeof Notification === 'undefined') { setPerm('unsupported'); return; }
    const r = perm === 'granted' ? 'granted' : await Notification.requestPermission();
    setPerm(r);
    if (r === 'granted') {
      save({ ...p, sys: true });
      try { if (pushSupported()) { await pushSubscribe(p.tips); setPushOn(true); toast('ok', L('Yoqildi: ilova yopiq bo\'lsa ham xabar keladi', 'Включено: уведомления придут и при закрытом приложении', 'Enabled: you will get notifications even when the app is closed')); } else toast('ok', L('Yoqildi (faqat ilova ochiq paytda)', 'Включено (только при открытом приложении)', 'Enabled (only while the app is open)')); }
      catch { toast('ok', L('Yoqildi (faqat ilova ochiq paytda)', 'Включено (только при открытом приложении)', 'Enabled (only while the app is open)')); }
    }
    else toast('err', L('Ruxsat berilmadi. Brauzer sozlamalaridan ruxsat bering.', 'Разрешение не выдано. Разрешите в настройках браузера.', 'Permission not granted. Allow it in browser settings.'));
  }
  async function test() {
    if (pushOn) {
      try { const r = await api<{ sent: number }>('/me/push/test', { method: 'POST', body: {} }); if (r.sent > 0) { toast('ok', L('Yuborildi: ekranning tepasiga qarang', 'Отправлено: смотрите вверху экрана', 'Sent: check the top of your screen')); return; } } catch { /* mahalliy xabarga o'tamiz */ }
    }
    const ok = await showSystem('Grantora', L('Bildirishnoma ishlayapti ✅', 'Уведомления работают ✅', 'Notifications are working ✅'), 'test');
    toast(ok ? 'ok' : 'err', ok ? L('Yuborildi: ekranning tepasiga qarang', 'Отправлено: смотрите вверху экрана', 'Sent: check the top of your screen') : L("Yuborib bo'lmadi", 'Не удалось отправить', 'Could not send'));
  }
  const Sw = ({ on, onClick, label, disabled }: { on: boolean; onClick: () => void; label: string; disabled?: boolean }) => (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={onClick} className={`relative h-7 w-12 shrink-0 rounded-full transition disabled:opacity-40 ${on ? 'bg-primary' : 'bg-navy/20'}`}><i className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} /></button>
  );
  const row = (ic: string, title: string, sub: string, right: React.ReactNode) => (
    <div className="flex items-center gap-3 border-b border-[#E5E7EB] py-3 last:border-0">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-primary"><Icon name={ic} className="h-5 w-5" /></span>
      <span className="min-w-0 flex-1"><b className="block text-sm text-navy">{title}</b><small className="text-muted">{sub}</small></span>{right}
    </div>
  );
  const sysOn = p.sys && perm === 'granted';
  return (
    <div>
      {perm === 'denied' && <p className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{L('Bildirishnoma brauzer sozlamalarida bloklangan. Sayt sozlamalaridan ruxsat bering.', 'Уведомления заблокированы в браузере. Разрешите их в настройках сайта.', 'Notifications are blocked in the browser. Allow them in site settings.')}</p>}
      {perm === 'unsupported' && <p className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{L("Bu qurilma tizim bildirishnomasini qo'llamaydi. Xabarlar faqat qo'ng'iroqchada ko'rinadi.", 'Это устройство не поддерживает системные уведомления. Сообщения видны только в колокольчике.', 'This device does not support system notifications. Messages show only in the bell.')}</p>}
      {ios && <p className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{L("iPhone'da avval saytni «Ulashish → Bosh ekranga qo'shish» orqali o'rnating, keyin shu yerdan yoqing. Shundan keyin xabar tepada chiqadi.", 'На iPhone сначала установите сайт через «Поделиться → На экран Домой», затем включите здесь.', 'On iPhone, first add the site to your Home Screen (Share → Add to Home Screen), then enable it here.')}</p>}
      <h3 className="mb-1 text-sm font-bold uppercase tracking-wide text-muted">{L('Telefon / kompyuter ekrani', 'Экран телефона / компьютера', 'Phone / desktop screen')}</h3>
      {row('bell', L('Ekranda xabar chiqarish', 'Показывать на экране', 'Show on screen'), sysOn ? (pushOn ? L("Yoqilgan: ilova yopiq bo'lsa ham xabar keladi", 'Включено: придёт и при закрытом приложении', 'On: works even when the app is closed') : L('Yoqilgan: ilova ochiq paytda', 'Включено: при открытом приложении', 'On: while the app is open')) : L("Telegram kabi tepada chiqadigan xabar", 'Всплывающее сообщение как в Telegram', 'A pop-up like Telegram'), <Sw on={sysOn} onClick={toggleSys} label="system" disabled={perm === 'unsupported'} />)}
      {sysOn && row('send', L("Sinab ko'rish", 'Проверить', 'Test'), L('Hozir test xabar yuboriladi', 'Сейчас придёт тестовое сообщение', 'Sends a test message now'), <button className="btn btn-ghost !h-9 text-xs" onClick={test}>{L('Yuborish', 'Отправить', 'Send')}</button>)}
      <h3 className="mb-1 mt-5 text-sm font-bold uppercase tracking-wide text-muted">{L('Qanday xabarlar', 'Какие уведомления', 'What to notify')}</h3>
      {row('chart', L('Kunlik hisobot', 'Ежедневный отчёт', 'Daily report'), L('Saqlangan grantlar, arizalar va eng yaqin muddat', 'Сохранённые гранты, заявки и ближайший срок', 'Saved grants, applications and the nearest deadline'), <Sw on={p.daily} onClick={() => save({ ...p, daily: !p.daily })} label="daily" />)}
      {row('alert', L('Eslatma va maslahatlar', 'Напоминания и советы', 'Reminders and tips'), L("Yaqin muddat, to'ldirilmagan profil, yuklanmagan hujjatlar", 'Близкие сроки, неполный профиль, нет документов', 'Close deadlines, incomplete profile, missing documents'), <Sw on={p.tips} onClick={() => { const v = !p.tips; save({ ...p, tips: v }); if (pushOn) pushSubscribe(v).catch(() => undefined); }} label="tips" />)}
      <p className="mt-3 text-xs text-muted">{L("Qo'ng'iroqcha (yuqorida) doim ishlaydi. Administrator xabarlari va shikoyat javoblari o'chirib bo'lmaydi.", 'Колокольчик работает всегда. Сообщения администратора и ответы по жалобам отключить нельзя.', 'The bell always works. Admin messages and complaint replies cannot be switched off.')}</p>
    </div>
  );
}
