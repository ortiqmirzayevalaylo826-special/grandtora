import type { T, Topic } from './advisor';

export const INTRO: Record<Topic, T[]> = {
  plan: [
    { uz: '{name}, hozirgi holatingizga qarab qisqa reja tuzdim.', ru: '{name}, вот короткий план с учётом вашей ситуации.', en: '{name}, here is a short plan based on where you are now.' },
    { uz: 'Keling, {name}, ishni tartibga solamiz.', ru: 'Давайте, {name}, наведём порядок в делах.', en: "Let's get things in order, {name}." },
    { uz: "Ma'lumotlaringizga qarab, hozir eng muhimi shular, {name}.", ru: 'Судя по вашим данным, сейчас важнее всего вот что, {name}.', en: 'Going by your data, these matter most right now, {name}.' },
    { uz: '{name}, bugundan boshlab shu qadamlarni tavsiya qilaman.', ru: '{name}, рекомендую начать с этих шагов.', en: '{name}, I suggest starting with these steps.' },
  ],
  profile: [
    { uz: 'Profilingiz bo\'yicha fikrim bor, {name}.', ru: 'Есть мысли по вашему профилю, {name}.', en: 'I have some thoughts on your profile, {name}.' },
    { uz: "Profilni kuchaytirish — moslik foizini oshirishning eng tez yo'li.", ru: 'Усилить профиль — самый быстрый способ повысить процент совпадения.', en: 'Strengthening your profile is the quickest way to raise your match scores.' },
    { uz: "Keling, profilingizni birga ko'rib chiqamiz.", ru: 'Давайте вместе посмотрим ваш профиль.', en: "Let's go through your profile together." },
  ],
  deadlines: [
    { uz: "Muddatlar bo'yicha holat shunday, {name}.", ru: 'Вот как обстоят дела со сроками, {name}.', en: 'Here is where you stand on deadlines, {name}.' },
    { uz: 'Vaqtni nazorat qilaylik.', ru: 'Давайте возьмём время под контроль.', en: "Let's keep an eye on the clock." },
    { uz: 'Muddatlarni kuzatish — arizaning yarmi.', ru: 'Следить за сроками — половина успеха.', en: 'Tracking deadlines is half the battle.' },
  ],
  documents: [
    { uz: "Hujjatlar tayyor bo'lsa, arizani tez topshirasiz, {name}.", ru: 'Когда документы готовы, заявку подаёте быстро, {name}.', en: 'With documents ready, you can apply quickly, {name}.' },
    { uz: "Hujjatlar bo'yicha tekshiruv natijasi:", ru: 'Результат проверки документов:', en: 'Document check result:' },
    { uz: "Keling, hujjatlaringizni ko'rib chiqamiz.", ru: 'Давайте посмотрим ваши документы.', en: "Let's look at your documents." },
  ],
  match: [
    { uz: 'Profilingizga eng mos grantlar:', ru: 'Гранты, которые лучше всего подходят вашему профилю:', en: 'Grants that fit your profile best:' },
    { uz: '{name}, sizga mos variantlarni tanladim.', ru: '{name}, я подобрал подходящие варианты.', en: '{name}, I picked some options that fit you.' },
    { uz: "Moslik bo'yicha yetakchilar:", ru: 'Лидеры по совпадению:', en: 'Top options by match:' },
  ],
  ielts: [
    { uz: 'Til darajasi haqida gaplashaylik, {name}.', ru: 'Поговорим об уровне языка, {name}.', en: "Let's talk about your language level, {name}." },
    { uz: "IELTS ko'p grantlarda hal qiluvchi bo'ladi.", ru: 'IELTS во многих грантах играет решающую роль.', en: 'IELTS is decisive for many grants.' },
  ],
  essay: [
    { uz: 'Motivatsion xat uchun foydali maslahatlar:', ru: 'Полезные советы для мотивационного письма:', en: 'Useful tips for your motivation letter:' },
    { uz: "Yaxshi motivatsion xat — sizni boshqalardan ajratadi.", ru: 'Хорошее мотивационное письмо выделяет вас среди других.', en: 'A strong motivation letter sets you apart.' },
  ],
  interview: [
    { uz: 'Suhbatga tayyorgarlik bo\'yicha tavsiyalar:', ru: 'Рекомендации по подготовке к собеседованию:', en: 'Tips for interview preparation:' },
    { uz: "Suhbat — o'zingizni ko'rsatish imkoni, {name}.", ru: 'Собеседование — шанс показать себя, {name}.', en: 'The interview is your chance to show who you are, {name}.' },
  ],
};
export const OUTRO: T[] = [
  { uz: 'Xohlasangiz, boshqa mavzuni ham tanlang.', ru: 'Если хотите, выберите другую тему.', en: 'Feel free to pick another topic.' },
  { uz: "Yana savol bo'lsa, pastdagi mavzulardan tanlang.", ru: 'Остались вопросы — выберите тему ниже.', en: 'More questions? Pick a topic below.' },
  { uz: "Omad tilayman! Tayyor bo'lsangiz, keyingi qadamga o'ting.", ru: 'Удачи! Когда будете готовы — переходите к следующему шагу.', en: "Good luck! When you're ready, move on to the next step." },
  { uz: 'Har kuni bitta kichik qadam ham natija beradi.', ru: 'Даже один маленький шаг в день даёт результат.', en: 'Even one small step a day adds up.' },
  { uz: "Eslatma: tavsiyalar sizning ma'lumotlaringizga asoslangan, rasmiy talablarni baribir grant saytidan tekshiring.", ru: 'Напоминание: советы основаны на ваших данных, официальные требования всё равно проверяйте на сайте гранта.', en: 'Note: these tips are based on your data; always double-check official requirements on the grant site.' },
];
export const FIELD: Record<string, T> = {
  country: { uz: 'davlat', ru: 'страна', en: 'country' }, university: { uz: 'universitet', ru: 'университет', en: 'university' },
  faculty: { uz: 'fakultet', ru: 'факультет', en: 'faculty' }, major: { uz: "yo'nalish", ru: 'направление', en: 'major' },
  level: { uz: "ta'lim bosqichi", ru: 'уровень образования', en: 'study level' }, gpa: { uz: 'GPA', ru: 'GPA', en: 'GPA' },
  ielts: { uz: 'IELTS', ru: 'IELTS', en: 'IELTS' }, birthYear: { uz: "tug'ilgan yil", ru: 'год рождения', en: 'birth year' },
  achievements: { uz: 'yutuqlar', ru: 'достижения', en: 'achievements' }, interests: { uz: 'qiziqishlar', ru: 'интересы', en: 'interests' },
};
export const ESSAY: T[] = [
  { uz: "Birinchi jumlada o'zingizni emas, maqsadingizni yozing: nima uchun aynan shu dastur?", ru: 'В первой фразе пишите не о себе, а о цели: почему именно эта программа?', en: 'Open with your goal, not your biography: why this exact programme?' },
  { uz: "Umumiy gaplardan qoching. Bitta aniq voqea yoki loyiha, ikki-uch jumlada, hamma da'voda kuchliroq.", ru: 'Избегайте общих слов. Один конкретный случай или проект в паре фраз сильнее любых заявлений.', en: 'Avoid generic claims. One concrete story or project in two or three sentences beats any statement.' },
  { uz: "Dastur nomini va uning o'ziga xos tomonini (kurs, professor, laboratoriya) kamida bir marta tilga oling.", ru: 'Назовите программу и хотя бы одну её особенность (курс, профессора, лабораторию).', en: 'Mention the programme and at least one specific feature (a course, professor or lab).' },
  { uz: "O'qishdan keyin vatanga nima olib kelishingizni aniq yozing, ko'p grantlar aynan shuni qidiradi.", ru: 'Чётко напишите, что вы привезёте на родину после учёбы, многие гранты ищут именно это.', en: 'Say clearly what you will bring back home after your studies; many grants look for exactly that.' },
  { uz: "Hajmga rioya qiling. Odatda 1 sahifa yoki 300–500 so'z yetarli.", ru: 'Соблюдайте объём. Обычно достаточно страницы или 300–500 слов.', en: 'Respect the length limit. One page or 300–500 words is usually enough.' },
  { uz: "Yuborishdan oldin ovoz chiqarib o'qing va bir ishonchli odamga ko'rsating.", ru: 'Перед отправкой прочитайте вслух и покажите человеку, которому доверяете.', en: 'Read it aloud before sending and show it to someone you trust.' },
  { uz: 'Har dastur uchun xatni moslashtiring. Bir xil nusxa darrov bilinadi.', ru: 'Адаптируйте письмо под каждую программу. Шаблонный текст сразу заметен.', en: 'Tailor the letter to each programme. A copy-pasted letter is easy to spot.' },
];
export const INTERVIEW: T[] = [
  { uz: '"O\'zingiz haqingizda gapirib bering" savoliga 60–90 soniyalik javob tayyorlang.', ru: 'Подготовьте ответ на «расскажите о себе» на 60–90 секунд.', en: 'Prepare a 60–90 second answer to "tell us about yourself".' },
  { uz: 'Nega aynan shu davlat va shu dastur, buni bir jumlada ayta oling.', ru: 'Научитесь в одной фразе объяснять, почему именно эта страна и программа.', en: 'Be able to explain in one sentence why this country and programme.' },
  { uz: "O'z yutuqlaringiz haqida raqam va misol bilan gapiring.", ru: 'О своих достижениях говорите с цифрами и примерами.', en: 'Talk about achievements with numbers and examples.' },
  { uz: 'Bilmagan savolga "bilmayman" deb to\'xtamang, qanday yechishingizni tushuntiring.', ru: 'На незнакомый вопрос не отвечайте просто «не знаю», объясните, как бы вы искали решение.', en: "If you don't know an answer, explain how you would work it out instead of stopping." },
  { uz: "Oxirida o'zingiz ham 1–2 ta savol bering: dastur, stipendiya shartlari, mentorlik haqida.", ru: 'В конце задайте 1–2 вопроса сами: о программе, условиях стипендии, наставничестве.', en: 'Ask one or two questions yourself at the end: about the programme, funding terms or mentoring.' },
  { uz: 'Onlayn suhbatda internet, kamera va tinch joyni oldindan tekshiring.', ru: 'Для онлайн-собеседования заранее проверьте интернет, камеру и тихое место.', en: 'For online interviews, check your connection, camera and a quiet spot in advance.' },
  { uz: "Do'stingiz bilan sinov suhbati o'tkazing, bu eng yaxshi mashq.", ru: 'Проведите пробное собеседование с другом, это лучшая тренировка.', en: 'Run a mock interview with a friend; it is the best practice.' },
];
export const DOCS: T[] = [
  { uz: "Pasport nusxasi (amal qilish muddati kamida 1 yil bo'lsin)", ru: 'Копия паспорта (срок действия не менее года)', en: 'Passport copy (valid for at least a year)' },
  { uz: 'Diplom yoki transkript (ingliz tiliga tasdiqlangan tarjima bilan)', ru: 'Диплом или транскрипт (с заверенным переводом на английский)', en: 'Diploma or transcript (with a certified English translation)' },
  { uz: 'CV (1–2 sahifa, bir xil shriftda)', ru: 'CV (1–2 страницы, единый шрифт)', en: 'CV (1–2 pages, one consistent font)' },
  { uz: 'Tavsiya xatlari (odatda 2 ta, ustozlardan)', ru: 'Рекомендательные письма (обычно 2, от преподавателей)', en: 'Recommendation letters (usually two, from teachers)' },
  { uz: 'Til sertifikati (IELTS/TOEFL yoki dastur tili)', ru: 'Языковой сертификат (IELTS/TOEFL или язык программы)', en: 'Language certificate (IELTS/TOEFL or the programme language)' },
  { uz: 'Motivatsion xat (har dastur uchun alohida)', ru: 'Мотивационное письмо (отдельное под каждую программу)', en: 'Motivation letter (separate for each programme)' },
];
export const IELTS_GEN: T[] = [
  { uz: "IELTS natijasi odatda 2 yil amal qiladi, imtihonni muddatdan 2–3 oy oldin rejalashtiring.", ru: 'Результат IELTS обычно действует 2 года, планируйте экзамен за 2–3 месяца до дедлайна.', en: 'IELTS results usually last two years; plan the exam 2–3 months before the deadline.' },
  { uz: "Eng zaif ko'nikmangizni (odatda Writing) haftada 3 marta mashq qiling.", ru: 'Тренируйте самый слабый навык (обычно Writing) 3 раза в неделю.', en: 'Practise your weakest skill (usually Writing) three times a week.' },
  { uz: "Rasmiy namunaviy testlarni vaqtni cheklab yeching.", ru: 'Решайте официальные пробные тесты с ограничением времени.', en: 'Take official practice tests under timed conditions.' },
  { uz: "Ba'zi dasturlar IELTS o'rniga o'qish tili sertifikatini (nemis, turk, koreys) so'raydi, shartni tekshiring.", ru: 'Некоторые программы вместо IELTS просят сертификат языка обучения (немецкий, турецкий, корейский), проверьте условия.', en: 'Some programmes ask for the local language (German, Turkish, Korean) instead of IELTS; check the terms.' },
];
