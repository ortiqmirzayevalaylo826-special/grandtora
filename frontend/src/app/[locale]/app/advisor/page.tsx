'use client';
import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import { api } from '@/lib/client';
import { Icon, PageHead } from '@/components/ui';

type Block = { kind: 'intro' | 'tip' | 'warn' | 'grant' | 'outro'; text: string; link?: string };
type Msg = { id: number; from: 'me'; text: string } | { id: number; from: 'bot'; topic: string; blocks: Block[] } | { id: number; from: 'err' };
const TOPICS = ['plan', 'profile', 'deadlines', 'documents', 'match', 'ielts', 'essay', 'interview'] as const;
type Topic = (typeof TOPICS)[number];

export default function Advisor() {
  const locale = useLocale();
  const L = (uz: string, ru: string, en: string) => (locale === 'ru' ? ru : locale === 'en' ? en : uz);
  const label: Record<Topic, string> = {
    plan: L('Menga reja tuzing', 'Составьте мне план', 'Make me a plan'), profile: L('Profilim', 'Мой профиль', 'My profile'),
    deadlines: L('Muddatlar', 'Сроки', 'Deadlines'), documents: L('Hujjatlar', 'Документы', 'Documents'),
    match: L('Qaysi grantlar mos?', 'Какие гранты подходят?', 'Which grants fit me?'), ielts: L('IELTS va til', 'IELTS и язык', 'IELTS & language'),
    essay: L('Motivatsion xat', 'Мотивационное письмо', 'Motivation letter'), interview: L('Suhbatga tayyorgarlik', 'Подготовка к собеседованию', 'Interview prep'),
  };
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState('');
  const idRef = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  async function ask(opts: { topic?: Topic; q?: string; echo?: string }) {
    if (busy) return;
    setBusy(true);
    if (opts.echo) setMsgs((m) => [...m, { id: idRef.current++, from: 'me', text: opts.echo! }]);
    try {
      const qs = new URLSearchParams({ locale });
      if (opts.topic) qs.set('topic', opts.topic);
      if (opts.q) qs.set('q', opts.q);
      const r = await api<{ topic: string; blocks: Block[] }>(`/me/advice?${qs.toString()}`);
      setMsgs((m) => [...m, { id: idRef.current++, from: 'bot', topic: r.topic, blocks: r.blocks }]);
    } catch {
      setMsgs((m) => [...m, { id: idRef.current++, from: 'err' }]);
    } finally { setBusy(false); }
  }
  useEffect(() => { if (started.current) return; started.current = true; ask({ topic: 'plan' }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs.length, busy]);

  function send(e: React.FormEvent) {
    e.preventDefault();
    const q = text.trim(); if (!q) return;
    setText(''); ask({ q, echo: q });
  }
  const tone = (k: Block['kind']) => k === 'warn' ? 'border-amber-200 bg-amber-50 text-amber-900' : k === 'grant' ? 'border-primary/20 bg-accent text-navy' : 'border-[#E5E7EB] bg-white text-navy';

  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title={L('Maslahatchi', 'Советник', 'Advisor')} />
      <p className="mb-4 text-sm text-muted">{L("Maslahatchi sun'iy intellekt emas: u sizning profilingiz, hujjatlaringiz, arizalaringiz va muddatlaringizga qarab qoidalar asosida tavsiya beradi.", 'Советник — не ИИ: он даёт рекомендации по правилам, исходя из вашего профиля, документов, заявок и сроков.', 'The advisor is not an AI: it gives rule-based advice from your profile, documents, applications and deadlines.')}</p>

      <div className="space-y-3" aria-live="polite">
        {msgs.map((m) => m.from === 'me' ? (
          <div key={m.id} className="flex justify-end"><p className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm font-medium text-white">{m.text}</p></div>
        ) : m.from === 'err' ? (
          <p key={m.id} className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{L("Javob olinmadi. Birozdan keyin qayta urinib ko'ring.", 'Не удалось получить ответ. Попробуйте позже.', 'Could not get an answer. Please try again later.')}</p>
        ) : (
          <div key={m.id} className="flex gap-2.5">
            <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-primary"><Icon name="bulb" className="h-4 w-4" /></span>
            <div className="min-w-0 flex-1 space-y-2">
              {m.blocks.map((b, i) => b.kind === 'intro' ? <p key={i} className="font-semibold text-navy">{b.text}</p>
                : b.kind === 'outro' ? <p key={i} className="text-sm text-muted">{b.text}</p>
                : (
                  <div key={i} className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm ${tone(b.kind)}`}>
                    <span aria-hidden className="mt-0.5 shrink-0">{b.kind === 'warn' ? '⚠️' : b.kind === 'grant' ? '🎓' : '•'}</span>
                    <span className="min-w-0 flex-1">{b.text}</span>
                    {b.link && <Link href={b.link} className="shrink-0 font-semibold text-primary hover:underline">{L('Ochish', 'Открыть', 'Open')} →</Link>}
                  </div>
                ))}
              <button type="button" disabled={busy} onClick={() => ask({ topic: m.topic as Topic })} className="text-xs font-semibold text-primary hover:underline disabled:opacity-50">↻ {L('Boshqacha javob', 'Другой ответ', 'Another answer')}</button>
            </div>
          </div>
        ))}
        {busy && <p className="pl-10 text-sm text-muted">…</p>}
        <div ref={endRef} />
      </div>

      <div className="sticky bottom-20 mt-4 space-y-2 bg-gradient-to-t from-white via-white to-transparent pt-3 lg:bottom-4">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {TOPICS.map((t) => <button key={t} type="button" disabled={busy} onClick={() => ask({ topic: t, echo: label[t] })} className="shrink-0 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm font-semibold text-navy shadow-sm transition hover:border-primary hover:text-primary active:scale-95 disabled:opacity-50">{label[t]}</button>)}
        </div>
        <form onSubmit={send} className="flex gap-2">
          <input className="input flex-1" value={text} maxLength={200} onChange={(e) => setText(e.target.value)} placeholder={L("Savol yozing: masalan, IELTS yoki hujjatlar", 'Напишите вопрос: например, IELTS или документы', 'Ask something, e.g. IELTS or documents')} aria-label={L('Savol', 'Вопрос', 'Question')} />
          <button className="btn btn-primary" disabled={busy || !text.trim()}>{L('Yuborish', 'Отправить', 'Send')}</button>
        </form>
      </div>
    </div>
  );
}
