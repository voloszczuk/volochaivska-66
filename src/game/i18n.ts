export type Lang = "en" | "uk";
export type Gender = "woman" | "man";

export function tx(lang: Lang, en: string, uk: string) {
  return lang === "uk" ? uk : en;
}

const UI = {
  kicker: { en: "Donetsk · 2014", uk: "Донецьк · 2014" },
  title: { en: "A life", uk: "Життя" },
  blurb: {
    en: "Donetsk, April 2014. You choose your age. Papers live in a folder. Leaving is a road with stops. School is a class. Work has a boss. Budget is the household. Years is one line beside the war. One popup at a time.",
    uk: "Донецьк, квітень 2014. Ви обираєте вік. Папери лежать у теці. Виїзд — дорога зі зупинками. Школа — це клас. На роботі є начальник. Бюджет — це дім. Роки — один рядок поруч із війною. Одне вікно за раз.",
  },
  newLife: { en: "New life", uk: "Нове життя" },
  continue: { en: "Continue", uk: "Продовжити" },
  numbers: { en: "How the numbers work", uk: "Звідки цифри" },
  settings: { en: "Settings", uk: "Налаштування" },
  language: { en: "Language", uk: "Мова" },
  english: { en: "English", uk: "English" },
  ukrainian: { en: "Українська", uk: "Українська" },
  who: { en: "Who are you?", uk: "Хто ви?" },
  alone: { en: "Donetsk. April 2014. Pick an age.", uk: "Донецьк. Квітень 2014. Оберіть вік." },
  gender: { en: "Gender", uk: "Стать" },
  woman: { en: "Woman", uk: "Жінка" },
  man: { en: "Man", uk: "Чоловік" },
  interested: { en: "Interested in", uk: "Цікавитеся" },
  women: { en: "Women", uk: "Жінками" },
  men: { en: "Men", uk: "Чоловіками" },
  either: { en: "Either", uk: "Байдуже" },
  skin: { en: "Skin", uk: "Шкіра" },
  hair: { en: "Hair", uk: "Волосся" },
  hairColor: { en: "Hair colour", uk: "Колір волосся" },
  eyes: { en: "Eyes", uk: "Очі" },
  build: { en: "Build", uk: "Статура" },
  glasses: { en: "Glasses", uk: "Окуляри" },
  beard: { en: "Beard", uk: "Борода" },
  freckles: { en: "Freckles", uk: "Веснянки" },
  shirt: { en: "Shirt", uk: "Сорочка" },
  yes: { en: "Yes", uk: "Так" },
  no: { en: "No", uk: "Ні" },
  name: { en: "Name", uk: "Ім'я" },
  first: { en: "First", uk: "Ім'я" },
  last: { en: "Last", uk: "Прізвище" },
  random: { en: "Random name", uk: "Випадкове ім'я" },
  begin: { en: "Begin in April 2014", uk: "Почати у квітні 2014" },
  back: { en: "Back", uk: "Назад" },
  work: { en: "Work", uk: "Робота" },
  place: { en: "Place", uk: "Дім" },
  people: { en: "People", uk: "Люди" },
  do: { en: "Do", uk: "Дії" },
  age: { en: "MONTH", uk: "МІС." },
  yearsOld: { en: "years old", uk: "років" },
  things: { en: "Things left this month", uk: "Дій лишилося цього місяця" },
  ageHint: { en: "Do as much as you want. The yellow button moves time.", uk: "Робіть скільки хочете. Жовта кнопка рухає час." },
  noJob: { en: "No job", uk: "Без роботи" },
  month: { en: "a month", uk: "на місяць" },
  year: { en: "a year", uk: "на рік" },
  quit: { en: "Quit this job", uk: "Звільнитися" },
  current: { en: "current", uk: "зараз" },
  paidIn: { en: "Paid in", uk: "Платять у" },
  rubleNote: { en: "In occupied Donetsk that is rubles, and the wage is often late.", uk: "В окупованому Донецьку це рублі, і зарплату часто затримують." },
  needsSmarts: { en: "Needs smarts", uk: "Потрібен розум" },
  clubs: { en: "Clubs", uk: "Секції" },
  join: { en: "Join", uk: "Записатися" },
  leaveClub: { en: "Leave the club", uk: "Піти з секції" },
  dues: { en: "dues", uk: "внесок" },
  member: { en: "You are in this club.", uk: "Ви в цій секції." },
  twoClubs: { en: "Two clubs is the limit.", uk: "Дві секції — межа." },
  home: { en: "Home", uk: "Житло" },
  car: { en: "Car", uk: "Машина" },
  papers: { en: "Citizenship", uk: "Громадянство" },
  passport: { en: "Ukrainian citizenship.", uk: "Українське громадянство." },
  noPapers: { en: "No Ukrainian citizenship.", uk: "Українського громадянства немає." },
  flagged: { en: "The checkpoint has your name.", uk: "На блокпосту є ваше прізвище." },
  clear: { en: "The checkpoint does not have you on a list.", uk: "На блокпосту вас у списку немає." },
  moneyNote: { en: "The sign is the money people were paid in where you are. The number is your savings, not an exchange rate.", uk: "Знак — це гроші, якими платили там, де ви є. Число — ваші збереження, не курс." },
  family: { en: "Family", uk: "Родина" },
  seeing: { en: "Seeing", uk: "Зустрічаєтесь" },
  friends: { en: "Friends", uk: "Друзі" },
  past: { en: "Past", uk: "Колишні" },
  nobody: { en: "You don't know anyone yet. Go out, or look for a date.", uk: "Ви ще нікого не знаєте. Вийдіть у місто або шукайте побачення." },
  spend: { en: "Spend time", uk: "Побути разом" },
  gift: { en: "Give a gift", uk: "Зробити подарунок" },
  ask: { en: "Ask to date", uk: "Запропонувати зустрічатися" },
  propose: { en: "Propose", uk: "Освідчитися" },
  baby: { en: "Try for a child", uk: "Спробувати народити" },
  adopt: { en: "Apply to adopt", uk: "Подати на усиновлення" },
  argue: { en: "Argue", uk: "Посваритися" },
  split: { en: "End it", uk: "Розірвати" },
  separate: { en: "Separate", uk: "Розійтися" },
  search: { en: "Try to bring them back", uk: "Спробувати повернути" },
  feels: { en: "How they feel about you", uk: "Як вони до вас ставляться" },
  met: { en: "met in", uk: "знайомі з" },
  taken: { en: "taken", uk: "забрали" },
  dead: { en: "dead", uk: "померли" },
  married: { en: "married to you", uk: "у шлюбі з вами" },
  engagedYou: { en: "engaged to you", uk: "заручені з вами" },
  marry: { en: "Get married", uk: "Одружитися" },
  callOff: { en: "Call off the engagement", uk: "Розірвати заручини" },
  pregnantYou: { en: "Pregnant", uk: "Вагітність" },
  due: { en: "due", uk: "пологи" },
  datingYou: { en: "seeing you", uk: "зустрічається з вами" },
  yourChild: { en: "your child", uk: "ваша дитина" },
  ex: { en: "ex", uk: "колишні" },
  friend: { en: "friend", uk: "друг" },
  obituary: { en: "Obituary", uk: "Некролог" },
  close: { en: "Close", uk: "Закрити" },
  thisYear: { en: "This year", uk: "Цей рік" },
  mind: { en: "Mind", uk: "Голова" },
  body: { en: "Body", uk: "Тіло" },
  social: { en: "People", uk: "Люди" },
  money: { en: "Money", uk: "Гроші" },
  city: { en: "City", uk: "Місто" },
  happiness: { en: "Happiness", uk: "Настрій" },
  health: { en: "Health", uk: "Здоров'я" },
  smarts: { en: "Smarts", uk: "Розум" },
  looks: { en: "Looks", uk: "Зовнішність" },
  wipeTitle: { en: "Start a new life?", uk: "Почати нове життя?" },
  wipe: { en: "The life on this phone will be erased.", uk: "Життя на цьому телефоні буде стерте." },
  cancel: { en: "Cancel", uk: "Скасувати" },
  erase: { en: "Erase it", uk: "Стерти" },
  langNote: { en: "The whole life switches, including the years already written.", uk: "Перемикається все життя, включно з уже написаними роками." },
  suggest: { en: "Suggest a name", uk: "Запропонувати ім'я" },
  thisName: { en: "This is the name", uk: "Це ім'я" },
  itsGirl: { en: "It's a girl", uk: "Це дівчинка" },
  itsBoy: { en: "It's a boy", uk: "Це хлопчик" },
  ok: { en: "All right", uk: "Добре" },
  face: { en: "Face", uk: "Обличчя" },
  dateNight: { en: "Go out together", uk: "Вийти разом" },
  beClose: { en: "Stay in together", uk: "Лишитися вдома вдвох" },
  compliment: { en: "Compliment", uk: "Зробити комплімент" },
  apologise: { en: "Apologise", uk: "Попросити пробачення" },
  moveIn: { en: "Ask to move in", uk: "Запропонувати жити разом" },
  teachChild: { en: "Teach them", uk: "Вчити" },
  comfort: { en: "Sit with them", uk: "Посидіти поруч" },
  childSchool: { en: "School, if it comes, will ask you in the year it happens.", uk: "Якщо буде школа, рік сам про це запитає." },
  stipend: { en: "Stipend", uk: "Стипендія" },
  fee: { en: "Fee", uk: "Плата" },
  danger: { en: "This work gets people hurt.", uk: "На цій роботі людей калічать." },
  occNote: { en: "You would be working for the occupation. People will know.", uk: "Ви працюватимете на окупацію. Люди це знатимуть." },
  deaths: { en: "civilian deaths, UN total, through", uk: "загиблі цивільні, сума ООН, на" },
  kidsHidden: { en: "Children deported or transferred: the register has not started.", uk: "Депортовані чи переміщені діти: реєстр ще не почався." },
  kids: { en: "Children deported or transferred, register", uk: "Депортовані чи переміщені діти, реєстр" },
  donbas: { en: "Donbas, UN record", uk: "Донбас, дані ООН" },
  ukraineWide: { en: "Ukraine, UN record", uk: "Україна, дані ООН" },
  studyTab: { en: "Study", uk: "Навчання" },
  self: { en: "Yourself", uk: "Себе" },
  peopleGroup: { en: "People", uk: "Люди" },
  course: { en: "University", uk: "Університет" },
  pickCourse: { en: "Pick a subject. It takes four years. The wage on the work list changes when you finish.", uk: "Оберіть спеціальність. Це чотири роки. Після закінчення змінюється список роботи." },
  studyingNow: { en: "You are studying", uk: "Ви вчитесь" },
  dropCourse: { en: "Leave the course", uk: "Залишити навчання" },
  finishedDegree: { en: "Degree", uk: "Диплом" },
  needsSmartsShort: { en: "Needs", uk: "Потрібно" },
  closeness: { en: "Closeness", uk: "Близькість" },
  mil: { en: "Military", uk: "Військо" },
  milNote: { en: "People die in this work. It is not a rank you collect.", uk: "На цій роботі гинуть. Це не звання, яке збирають." },
  playAs: { en: "Live as them", uk: "Жити як вони" },
  continueAs: { en: "Continue as", uk: "Продовжити як" },
  war: { en: "War", uk: "Війна" },
  nationality: { en: "Nationality", uk: "Громадянство" },
  occupation: { en: "Occupation", uk: "Окупація" },
  occHome: { en: "The street is not yours. Passport, protest, curfew.", uk: "Вулиця не ваша. Паспорт, протест, комендантська." },
  recent: { en: "Recent", uk: "Нещодавно" },
  assets: { en: "Home & money", uk: "Дім і гроші" },
  openMenu: { en: "Open", uk: "Відкрити" },
  parent: { en: "your parent", uk: "ваші батьки" },
  sibling: { en: "your sibling", uk: "ваш брат чи сестра" },
  brother: { en: "your brother", uk: "ваш брат" },
  sister: { en: "your sister", uk: "ваша сестра" },
  mother: { en: "your mother", uk: "ваша мати" },
  father: { en: "your father", uk: "ваш батько" },
  stepmother: { en: "your stepmother", uk: "ваша мачуха" },
  stepfather: { en: "your stepfather", uk: "ваш вітчим" },
  grandmother: { en: "your grandmother", uk: "ваша бабуся" },
  grandfather: { en: "your grandfather", uk: "ваш дідусь" },
  aunt: { en: "your aunt", uk: "ваша тітка" },
  uncle: { en: "your uncle", uk: "ваш дядько" },
  relative: { en: "your relative", uk: "ваш родич" },
  improve: { en: "Improve", uk: "Покращити" },
  sports: { en: "Sports", uk: "Спорт" },
  sportsNote: { en: "Join one here. Two clubs is the limit. Then play.", uk: "Запишіться тут. Дві секції — межа. Потім грайте." },
  playMatch: { en: "Play a match", uk: "Зіграти" },
  callThem: { en: "Call", uk: "Подзвонити" },
  walkThem: { en: "Walk together", uk: "Пройтися разом" },
  flirt: { en: "Flirt", uk: "Фліртувати" },
  lend: { en: "Lend money", uk: "Позичити гроші" },
  askMoney: { en: "Ask for money", uk: "Попросити грошей" },
  talk: { en: "Serious talk", uk: "Серйозна розмова" },
  playKid: { en: "Play", uk: "Погратися" },
  studyWith: { en: "Study together", uk: "Вчитися разом" },
  insult: { en: "Insult", uk: "Образити" },
  after: { en: "The counter stops at the end of 2022.", uk: "Лічильник зупиняється на кінці 2022." },
  haveCar: { en: "You have a used car. It helps a little on a road. It is not armour.", uk: "У вас стара машина. На дорозі вона трохи допомагає. Це не броня." },
  noCar: { en: "You have no car.", uk: "Машини немає." },
  partTime: { en: "Part-time", uk: "Підробіток" },
  partTimeNote: { en: "One of these, around the lectures. Under half a full wage.", uk: "Одне з цього, між парами. Менше ніж половина повної ставки." },
  fullTimeNote: { en: "Full-time means leaving the course first, from Study.", uk: "Повна ставка означає спершу залишити навчання, у розділі Навчання." },
  quitSide: { en: "Leave the part-time job", uk: "Залишити підробіток" },
  noSide: { en: "No part-time job.", uk: "Підробітку немає." },
  ownFlat: { en: "You own a small flat. No rent.", uk: "Мала квартира ваша. Оренди немає." },
  rentRoom: { en: "You rent a room.", uk: "Ви винаймаєте кімнату." },
  nowhere: { en: "You have nowhere to sleep.", uk: "Спати ніде." },
  perYearTaken: { en: "a year, taken when you age.", uk: "на рік, знімають, коли минає рік." },
  startAge: { en: "Starting age", uk: "Початковий вік" },
  pace: { en: "How time moves", uk: "Як іде час" },
  paceMonth: { en: "Month", uk: "Місяць" },
  paceHalf: { en: "Half year", uk: "Пів року" },
  paceYear: { en: "Year", uk: "Рік" },
  paceNote: { en: "A year can still stop for an illness or a choice. You are not moved out of Donetsk unless you pick a route.", uk: "Рік усе одно може зупинитися на хворобі чи виборі. З Донецька вас не вивозять, поки ви самі не оберете маршрут." },
  citizen: { en: "Citizenship", uk: "Громадянство" },
  tongues: { en: "Languages you speak", uk: "Мови, якими говорите" },
  learn: { en: "Practise", uk: "Вчити" },
  license: { en: "Driving licence", uk: "Посвідчення водія" },
  noLicense: { en: "No driving licence.", uk: "Посвідчення водія немає." },
  getLicense: { en: "Sit the driving test", uk: "Скласти на права" },
  hasLicense: { en: "You have a driving licence.", uk: "У вас є посвідчення водія." },
  schoolJob: { en: "Your occupation is school.", uk: "Ваша робота — школа." },
  childJob: { en: "You are too young to work.", uk: "Ви ще замалі для роботи." },
  partTimeTeen: { en: "From 13 you can work after school. Full-time starts at 18.", uk: "З 13 можна працювати після школи. Повна ставка — з 18." },
  thisMonthDeaths: { en: "this month", uk: "цього місяця" },
  warMore: { en: "Tap for what happened", uk: "Натисніть, щоб прочитати, що сталося" },
  takeRussian: { en: "Take a Russian passport", uk: "Взяти російський паспорт" },
  holdBoth: { en: "Keep both, hide the Ukrainian one", uk: "Лишити обидва, український сховати" },
  onlyUa: { en: "Ukrainian citizenship only", uk: "Лише українське громадянство" },
  ruCitizen: { en: "Russian citizenship.", uk: "Російське громадянство." },
  bothCitizen: { en: "Russian passport, Ukrainian one hidden.", uk: "Російський паспорт, український сховано." },
  noneCitizen: { en: "No citizenship you can show.", uk: "Немає громадянства, яке можна показати." },
} as const;

export type UiKey = keyof typeof UI;

export function ui(lang: Lang, key: UiKey) {
  return UI[key][lang];
}

export type PlaceId = "Donetsk" | "Dnipro" | "Kyiv" | "Kharkiv" | "Lviv" | "Mariupol" | "Odesa" | "Zaporizhzhia" | "Vinnytsia" | "Chernihiv" | "Uzhhorod" | "Russia" | "Poland" | "Germany" | "Czechia" | "England";

const PLACE_EN: Record<PlaceId, string> = {
  Donetsk: "Donetsk", Dnipro: "Dnipro", Kyiv: "Kyiv", Kharkiv: "Kharkiv", Lviv: "Lviv", Mariupol: "Mariupol",
  Odesa: "Odesa", Zaporizhzhia: "Zaporizhzhia", Vinnytsia: "Vinnytsia", Chernihiv: "Chernihiv", Uzhhorod: "Uzhhorod",
  Russia: "Russia", Poland: "Poland", Germany: "Germany", Czechia: "Czechia", England: "England",
};
const PLACE_UK: Record<PlaceId, string> = {
  Donetsk: "Донецьк", Dnipro: "Дніпро", Kyiv: "Київ", Kharkiv: "Харків", Lviv: "Львів", Mariupol: "Маріуполь",
  Odesa: "Одеса", Zaporizhzhia: "Запоріжжя", Vinnytsia: "Вінниця", Chernihiv: "Чернігів", Uzhhorod: "Ужгород",
  Russia: "Росія", Poland: "Польща", Germany: "Німеччина", Czechia: "Чехія", England: "Англія",
};

export function placeName(id: PlaceId, lang: Lang) {
  return lang === "uk" ? PLACE_UK[id] : PLACE_EN[id];
}

function agree(word: string, gender: Gender) {
  if (gender !== "woman") return word;
  if (word.endsWith("ий")) return word.slice(0, -2) + "а";
  if (word.endsWith("ій")) return word.slice(0, -2) + "я";
  return word;
}

const STATS = {
  happiness: {
    en: ["Miserable", "Unhappy", "Low", "Okay", "Content", "Happy", "Joyful"],
    uk: ["Зневірений", "Нещасливий", "Пригнічений", "Так собі", "Спокійний", "Щасливий", "Радісний"],
  },
  health: {
    en: ["Dying", "Sick", "Weak", "Fair", "Well", "Strong", "Excellent"],
    uk: ["Вмирає", "Хворий", "Слабкий", "Середньо", "Нормальний", "Міцний", "Відмінний"],
  },
  smarts: {
    en: ["Very low", "Low", "Average", "Sharp", "Bright", "Learned", "Brilliant"],
    uk: ["Дуже низький", "Низький", "Середній", "Кмітливий", "Тямущий", "Освічений", "Блискучий"],
  },
  looks: {
    en: ["Plain", "Ordinary", "Average", "Pleasant", "Attractive", "Striking", "Beautiful"],
    uk: ["Невиразний", "Звичайний", "Середній", "Приємний", "Привабливий", "Яскравий", "Вродливий"],
  },
} as const;

export type StatKind = keyof typeof STATS;

export function statWord(kind: StatKind, value: number, lang: Lang, gender: Gender) {
  const i = value <= 15 ? 0 : value <= 30 ? 1 : value <= 45 ? 2 : value <= 60 ? 3 : value <= 75 ? 4 : value <= 90 ? 5 : 6;
  const word = STATS[kind][lang][i];
  return lang === "uk" ? agree(word, gender) : word;
}

export function loveWord(value: number, lang: Lang, gender: Gender) {
  const en = ["Hostile", "Cold", "Uneasy", "Warm", "Close", "Devoted"];
  const uk = ["Ворожий", "Холодний", "Насторожений", "Теплий", "Близький", "Відданий"];
  const i = value <= 15 ? 0 : value <= 30 ? 1 : value <= 45 ? 2 : value <= 60 ? 3 : value <= 80 ? 4 : 5;
  return lang === "uk" ? agree(uk[i], gender) : en[i];
}

export function numbersNote(lang: Lang) {
  return lang === "uk"
    ? "Загиблі цивільні йдуть за річними підсумками місії ООН з прав людини по Донбасу з 2014 по 2021: 2 084 у 2014-му, включно з усіма 298 людьми з MH17 17 липня, потім 954 у 2015-му, далі менші річні числа до 2021-го. Разом 3 404. З 24 лютого 2022-го кут рахує перевірені втрати повномасштабного вторгнення, не лише 2022-й рік. Уточнені річні підсумки ООН: 8 423 вбитих і 12 670 поранених у 2022-му, 1 975 і 6 651 у 2023-му, 2 089 і 9 139 у 2024-му, 2 550 і 12 176 у 2025-му. На 31 жовтня 2026-го перевірена сума була 17 994 вбитих цивільних і 57 854 поранених. Листопад 2026-го додав 337 вбитих і 1 372 поранених. Це перевірений мінімум. ООН каже, що справжнє число вище. 3 404 цивільних, убитих на Донбасі з 2014 по 2021, лишаються окремим рядком. Їх не додають до 17 994.\n\nЛічильник дітей — це підтверджені Україною випадки депортації і примусового переміщення. На кінець 2022-го їх було близько 13 800. Міністерство юстиції підтвердило 20 775 випадків на початок грудня 2026-го. Гуманітарна дослідницька лабораторія Єльського університету в листопаді 2026-го назвала до 38 601 дитину, переміщену до Росії або окупованого Криму. Це інша, дослідницька оцінка, тож лічильник іде за підтвердженим реєстром. 80 дітей, які загинули на MH17, лишаються в підрахунку смертей за 2014-й.\n\nЛюди під окупацією — оцінка, не перепис, і вона включає Крим. Близько 2,4 мільйона з березня 2014-го в Криму, потім близько 6 мільйонів, коли до них додають окуповані частини Донецької та Луганської областей, і так до лютого 2022-го. Навесні 2022-го оцінка росте разом з окупованою територією, потім падає після осінніх відходів. Люди виїжджали, тож це не довоєнне населення тієї землі.\n\nВідсоток — приблизна частка території України під російською окупацією, разом із Кримом: близько 7% з 2015-го до 23 лютого 2022-го, близько 27% на весняному піку 2022-го, близько 18% на кінець 2022-го після повернення Харківщини і міста Херсон.\n\nЗагиблі військові до 31 січня 2022-го йдуть за приблизними підсумками місії ООН для тих, хто не був цивільним: близько 4 400 українських військових і близько 6 500 учасників збройних формувань. З 24 лютого 2022-го рівноцінного перевіреного публічного підсумку немає. Українські посадовці пізніше називали цифри щодо своїх сил, а оцінки російських втрат розходились на десятки тисяч. Ця гра не вигадує одну військову цифру за 2022-й.\n\nРік у цій грі — це життя, не архів. Події прив'язані до справжніх місяців. Люди, яких ви зустрічаєте, вигадані."
    : "Civilian deaths follow the UN human-rights mission's yearly totals for the Donbas from 2014 through 2021: 2,084 in 2014, including all 298 people killed on MH17 on 17 July, then 954 in 2015, then the smaller yearly totals through 2021. Those years sum to 3,404. From 2022 the figure switches to the UN's countrywide civilian toll for the full-scale invasion, 8,428 recorded for 2022, added on top.\n\nFrom 24 February 2022 the corner uses the UN mission's verified casualties for the full-scale invasion, not the 2022 year alone. OHCHR's revised annual totals are 8,423 killed and 12,670 injured in 2022, 1,975 and 6,651 in 2023, 2,089 and 9,139 in 2024, and 2,550 and 12,176 in 2025. On 31 October 2026 the verified cumulative stood at 17,994 civilians killed and 57,854 injured. November 2026 added 337 killed and 1,372 injured. These are verified minimums. OHCHR says the real number is higher and has not published a replacement total. The estimate in the corner is not a UN figure. From 20 May 2022 it adds about 20,000 for the Mariupol siege, the number Ukrainian city authorities gave and the UN could verify only in part, then adds 60 percent of the verified deaths after 2022 for occupied land and places under heavy fighting. Injured estimates scale the verified count by 1.35 and add about 15,000 for that same siege. The 3,404 Donbas civilian deaths from 2014 through 2021 stay on their own line. They are not folded into the 17,994.\n\nThe children register is Ukraine's verified cases of deportation and forced transfer. It was about 13,800 by the end of 2022. The Ministry of Justice had verified 20,775 cases by early December 2026. Yale's Humanitarian Research Lab, in November 2026, put the number of children moved to Russia or occupied Crimea as high as 38,601. That is a research estimate, not the same list, so the counter follows the verified register.\n\nPeople under occupation is an estimate, not a census, and it includes Crimea. About 2.4 million from March 2014 in Crimea, then about 6 million once the occupied parts of Donetsk and Luhansk are counted with it, through February 2022. The spring of 2022 pushes the estimate up as the occupied area grows, then it falls after the autumn withdrawals. People fled, so this is not the pre-war population of that land.\n\nThe percent is the approximate share of Ukraine's territory under Russian occupation, Crimea included: about 7% from 2015 until 23 February 2022, about 27% at the spring 2022 peak, about 18% by the end of 2022 after Kharkiv region and Kherson city were taken back.\n\nForces killed, through 31 January 2022, follow the UN mission's approximate totals for people who were not civilians: about 4,400 Ukrainian service personnel and about 6,500 members of armed groups. From 24 February 2022 there is no equivalent verified public total. Ukrainian officials later gave figures for their own forces, and estimates of Russian losses differed by tens of thousands. This game does not invent a single military death toll for 2022.\n\nA year in this game is a life, not an archive. The events are dated to real months. The people you meet are invented.";
}

export function hairWord(style: string, lang: Lang) {
  const en: Record<string, string> = {
    short: "Short", long: "Long", tied: "Bun", buzz: "Short", curls: "Curls", bob: "Bob", braid: "Braids", bun: "Bun", undercut: "Swept", afro: "Curls", bald: "Short", pony: "Bun",
    waves: "Long", bangs: "Side bob", shoulder: "Long", pixie: "Pixie", updo: "Bun",
    layers: "Side bob", curtain: "Side bob", halfup: "Bun", lob: "Bob", crown: "Braids",
    crop: "Short", fade: "Short", side: "Swept", crew: "Short", recede: "Short",
    quiff: "Spikes", slick: "Swept", textured: "Textured", caesar: "Short", part: "Side part",
  };
  const uk: Record<string, string> = {
    short: "Коротке", long: "Довге", tied: "Пучок", buzz: "Коротке", curls: "Кучері", bob: "Каре", braid: "Коси", bun: "Пучок", undercut: "Набік", afro: "Кучері", bald: "Коротке", pony: "Пучок",
    waves: "Довге", bangs: "Бокове каре", shoulder: "Довге", pixie: "Піксі", updo: "Пучок",
    layers: "Бокове каре", curtain: "Бокове каре", halfup: "Пучок", lob: "Каре", crown: "Коси",
    crop: "Коротке", fade: "Коротке", side: "Набік", crew: "Коротке", recede: "Коротке",
    quiff: "Їжачок", slick: "Набік", textured: "Текстурне", caesar: "Коротке", part: "Проділ",
  };
  return lang === "uk" ? (uk[style] ?? style) : (en[style] ?? style);
}
export function portraitLine(
  p: { gender: Gender; eyes: "brown" | "green" | "blue" | "grey"; hairStyle: string; hairColor: number; build: "slight" | "average" | "solid"; glasses: boolean; beard: boolean; freckles: boolean },
  lang: Lang,
) {
  const eyes = {
    brown: ["brown", "карі"],
    green: ["green", "зелені"],
    blue: ["blue", "блакитні"],
    grey: ["grey", "сірі"],
  }[p.eyes];
  const colors = [
    ["black", "чорне"],
    ["brown", "каштанове"],
    ["auburn", "руде"],
    ["blonde", "біляве"],
    ["dark blonde", "темно-русе"],
    ["grey", "сиве"],
    ["red", "яскраво-руде"],
  ];
  const color = colors[p.hairColor] ?? colors[0];
  const stylesEn: Record<string, string> = {
    short: "short", long: "long", tied: "a bun", buzz: "short", curls: "curly", bob: "a bob", braid: "braids", bun: "a bun", undercut: "swept", afro: "curly", bald: "short", pony: "a bun",
    waves: "long", bangs: "a side bob", shoulder: "long", pixie: "a pixie cut", updo: "a bun",
    layers: "a side bob", curtain: "a side bob", halfup: "a bun", lob: "a bob", crown: "braids",
    crop: "short", fade: "short", side: "swept", crew: "short", recede: "short",
    quiff: "spiky", slick: "swept", textured: "textured", caesar: "short", part: "a side part",
  };
  const stylesUk: Record<string, string> = {
    short: "коротке", long: "довге", tied: "пучок", buzz: "коротке", curls: "кучері", bob: "каре", braid: "коси", bun: "пучок", undercut: "набік", afro: "кучері", bald: "коротке", pony: "пучок",
    waves: "довге", bangs: "бокове каре", shoulder: "довге", pixie: "піксі", updo: "пучок",
    layers: "бокове каре", curtain: "бокове каре", halfup: "пучок", lob: "каре", crown: "коси",
    crop: "коротке", fade: "коротке", side: "набік", crew: "коротке", recede: "коротке",
    quiff: "їжачок", slick: "набік", textured: "текстурне", caesar: "коротке", part: "проділ",
  };
  const buildEn = p.build === "slight" ? "a slight build" : p.build === "solid" ? "a solid build" : "an average build";
  const buildUk = p.build === "slight" ? "тендітної статури" : p.build === "solid" ? "міцної статури" : "середньої статури";
  const extraEn = [p.glasses ? "glasses" : "", p.beard ? "a beard" : "", p.freckles ? "freckles" : ""].filter(Boolean).join(", ");
  const extraUk = [p.glasses ? "окуляри" : "", p.beard ? "борода" : "", p.freckles ? "веснянки" : ""].filter(Boolean).join(", ");
  const whoEn = p.gender === "woman" ? "A woman" : "A man";
  const whoUk = p.gender === "woman" ? "Жінка" : "Чоловік";
  const styleEn = stylesEn[p.hairStyle] ?? "their";
  const styleUk = stylesUk[p.hairStyle] ?? "";
  const en = `${whoEn} with ${buildEn}, ${eyes[0]} eyes, and ${styleEn} ${color[0]} hair${extraEn ? ", " + extraEn : ""}.`;
  const uk = `${whoUk} ${buildUk}, ${eyes[1]} очі, ${styleUk} ${color[1]} волосся${extraUk ? ", " + extraUk : ""}.`;
  return tx(lang, en, uk);
}
