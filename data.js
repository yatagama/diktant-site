/* ============================================================
   Лексика для подготовки к диктанту.
   Источник: Spotlight 10 (Английский в фокусе), Module 3b
   "Listening & Speaking Skills", стр. 48-49.
   Русские переводы: Word List учебника (WL9, стр. 223) — пометка [WL].
   Переводы, которых нет в Word List (базовые слова) — общепринятые,
   пометка [*].
   ============================================================ */

// Категории профессий из упражнения 1 (стр. 48)
const CATS = {
  freelancer:   { ru: 'Фрилансер, работа на дому',                    en: 'working from home as a freelancer' },
  skilled:      { ru: 'Квалифицированный труд',                       en: 'having a skilled job' },
  boss:         { ru: 'Руководитель крупной компании или организации', en: 'being the boss of a big company or institution' },
  professional: { ru: 'Профессия специалиста',                        en: 'becoming a professional person' },
  office:       { ru: 'Офисная работа с 9 до 5',                      en: 'having a 9-5 job in an office' },
  celebrity:    { ru: 'Знаменитость',                                 en: 'becoming a famous celebrity' },
  forces:       { ru: 'Армия и экстренные службы',                    en: 'working in the armed forces / emergency services' },
  own:          { ru: 'Собственный бизнес',                           en: 'running your own business' },
  medical:      { ru: 'Медицинские профессии',                        en: 'working in the medical profession' }
};

// src: 'wl'  — перевод из Word List учебника
// src: 'std' — общепринятый перевод (в Word List отсутствует)
const WORDS = [
  // ---------- ПРОФЕССИИ (30) ----------
  { id: 'artist',       group: 'prof', cat: 'freelancer',   en: 'artist',                      ru: 'художник',                       altRu: [], src: 'std' },
  { id: 'author',       group: 'prof', cat: 'freelancer',   en: 'author',                      ru: 'автор',                          altRu: ['писатель'], src: 'wl' },
  { id: 'translator',   group: 'prof', cat: 'freelancer',   en: 'translator',                  ru: 'переводчик',                     altRu: [], src: 'wl' },
  { id: 'plumber',      group: 'prof', cat: 'skilled',      en: 'plumber',                     ru: 'водопроводчик',                  altRu: [], src: 'wl' },
  { id: 'gardener',     group: 'prof', cat: 'skilled',      en: 'gardener',                    ru: 'садовник',                       altRu: [], src: 'std' },
  { id: 'carpenter',    group: 'prof', cat: 'skilled',      en: 'carpenter',                   ru: 'плотник',                        altRu: [], src: 'std' },
  { id: 'mechanic',     group: 'prof', cat: 'skilled',      en: 'mechanic',                    ru: 'механик',                        altRu: [], src: 'std' },
  { id: 'fisherman',    group: 'prof', cat: 'skilled',      en: 'fisherman',                   ru: 'рыбак',                          altRu: [], src: 'std' },
  { id: 'ceo',          group: 'prof', cat: 'boss',         en: 'chief executive officer (CEO)', ru: 'главный исполнительный директор', altRu: ['генеральный директор'], src: 'std', noArticle: true,
    alts: ['chief executive officer', 'CEO', 'a chief executive officer', 'a chief executive officer (CEO)'] },
  { id: 'md',           group: 'prof', cat: 'boss',         en: 'managing director',           ru: 'управляющий',                    altRu: ['управляющий директор'], src: 'wl' },
  { id: 'president',    group: 'prof', cat: 'boss',         en: 'president',                   ru: 'президент',                      altRu: [], src: 'std' },
  { id: 'architect',    group: 'prof', cat: 'professional', en: 'architect',                   ru: 'архитектор',                     altRu: [], src: 'wl' },
  { id: 'lawyer',       group: 'prof', cat: 'professional', en: 'lawyer',                      ru: 'адвокат',                        altRu: ['юрист'], src: 'wl' },
  { id: 'engineer',     group: 'prof', cat: 'professional', en: 'engineer',                    ru: 'инженер',                        altRu: [], src: 'std' },
  { id: 'bank-clerk',   group: 'prof', cat: 'office',       en: 'bank clerk',                  ru: 'банковский служащий',            altRu: [], src: 'wl' },
  { id: 'secretary',    group: 'prof', cat: 'office',       en: 'secretary',                   ru: 'секретарь',                      altRu: [], src: 'std' },
  { id: 'singer',       group: 'prof', cat: 'celebrity',    en: 'singer',                      ru: 'певец',                          altRu: ['певица'], src: 'std' },
  { id: 'dancer',       group: 'prof', cat: 'celebrity',    en: 'dancer',                      ru: 'танцор',                         altRu: ['танцовщик'], src: 'std' },
  { id: 'actor',        group: 'prof', cat: 'celebrity',    en: 'actor',                       ru: 'актёр',                          altRu: ['актер'], src: 'std' },
  { id: 'naval-officer',group: 'prof', cat: 'forces',       en: 'naval officer',               ru: 'офицер военно-морского флота',   altRu: ['офицер ВМС'], src: 'std' },
  { id: 'pilot',        group: 'prof', cat: 'forces',       en: 'pilot',                       ru: 'пилот',                          altRu: ['лётчик'], src: 'std' },
  { id: 'fire-fighter', group: 'prof', cat: 'forces',       en: 'fire-fighter',                ru: 'пожарный',                       altRu: [], src: 'std', note: 'пишется через дефис: fire-fighter' },
  { id: 'hairdresser',  group: 'prof', cat: 'own',          en: 'hairdresser',                 ru: 'парикмахер',                     altRu: [], src: 'std' },
  { id: 'beautician',   group: 'prof', cat: 'own',          en: 'beautician',                  ru: 'косметолог',                     altRu: [], src: 'wl' },
  { id: 'florist',      group: 'prof', cat: 'own',          en: 'florist',                     ru: 'торговец цветами',               altRu: ['флорист'], src: 'wl' },
  { id: 'vet',          group: 'prof', cat: 'medical',      en: 'vet',                         ru: 'ветеринар',                      altRu: [], src: 'wl' },
  { id: 'doctor',       group: 'prof', cat: 'medical',      en: 'doctor',                      ru: 'врач',                           altRu: ['доктор'], src: 'std' },
  { id: 'nurse',        group: 'prof', cat: 'medical',      en: 'nurse',                       ru: 'медсестра',                      altRu: ['медбрат'], src: 'std' },
  { id: 'surgeon',      group: 'prof', cat: 'medical',      en: 'surgeon',                     ru: 'хирург',                         altRu: [], src: 'wl' },
  { id: 'dentist',      group: 'prof', cat: 'medical',      en: 'dentist',                     ru: 'стоматолог',                     altRu: ['дантист'], src: 'std' },

  // ---------- УСЛОВИЯ РАБОТЫ (13 фраз, упражнение 2b) ----------
  { id: 'f1',  group: 'feature', en: 'involves a lot of travelling',            ru: 'предполагает много путешествий',               altRu: ['связана с частыми поездками'] },
  { id: 'f2',  group: 'feature', en: 'somebody can do part-time',               ru: 'её можно выполнять неполный рабочий день',     altRu: ['можно работать на полставки'] },
  { id: 'f3',  group: 'feature', en: 'is 9 to 5',                               ru: 'с 9 до 5',                                     altRu: ['работа с 9 до 5'], alts: ['is nine to five'] },
  { id: 'f4',  group: 'feature', en: 'is full-time',                            ru: 'с полной занятостью',                          altRu: ['полный рабочий день'] },
  { id: 'f5',  group: 'feature', en: 'can be done outdoors/indoors',            ru: 'может выполняться на открытом воздухе/в помещении', altRu: ['можно выполнять на улице или в помещении'], alts: ['can be done outdoors or indoors'] },
  { id: 'f6',  group: 'feature', en: 'is risky',                                ru: 'рискованная',                                  altRu: ['опасная'] },
  { id: 'f7',  group: 'feature', en: 'starts early in the morning',             ru: 'начинается рано утром',                        altRu: [] },
  { id: 'f8',  group: 'feature', en: 'requires that you wear a uniform',        ru: 'требует ношения формы',                        altRu: ['нужно носить форму'] },
  { id: 'f9',  group: 'feature', en: 'requires shift work',                     ru: 'предполагает сменную работу',                  altRu: ['сменный график работы'] },
  { id: 'f10', group: 'feature', en: 'pays a good salary',                      ru: 'хорошо оплачивается',                          altRu: ['даёт хорошую зарплату'] },
  { id: 'f11', group: 'feature', en: 'requires highly-qualified personnel',     ru: 'требует высококвалифицированного персонала',   altRu: [], alts: ['requires highly qualified personnel'] },
  { id: 'f12', group: 'feature', en: 'you can do as part of a team',            ru: 'её можно выполнять в команде',                 altRu: ['подходит для работы в команде'] },
  { id: 'f13', group: 'feature', en: 'gives you a lot of responsibility',       ru: 'даёт большую ответственность',                 altRu: [] },

  // ---------- ЛИЧНЫЕ УТВЕРЖДЕНИЯ (8 фраз, упражнение 2a) ----------
  { id: 'r1', group: 'reason', en: 'I get seasick easily',                       ru: 'Меня легко укачивает',                          altRu: ['я легко страдаю морской болезнью'] },
  { id: 'r2', group: 'reason', en: "I can't stand being behind a desk",         ru: 'Не выношу работу за столом',                    altRu: ['я не выношу сидячую работу в офисе'] },
  { id: 'r3', group: 'reason', en: "I don't want to go to university",           ru: 'Я не хочу поступать в университет',             altRu: ['я не хочу учиться в университете'] },
  { id: 'r4', group: 'reason', en: "I'm not good at working with my hands",      ru: 'Мне не даётся работа руками',                   altRu: ['я не умею хорошо работать руками'] },
  { id: 'r5', group: 'reason', en: "I don't want to work in the evenings or at weekends", ru: 'Я не хочу работать по вечерам или в выходные', altRu: [] },
  { id: 'r6', group: 'reason', en: "I can't stand working shifts",               ru: 'Не выношу сменную работу',                      altRu: ['я не выношу работать посменно'] },
  { id: 'r7', group: 'reason', en: "I can't stand the sight of blood",           ru: 'Не выношу вид крови',                           altRu: ['я не могу видеть кровь'] },
  { id: 'r8', group: 'reason', en: "I can't work for others",                    ru: 'Я не могу работать на других',                  altRu: ['я не могу работать на кого-то'] },

  // ---------- ИДИОМЫ (4, упражнение 4, стр. 49) ----------
  { id: 'i1', group: 'idiom', en: 'jack-of-all-trades',            ru: 'мастер на все руки',              altRu: ['мастер на все руки (о человеке)'], src: 'wl' },
  { id: 'i2', group: 'idiom', en: 'bring home the bacon',          ru: 'зарабатывать деньги для семьи',   altRu: ['зарабатывать на жизнь'], src: 'wl' },
  { id: 'i3', group: 'idiom', en: 'in the same boat',              ru: 'в одинаковом положении',          altRu: ['в одном положении (со всеми)'], src: 'wl' },
  { id: 'i4', group: 'idiom', en: 'follow in his/her footsteps',   ru: 'идти по его/её стопам',           altRu: ['идти по стопам'], src: 'wl',
    alts: ["follow in one's footsteps", 'follow in his footsteps', 'follow in her footsteps', 'follow in their footsteps'] }
];

// Названия групп лексики
const GROUPS = {
  prof:    { ru: 'Профессии',          short: 'Профессии' },
  feature: { ru: 'Условия работы',     short: 'Условия' },
  reason:  { ru: 'Личные утверждения', short: 'Утверждения' },
  idiom:   { ru: 'Идиомы',             short: 'Идиомы' }
};
