/**
 * Maslahatchi — sun'iy intellektsiz, qoidalarga asoslangan tavsiya mexanizmi.
 * Talabaning haqiqiy ma'lumotlariga (profil, hujjatlar, arizalar, muddatlar, moslik) qarab fikr bildiradi.
 * Har so'rovda iboralar, tartib va tavsiyalar to'plami tasodifiy tanlanadi, shuning uchun javoblar bir xil shablonda chiqmaydi.
 */
export type Loc = 'uz' | 'ru' | 'en';
export type Topic = 'plan' | 'profile' | 'deadlines' | 'documents' | 'match' | 'ielts' | 'essay' | 'interview';
export const TOPICS: Topic[] = ['plan', 'profile', 'deadlines', 'documents', 'match', 'ielts', 'essay', 'interview'];
export type T = Record<Loc, string>;
import { INTRO, OUTRO, FIELD, ESSAY, INTERVIEW, DOCS, IELTS_GEN } from './advisor-text';

export interface AdviceCtx {
  name: string;
  missing: string[];
  filled: number; total: number;
  ielts: number | null; gpa: number | null;
  docs: number;
  apps: { slug: string; title: string; status: string; review: string | null; days: number | null }[];
  saved: { slug: string; title: string; days: number | null }[];
  top: { slug: string; title: string; percent: number; fails: string[]; ieltsMin: number | null }[];
}
export interface Block { kind: 'intro' | 'tip' | 'warn' | 'grant' | 'outro'; text: string; link?: string }

export const pick = <A>(a: A[], r: () => number): A => a[Math.floor(r() * a.length)];
export const shuffle = <A>(a: A[], r: () => number): A[] => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
export const take = <A>(a: A[], n: number, r: () => number) => shuffle(a, r).slice(0, n);
export const fmt = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

export function detectTopic(q: string | undefined): Topic | null {
  const s = (q ?? '').toLowerCase();
  if (!s.trim()) return null;
  const rules: [Topic, RegExp][] = [
    ['interview', /suhbat|intervyu|interview|собеседован/], ['essay', /motivatsion|motivation|essay|xat\b|письм|эссе/],
    ['ielts', /ielts|toefl|til\b|english|ingliz|язык|английск/], ['documents', /hujjat|document|документ|\bcv\b|transkript|diplom|pasport/],
    ['deadlines', /muddat|deadline|срок|qachon|when|oxirgi kun/], ['profile', /profil|profile|gpa|ma'lumot/],
    ['match', /mos|grant|stipend|tavsiya|qaysi|recommend|подход|какой|which/],
  ];
  for (const [t, re] of rules) if (re.test(s)) return t;
  return null;
}

function dl(days: number | null, L: Loc) {
  if (days == null) return { uz: 'muddat belgilanmagan', ru: 'срок не указан', en: 'no deadline set' }[L];
  if (days < 0) return { uz: "muddat o'tgan", ru: 'срок прошёл', en: 'deadline passed' }[L];
  return { uz: `${days} kun qoldi`, ru: `осталось ${days} дн.`, en: `${days} days left` }[L];
}

export function buildAdvice(c: AdviceCtx, topic: Topic, L: Loc, r: () => number = Math.random): { topic: Topic; blocks: Block[] } {
  const B: Block[] = [];
  B.push({ kind: 'intro', text: fmt(pick(INTRO[topic], r)[L], { name: c.name }) });
  const act = c.apps.filter((a) => ['INTERESTED', 'PREPARING'].includes(a.status));
  const open = c.apps.filter((a) => !['ACCEPTED', 'REJECTED'].includes(a.status) && a.review == null);
  const done = new Set(c.apps.filter((a) => a.review != null || ['SUBMITTED', 'ACCEPTED', 'REJECTED'].includes(a.status)).map((a) => a.slug));
  const urgentAll = [...open, ...c.saved.filter((s) => !done.has(s.slug))].filter((x) => x.days != null && x.days >= 0).sort((a, b) => (a.days ?? 0) - (b.days ?? 0));
  const pct = c.total ? Math.round((c.filled / c.total) * 100) : 0;

  const profileTips = (): Block[] => {
    const out: Block[] = [];
    if (c.missing.length) {
      const names = c.missing.slice(0, 4).map((k) => FIELD[k]?.[L] ?? k).join(', ');
      const o: T[] = [
        { uz: `Profilingiz ${pct}% to'ldirilgan. Yo'q: ${names}.`, ru: `Профиль заполнен на ${pct}%. Не хватает: ${names}.`, en: `Your profile is ${pct}% complete. Missing: ${names}.` },
        { uz: `Hozircha ${names} kiritilmagan, shu sabab moslik aniq hisoblanmaydi.`, ru: `Пока не указаны: ${names}, поэтому совпадение считается неточно.`, en: `${names} are not filled in yet, so match scores are not precise.` },
        { uz: `Avval ${names} maydonlarini to'ldiring, bu eng tez foyda beradi.`, ru: `Сначала заполните: ${names}, это даст самый быстрый эффект.`, en: `Start by filling in ${names}; it pays off fastest.` },
      ];
      out.push({ kind: 'warn', text: pick(o, r)[L], link: '/app/profile' });
    } else {
      const o: T[] = [
        { uz: "Profilingiz to'liq. Endi yutuqlar va qiziqishlarni yangilab turing.", ru: 'Профиль заполнен полностью. Теперь поддерживайте актуальность достижений и интересов.', en: 'Your profile is complete. Keep achievements and interests up to date.' },
        { uz: 'Profil 100% tayyor, bu moslik hisobini aniq qiladi.', ru: 'Профиль готов на 100%, и это делает расчёт совпадения точным.', en: 'Your profile is 100% ready, so match scores are accurate.' },
      ];
      out.push({ kind: 'tip', text: pick(o, r)[L] });
    }
    if (c.gpa == null) out.push({ kind: 'tip', text: { uz: "GPA ni kiriting: ko'p grantlar minimal GPA talab qiladi.", ru: 'Укажите GPA: многие гранты требуют минимальный балл.', en: 'Add your GPA: many grants set a minimum.' }[L], link: '/app/profile' });
    if (c.ielts == null) out.push({ kind: 'tip', text: { uz: "IELTS natijangiz bo'lmasa ham, rejalashtirilgan sanani yozib qo'ying.", ru: 'Даже если IELTS ещё нет, отметьте планируемую дату.', en: 'Even without an IELTS score yet, note your planned test date.' }[L] });
    return out;
  };

  const deadlineTips = (skip?: string): Block[] => {
    const out: Block[] = [];
    const urgent = urgentAll.filter((x) => x.slug !== skip);
    if (!urgent.length) {
      const o: T[] = [
        { uz: "Hozircha kuzatuvda yaqin muddatli grant yo'q. Grantlarni saqlang, eslatmalar o'zi keladi.", ru: 'Сейчас нет отслеживаемых грантов с близким сроком. Сохраняйте гранты, напоминания придут сами.', en: 'No tracked grants with near deadlines. Save some grants and reminders will follow automatically.' },
        { uz: "Muddatlar bo'sh. Bu vaqtdan yangi grantlar qidirishga foydalaning.", ru: 'Сроки свободны. Используйте это время, чтобы найти новые гранты.', en: 'Your deadlines are clear. Use the time to find new grants.' },
      ];
      out.push({ kind: 'tip', text: pick(o, r)[L], link: '/app/grants' });
      return out;
    }
    for (const x of urgent.slice(0, 3)) {
      const d = x.days ?? 0; const hot = d <= 14;
      const o: T[] = [
        { uz: '{t}: {d}. ' + (hot ? "Hujjatlarni hoziroq yig'ing." : 'Vaqt bor, lekin kechiktirmang.'), ru: '{t}: {d}. ' + (hot ? 'Собирайте документы уже сейчас.' : 'Время есть, но не откладывайте.'), en: '{t}: {d}. ' + (hot ? 'Start collecting documents right now.' : 'You have time, but do not delay.') },
        { uz: '{t} ({d}). ' + (hot ? 'Bu eng shoshilinch.' : 'Keyingi navbatda.'), ru: '{t} ({d}). ' + (hot ? 'Это самое срочное.' : 'Следующий в очереди.'), en: '{t} ({d}). ' + (hot ? 'This is the most urgent.' : 'Next in line.') },
      ];
      out.push({ kind: hot ? 'warn' : 'tip', text: fmt(pick(o, r)[L], { t: x.title, d: dl(d, L) }), link: `/app/grants/${x.slug}` });
    }
    const o2: T[] = [
      { uz: "Rasmiy muddatdan kamida 5–7 kun oldin topshirishni maqsad qiling, oxirgi kunda saytlar sekinlashadi.", ru: 'Старайтесь подать за 5–7 дней до срока: в последний день сайты тормозят.', en: 'Aim to submit 5–7 days early; sites slow down on the last day.' },
      { uz: "Kalendarga har bir grantning ichki muddatini (xat, tavsiyalar) alohida yozib qo'ying.", ru: 'Внесите в календарь внутренние сроки (письмо, рекомендации) для каждого гранта.', en: 'Add internal deadlines (letter, recommendations) for each grant to your calendar.' },
    ];
    out.push({ kind: 'tip', text: pick(o2, r)[L], link: '/app/calendar' });
    return out;
  };

  const docTips = (): Block[] => {
    const out: Block[] = [];
    if (c.docs === 0) {
      const o: T[] = [
        { uz: "Hujjatlar bo'limi bo'sh. Ariza topshirish uchun kamida bitta hujjat kerak.", ru: 'Раздел документов пуст. Для подачи заявки нужен хотя бы один документ.', en: 'Your documents section is empty. You need at least one document to apply.' },
        { uz: 'Hali hujjat yuklanmagan, avval CV va transkriptdan boshlang.', ru: 'Документы ещё не загружены, начните с CV и транскрипта.', en: 'No documents uploaded yet; start with your CV and transcript.' },
      ];
      out.push({ kind: 'warn', text: pick(o, r)[L], link: '/app/documents' });
    } else {
      const o: T[] = [
        { uz: "Hujjatlaringiz soni: {n}. Yaxshi boshlanish, ro'yxatni ariza talablari bilan solishtiring.", ru: 'Загружено документов: {n}. Хорошее начало, сверьте список с требованиями заявки.', en: 'You have {n} documents. A good start, so compare them with the application requirements.' },
        { uz: "{n} ta hujjat yuklangan. Yetishmayotganini aniqlash uchun grantdagi ro'yxatni oching.", ru: 'Загружено {n} документов. Откройте список в гранте, чтобы увидеть недостающие.', en: '{n} documents uploaded. Open the list in the grant to see what is missing.' },
      ];
      out.push({ kind: 'tip', text: fmt(pick(o, r)[L], { n: c.docs }), link: '/app/documents' });
    }
    const stuck = c.apps.find((a) => a.review === 'NEEDS_INFO');
    if (stuck) out.push({ kind: 'warn', text: fmt({ uz: "{t}: administrator qo'shimcha ma'lumot so'radi, bildirishnomani o'qing.", ru: '{t}: администратор запросил дополнительные данные, прочитайте уведомление.', en: '{t}: the administrator asked for more information, read the notification.' }[L], { t: stuck.title }), link: '/app/notifications' });
    for (const d of take(DOCS, 3, r)) out.push({ kind: 'tip', text: d[L] });
    return out;
  };

  const matchTips = (): Block[] => {
    const out: Block[] = [];
    if (!c.top.length) { out.push({ kind: 'tip', text: { uz: "Hozircha mos grant topilmadi. Profilni to'ldiring yoki katalogni ko'ring.", ru: 'Подходящих грантов пока нет. Заполните профиль или посмотрите каталог.', en: 'No matching grants yet. Fill in your profile or browse the catalogue.' }[L], link: '/app/grants' }); return out; }
    for (const g of c.top.slice(0, 3)) {
      const gap = g.fails.length ? ' ' + { uz: 'Mos kelmaydi:', ru: 'Не совпадает:', en: 'Gaps:' }[L] + ' ' + g.fails.join(', ') + '.' : '';
      const o: T[] = [
        { uz: '{t}: moslik {p}%.{g}', ru: '{t}: совпадение {p}%.{g}', en: '{t}: {p}% match.{g}' },
        { uz: '{t}, {p}% mos.{g}', ru: '{t}, подходит на {p}%.{g}', en: '{t} fits at {p}%.{g}' },
      ];
      out.push({ kind: 'grant', text: fmt(pick(o, r)[L], { t: g.title, p: g.percent, g: gap }), link: `/app/grants/${g.slug}` });
    }
    const o2: T[] = [
      { uz: 'Moslik foizi qabul ehtimoli emas, faqat talablarning mosligi. Yakuniy qarorni rasmiy shartlarga qarab qiling.', ru: 'Процент совпадения — не вероятность принятия, а лишь соответствие требованиям. Решайте по официальным условиям.', en: 'A match score is not an admission chance, only how well you meet the requirements. Decide by the official terms.' },
      { uz: '3–5 ta grantga parallel ariza berish xavfni kamaytiradi.', ru: 'Параллельная подача на 3–5 грантов снижает риск.', en: 'Applying to 3–5 grants in parallel reduces risk.' },
    ];
    out.push({ kind: 'tip', text: pick(o2, r)[L] });
    return out;
  };

  const ieltsTips = (): Block[] => {
    const out: Block[] = [];
    const need = c.top.map((g) => g.ieltsMin).filter((x): x is number => x != null);
    const maxNeed = need.length ? Math.max(...need) : null;
    if (c.ielts == null) {
      out.push({ kind: 'warn', text: maxNeed != null ? fmt({ uz: 'IELTS natijangiz kiritilmagan. Sizga mos grantlar {n} gacha talab qiladi.', ru: 'IELTS в профиле не указан. Подходящие вам гранты требуют до {n}.', en: 'No IELTS score in your profile. Grants that fit you ask for up to {n}.' }[L], { n: maxNeed }) : { uz: "IELTS natijangiz kiritilmagan. Profilga qo'shing.", ru: 'IELTS не указан. Добавьте в профиль.', en: 'No IELTS score in your profile. Add it.' }[L], link: '/app/profile' });
    } else if (maxNeed != null && c.ielts < maxNeed) {
      out.push({ kind: 'warn', text: fmt({ uz: "Sizda IELTS {a}, ba'zi grantlar {b} talab qiladi. Farq {d}, uni bitta imtihon bilan yopish mumkin.", ru: 'У вас IELTS {a}, некоторые гранты требуют {b}. Разница {d}, её реально закрыть одной пересдачей.', en: 'You have IELTS {a}; some grants need {b}. The gap is {d}, which one retake can close.' }[L], { a: c.ielts, b: maxNeed, d: Math.round((maxNeed - c.ielts) * 10) / 10 }) });
    } else {
      out.push({ kind: 'tip', text: fmt({ uz: "IELTS {a} ko'pchilik grantlar uchun yetarli. Muddati tugamasligini kuzating.", ru: 'IELTS {a} достаточно для большинства грантов. Следите, чтобы срок действия не истёк.', en: 'IELTS {a} is enough for most grants. Watch that it does not expire.' }[L], { a: c.ielts }) });
    }
    for (const t of take(IELTS_GEN, 2, r)) out.push({ kind: 'tip', text: t[L] });
    return out;
  };

  if (topic === 'plan') {
    const steps: Block[] = [];
    if (c.missing.length) steps.push(profileTips()[0]);
    if (c.docs === 0) steps.push(docTips()[0]);
    const ready = !!act[0] && c.docs > 0 && c.missing.length === 0;
    const skip = ready ? act[0].slug : undefined;
    if (urgentAll.some((x) => x.slug !== skip)) steps.push(deadlineTips(skip)[0]);
    if (ready) {
      const o: T[] = [
        { uz: "{t} bo'yicha tayyorgarlik holatidasiz, endi arizani topshirish vaqti.", ru: 'По «{t}» вы на стадии подготовки, пора подавать заявку.', en: 'You are preparing for {t}; time to submit the application.' },
        { uz: '{t}: hujjatlar tayyor, "Ariza topshirish" tugmasini bosing.', ru: '{t}: документы готовы, нажмите «Подать заявку».', en: '{t}: documents are ready, press "Submit application".' },
      ];
      steps.push({ kind: 'tip', text: fmt(pick(o, r)[L], { t: act[0].title }), link: '/app/applications' });
    }
    if (c.top[0]) steps.push(matchTips()[0]);
    const filler: Block[] = [ieltsTips()[0], { kind: 'tip', text: pick(ESSAY, r)[L] }, { kind: 'tip', text: pick(INTERVIEW, r)[L] }];
    for (const b of shuffle(filler, r)) { if (steps.length >= 3) break; steps.push(b); }
    B.push(...shuffle(steps, r).slice(0, 4));
  } else if (topic === 'profile') B.push(...profileTips());
  else if (topic === 'deadlines') B.push(...deadlineTips());
  else if (topic === 'documents') B.push(...docTips());
  else if (topic === 'match') B.push(...matchTips());
  else if (topic === 'ielts') B.push(...ieltsTips());
  else if (topic === 'essay') B.push(...take(ESSAY, 4, r).map((t) => ({ kind: 'tip' as const, text: t[L] })));
  else B.push(...take(INTERVIEW, 4, r).map((t) => ({ kind: 'tip' as const, text: t[L] })));

  B.push({ kind: 'outro', text: pick(OUTRO, r)[L] });
  return { topic, blocks: B };
}
