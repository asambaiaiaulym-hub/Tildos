// TilDos — Практика, Барыс ИИ (Claude), Сөздік, Профиль модульдері + іске қосу
// =========================================================================
// 13. ЗИП-МОДУЛЬДЕР: ПРАКТИКА • БАРЫС ИИ • СӨЗДІК • ПРОФИЛЬ
//     (зиптегі TilDos-тан алынып, осы HTML интерфейсіне бейімделді)
// =========================================================================
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s).toLowerCase().replace(/[.,!?«»"“”—–\-:;()]/g, " ").replace(/\s+/g, " ").trim();
const rnd = a => a[Math.floor(Math.random() * a.length)];
const X = (kz, ru) => ({ kz, ru });
const uiL = () => appState.uiLang || "ru";
const m = o => (o ? dictTr(o, uiL()) : "");
// Аударма түймесінің жазуы (тіл коды). Қазақша тіркелгенде аударма түймесі көрсетілмейді
const TRL = { ru: "RU", en: "EN", tr: "TR", uz: "UZ", ky: "KY", zh: "中" };
const MAXT = 6;

/* ---------------- ДЕРЕКТЕР ---------------- */
const BASIC = [X("Сәлеметсіз бе!", "Здравствуйте!"), X("Рақмет!", "Спасибо!"), X("Кешіріңіз.", "Извините."), X("Қалыңыз қалай?", "Как ваши дела?"), X("Жақсы, рақмет.", "Хорошо, спасибо."), X("Түсінбедім, қайталаңызшы.", "Не понял(а), повторите, пожалуйста."), X("Баяу сөйлеңізші.", "Говорите медленнее, пожалуйста."), X("Бұл қанша тұрады?", "Сколько это стоит?"), X("Менің атым Айым.", "Меня зовут Айым."), X("Сау болыңыз!", "До свидания!")];

const ZS = [
  { id: "lib", t: "Кітапханада", s: "Жұмыс уақытын нақтылау", who: "Кітапханашы", tEn: "At the library", role: "a polite female librarian",
    goal: "Сенбі күнгі жұмыс уақытын және кітапты үйге алуға бола ма — соны біліңіз.", goalRu: "Узнайте часы работы в субботу и можно ли взять книгу домой.", goalEn: "Find out the Saturday opening hours and whether you can take a book home.",
    steps: ["Сәлемдесу", "Сенбі туралы сұрау", "Кітапты үйге алу", "Алғыс айту"], stepsEn: ["Greet", "Ask about Saturday", "Ask to borrow a book", "Say thank you"],
    kw: [["сәлем"], ["сенбі", "уақыт", "сағат"], ["үйге", "алуға"], ["рахмет", "рақмет"]],
    open: X("Сәлеметсіз бе! Кітапханаға қош келдіңіз. Сізге қалай көмектесе аламын?", "Здравствуйте! Добро пожаловать в библиотеку. Чем могу помочь?"),
    hint: [X("Сенбі күні кітапхана нешеде ашылады?", "Во сколько открывается библиотека в субботу?"), X("Кітапты үйге алуға бола ма?", "Можно взять книгу домой?"), X("Неше күнге береді?", "На сколько дней дают?")],
    off: [X("Сенбі күні кітапхана сағат 10:00-ден 16:00-ге дейін жұмыс істейді.", "В субботу библиотека работает с 10:00 до 16:00."), X("Иә, болады. Студенттік билетіңізді көрсетсеңіз, кітапты екі аптаға береміз.", "Да, можно. Если покажете студенческий билет, дадим книгу на две недели."), X("Оқасы жоқ! Тағы келіңіз.", "Не за что! Приходите ещё.")],
    ic: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-4a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h4z" fill="currentColor"/>' },
  { id: "can", t: "Асханада", s: "Баға және жеңілдік", who: "Кассир", tEn: "In the canteen", role: "a cheerful young male canteen cashier",
    goal: "Түскі ас бағасын, студенттерге жеңілдік бар-жоғын сұрап, тапсырыс беріңіз.", goalRu: "Спросите цену обеда, есть ли скидка студентам, и сделайте заказ.", goalEn: "Ask the price of lunch, whether students get a discount, and place an order.",
    steps: ["Сәлемдесу", "Бағасын сұрау", "Жеңілдік сұрау", "Тапсырыс беру"], stepsEn: ["Greet", "Ask the price", "Ask about a discount", "Place an order"],
    kw: [["сәлем"], ["бағасы", "қанша", "тұрады"], ["жеңілдік"], ["беріңіз", "аламын", "алайын"]],
    open: X("Сәлеметсіз бе! Бүгін ет, палау және жасымық сорпасы бар. Не аласыз?", "Здравствуйте! Сегодня мясо, плов и чечевичный суп. Что будете брать?"),
    hint: [X("Түскі ас қанша тұрады?", "Сколько стоит обед?"), X("Студенттерге жеңілдік бар ма?", "Есть скидка для студентов?"), X("Маған бір палау беріңізші.", "Дайте мне, пожалуйста, один плов.")],
    off: [X("Кешенді түскі ас 1500 теңге тұрады: сорпа, палау және шай.", "Комплексный обед стоит 1500 тенге: суп, плов и чай."), X("Иә, студенттік билет болса, он пайыз жеңілдік бар.", "Да, со студенческим билетом скидка десять процентов."), X("Жақсы! Барлығы 1350 теңге. Ас болсын!", "Хорошо! Всего 1350 тенге. Приятного аппетита!")],
    ic: '<path d="M3 11h18a9 9 0 0 1-18 0z" fill="currentColor"/><path d="M8 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' },
  { id: "comp", t: "Курстаспен", s: "Комплимент айту", who: "Айгерім", tEn: "With a classmate", role: "classmate Aigerim who has just given a presentation",
    goal: "Айгерімнің баяндамасы мен слайдтарын мақтап, оған сұрақ қойыңыз.", goalRu: "Похвалите доклад и слайды Айгерим и задайте ей вопрос.", goalEn: "Praise Aigerim's presentation and slides and ask her a question.",
    steps: ["Баяндаманы мақтау", "Слайдтарды мақтау", "Сұрақ қою", "Жылы аяқтау"], stepsEn: ["Praise the talk", "Praise the slides", "Ask a question", "End warmly"],
    kw: [["баяндама", "керемет", "тамаша"], ["слайд", "әдемі"], ["қалай", "қайдан", "?"], ["сәттілік", "жарайсың", "рахмет", "рақмет"]],
    open: X("Уф, баяндамам бітті! Қалай болды, ұнады ма?", "Уф, мой доклад закончился! Ну как, понравилось?"),
    hint: [X("Баяндамаң өте қызықты болды!", "Твой доклад был очень интересным!"), X("Слайдтарың қандай әдемі!", "Какие красивые у тебя слайды!"), X("Оны қай бағдарламада жасадың?", "В какой программе ты это сделала?")],
    off: [X("Рақмет! Мен қатты толқыдым.", "Спасибо! Я очень волновалась."), X("Шынымен бе? Слайдтарды Canva-да жасадым.", "Правда? Слайды я сделала в Canva."), X("Сен де жарайсың, қолдағаныңа рақмет!", "Ты тоже молодец, спасибо за поддержку!")],
    ic: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z" fill="currentColor"/>' },
  { id: "dorm", t: "Жатақханада", s: "Мәселе туралы хабарлау", who: "Комендант", tEn: "In the dorm", role: "a serious middle-aged female dorm supervisor",
    goal: "Бөлмеде шам жанбай тұрғанын айтып, кір жуатын бөлменің жұмыс уақытын біліңіз.", goalRu: "Сообщите, что в комнате не горит лампа, и узнайте часы работы прачечной.", goalEn: "Say the lamp in your room doesn't work and find out the laundry room hours.",
    steps: ["Сәлемдесу", "Бөлме нөмірін айту", "Шам туралы айту", "Кір жуу туралы сұрау"], stepsEn: ["Greet", "Give your room number", "Report the lamp", "Ask about the laundry"],
    kw: [["сәлем"], ["бөлме", "нөмір"], ["шам", "жанбай"], ["кір", "жуу"]],
    open: X("Иә, қарағым, тыңдап тұрмын. Не болды?", "Да, дорогая/дорогой, слушаю. Что случилось?"),
    hint: [X("Менің бөлмем 214-ші.", "Моя комната — 214-я."), X("Бөлмемде шам жанбай тұр.", "В моей комнате не горит лампа."), X("Кір жуатын бөлме нешеге дейін ашық?", "До скольки открыта прачечная?")],
    off: [X("Қай бөлмеде тұрасың?", "В какой комнате ты живёшь?"), X("Жарайды, ертең электрик келіп жөндейді.", "Хорошо, завтра придёт электрик и починит."), X("Кір жуатын бөлме күн сайын сағат 8-ден 22-ге дейін ашық.", "Прачечная открыта каждый день с 8 до 22 часов.")],
    ic: '<path d="M3 11 12 4l9 7v10h-6v-6H9v6H3z" fill="currentColor"/>' },
  { id: "way", t: "Көшеде", s: "Жол сұрау", who: "Ағай", tEn: "On the street", role: "an elderly man walking down the street",
    goal: "Ең жақын аялдамаға қалай жетуге болатынын және университетке қай автобус баратынын сұраңыз.", goalRu: "Спросите, как пройти к ближайшей остановке и какой автобус идёт до университета.", goalEn: "Ask how to get to the nearest bus stop and which bus goes to the university.",
    steps: ["Сыпайы тоқтату", "Аялдаманы сұрау", "Автобус нөмірін сұрау", "Алғыс айту"], stepsEn: ["Politely stop someone", "Ask about the stop", "Ask the bus number", "Say thank you"],
    kw: [["кешіріңіз", "ағай", "сәлем"], ["аялдама"], ["автобус", "нөмір"], ["рахмет", "рақмет"]],
    open: X("Иә, айналайын, не керек еді?", "Да, дорогой/дорогая, что нужно?"),
    hint: [X("Кешіріңіз, ең жақын аялдама қайда?", "Извините, где ближайшая остановка?"), X("Университетке қай автобус барады?", "Какой автобус идёт до университета?"), X("Жаяу қанша уақыт кетеді?", "Сколько идти пешком?")],
    off: [X("Тура жүріп, екінші бұрылыстан оңға бұрылыңыз. Аялдама дүкеннің жанында.", "Идите прямо и на втором повороте поверните направо. Остановка рядом с магазином."), X("Университетке 12-ші және 37-ші автобустар барады.", "До университета ходят 12-й и 37-й автобусы."), X("Оқасы жоқ, жолың болсын!", "Не за что, счастливого пути!")],
    ic: '<path d="M11 2h2v3h6l2.5 2.5L19 10h-6v2h-8l-2.5 2.5L5 17h6v5h2v-5" fill="currentColor"/>' },
  { id: "cafe", t: "Кофеханада", s: "Тапсырыс беру", who: "Бариста", tEn: "At the café", role: "a warm, friendly young female barista",
    goal: "Сусынға тапсырыс беріп, көлемін таңдап, картамен төлеуге бола ма — сұраңыз.", goalRu: "Закажите напиток, выберите размер и спросите, можно ли оплатить картой.", goalEn: "Order a drink, choose the size and ask if you can pay by card.",
    steps: ["Сәлемдесу", "Сусынға тапсырыс", "Көлем таңдау", "Төлем туралы сұрау"], stepsEn: ["Greet", "Order a drink", "Choose the size", "Ask about payment"],
    kw: [["сәлем"], ["кофе", "шай", "латте", "капучино"], ["үлкен", "кіші", "орташа"], ["карта", "төле"]],
    open: X("Сәлеметсіз бе! Не ішесіз?", "Здравствуйте! Что будете пить?"),
    hint: [X("Маған бір капучино беріңізші.", "Мне, пожалуйста, один капучино."), X("Орташа көлемін алайын.", "Возьму средний размер."), X("Картамен төлеуге бола ма?", "Можно оплатить картой?")],
    off: [X("Жақсы. Қандай көлемде: кіші, орташа әлде үлкен?", "Хорошо. Какой размер: маленький, средний или большой?"), X("Орташа капучино 1200 теңге тұрады.", "Средний капучино стоит 1200 тенге."), X("Иә, әрине, картаны осында тигізіңіз. Рақмет!", "Да, конечно, приложите карту сюда. Спасибо!")],
    ic: '<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="currentColor"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2M12 3v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' }
];
const FREE = { id: "free", t: "Еркін әңгіме", s: "Барыспен сөйлесу", who: "Барыс", tEn: "Free chat",
  role: "Barys, a cute little snow-leopard cub (talks like a sweet, cheerful 5-6-year-old: short sentences, warm words like досым, жаным, ура) and a friendly Kazakh tutor who chats about the student's day, studies, hobbies and plans",
  goal: "Барыстан кез келген нәрсені сұра. Қазақша жазсаң — қателерді түзетіп беремін.", goalRu: "Спросите Барыса о чём угодно. Если пишете по-казахски — он исправит ошибки.", goalEn: "Ask Barys anything. When you write in Kazakh he will correct your mistakes.", steps: [], stepsEn: [], kw: [],
  open: X("Сәлем, досым! Мен Барыспын. Бүгін күнің қалай өтті?", "Привет, друг! Я Барыс. Как прошёл твой день?"),
  hint: [X("Бүгін күнім жақсы өтті.", "Сегодня мой день прошёл хорошо."), X("Мен университетте оқимын.", "Я учусь в университете."), X("Бос уақытымда кітап оқимын.", "В свободное время я читаю книги.")],
  off: [X("Тамаша! Сен не оқисың?", "Отлично! Что ты изучаешь?"), X("Қызық екен! Бос уақытыңда не істегенді ұнатасың?", "Интересно! Что ты любишь делать в свободное время?"), X("Жарайсың! Ертең тағы сөйлесейік.", "Молодец! Давай завтра снова поговорим.")] };
const byId = id => id === "free" ? FREE : ZS.find(s => s.id === id);

const ZW = {
  food: [["нан", "хлеб"], ["су", "вода"], ["шай", "чай"], ["алма", "яблоко"], ["ет", "мясо"], ["сүт", "молоко"], ["қарбыз", "арбуз"], ["бал", "мёд"]],
  uni: [["кітап", "книга"], ["қалам", "ручка"], ["дәптер", "тетрадь"], ["мұғалім", "учитель"], ["сабақ", "урок"], ["сөмке", "сумка"], ["сағат", "часы"], ["компьютер", "компьютер"]],
  city: [["көше", "улица"], ["аялдама", "остановка"], ["автобус", "автобус"], ["дүкен", "магазин"], ["дәріхана", "аптека"], ["аурухана", "больница"], ["саябақ", "парк"], ["үй", "дом"]],
  fam: [["ана", "мама"], ["әке", "папа"], ["әже", "бабушка"], ["ата", "дедушка"], ["бала", "ребёнок"], ["дос", "друг"], ["мысық", "кошка"], ["ит", "собака"]],
  nat: [["күн", "солнце"], ["жаңбыр", "дождь"], ["қар", "снег"], ["тау", "гора"], ["өзен", "река"], ["гүл", "цветок"], ["ағаш", "дерево"], ["ай", "луна"]]
};
const CAT = { food: "Тағам", uni: "Университет", city: "Қала", fam: "Отбасы", nat: "Табиғат" };
const WORDS = Object.entries(ZW).flatMap(([c, a]) => a.map(w => ({ kz: w[0], ru: w[1], c })));
const PHR = [...BASIC, ...ZS.flatMap(s => s.hint), ...FREE.hint];

/* ---------------- КҮЙ ---------------- */
let zserver = false, srvTTS = false; const aCache = new Map();
let zsample = null, tts = null, dict = null, listening = false, dbase = "", dictTarget = "chat", C = null, L = null;
let serverUp = false, zmodel = "";
const hasAI = () => zserver || !!zsample;

function lessonVocab() {
  const out = [];
  CURRICULUM.forEach(u => u.lessons.forEach(l => { if (appState.completedLessons.includes(l.id)) l.vocab.forEach(v => out.push(X(v.kz, v.tr))); }));
  return out;
}
const learnedCount = () => appState.learned.length + lessonVocab().length;
function findPhrase(kz) {
  return PHR.find(p => p.kz === kz) || WORDS.find(w => w.kz === kz) || (appState.zphr || []).find(p => p.kz === kz) || null;
}
const reviewItems = () => (appState.review || []).map(findPhrase).filter(Boolean);
function addReview(kz, ru) {
  if (!findPhrase(kz)) { appState.zphr = appState.zphr || []; appState.zphr.push(X(kz, ru || "")); }
  if (!appState.review.includes(kz)) appState.review.unshift(kz);
  appState.review = appState.review.slice(0, 40);
}
function refreshCurrent() {
  if (currentTab === "prak") renderPrak();
  if (currentTab === "sozdik") renderPhr();
  if (currentTab === "profile") renderProf();
  if (currentTab === "ai") renderStrip();
}

/* ---------------- БАРЫС (HTML-дегі фото) ЖӘНЕ КӨҢІЛ-КҮЙ ---------------- */
// Барыс реакциялары (js/barys.js): кішкентай орындарда — бас суреті, үлкендерде — толық денесі
const HEAD_SIZES = ["av", "thk", "mixm"];
function M(e = "idle", cls = "") {
  const head = HEAD_SIZES.some(c => cls.split(" ").includes(c));
  const big = /\b(bigm|rhm)\b/.test(cls);
  return barysImg(e, "bf " + cls + (big ? " barys-tap" : ""), head);
}
function mood(sel, e) { document.querySelectorAll(sel).forEach(x => setBarys(e, x)); }
function confetti() {
  const c = document.createElement("div"); c.className = "zconf";
  const col = ["#2E7CF6", "#4DA3FF", "#5BB0FF", "#38B6F0", "#4F5BD5", "#84D8FF"];
  c.innerHTML = Array.from({ length: 40 }, () => `<i style="left:${Math.random() * 100}%;background:${rnd(col)};animation-delay:${Math.random() * .6}s"></i>`).join("");
  document.body.append(c); setTimeout(() => c.remove(), 3000);
}
function zmodal(html) {
  $("zmodal").innerHTML = `<div id="zscrim" class="fixed inset-0 bg-black/50 backdrop-blur-xs z-[60] flex items-center justify-center p-4"><div class="bg-white dark:bg-darkCard rounded-3xl max-w-sm w-full p-6 text-center shadow-md border-2 border-duoGray dark:border-darkBorder" role="dialog" aria-modal="true">${html}</div></div>`;
  $("zscrim").onclick = e => { if (e.target.id === "zscrim") closeZ(); };
}
const closeZ = () => { $("zmodal").innerHTML = ""; };

/* ---------------- ДЫБЫС: СӨЙЛЕУ ЖӘНЕ ТЫҢДАУ ---------------- */
function webSpeak(text, rate) {
  try {
    const ss = window.speechSynthesis; if (!ss) return; ss.cancel();
    const u = new SpeechSynthesisUtterance(String(text));
    const vs = ss.getVoices();
    const soft = x => /aigul|female|woman|zira|aigerim|madina|samantha|milena|yelda|seda|emel|dariya|irina|svetlana|google|natural/i.test(x.name) && !/\bmale\b|daulet|david|pavel|dmitr|tolga|ahmet/i.test(x.name);
    const pick = re => vs.find(x => re.test(x.lang) && /aigul/i.test(x.name)) || vs.find(x => re.test(x.lang) && soft(x)) || vs.find(x => re.test(x.lang));
    const v = pick(/^kk/i) || pick(/^tr/i) || pick(/^ru/i);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "kk-KZ";
    u.rate = rate || .85; u.pitch = 1.1; u.volume = .95; ss.speak(u);
  } catch (e) {}
}
// Бір ғана <audio> элементі қолданылады: телефонда (iOS/Android) алғашқы басуда «ашылып», кейін автоматты дыбыс шыға береді
const zAud = new Audio(); let audUnlocked = false;
function unlockAudio() {
  if (audUnlocked) return; audUnlocked = true;
  try { zAud.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA="; zAud.volume = 0; const p = zAud.play(); if (p && p.then) p.then(() => { zAud.pause(); zAud.volume = 1; }).catch(() => { zAud.volume = 1; audUnlocked = false; }); else zAud.volume = 1; } catch (e) {}
}
["pointerdown", "touchend", "keydown", "click"].forEach(ev => document.addEventListener(ev, unlockAudio, { once: false, passive: true }));
async function serverSpeak(text, rate) {
  const slow = !!rate && rate < .8, k = (slow ? "s|" : "n|") + text; let url = aCache.get(k);
  if (!url) {
    const r = await fetch("api/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: String(text).slice(0, 600), slow }) });
    if (!r.ok) throw 0;
    const b = await r.blob(); if (!b.size) throw 0;
    url = URL.createObjectURL(b); aCache.set(k, url);
  }
  try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {}
  zAud.pause(); zAud.volume = 1; zAud.src = url; zAud.currentTime = 0; await zAud.play();
}
// Браузерде жағымды қазақша дауыс бар ма (Edge: Aigul Online Natural, кейбір Android/Chrome Google дауыстары)
function goodLocalVoice() {
  try { return (window.speechSynthesis ? speechSynthesis.getVoices() : []).some(x => /^kk/i.test(x.lang) && /natural|online|aigul|google|neural/i.test(x.name)); } catch (e) { return false; }
}
function speak(text, rate) {
  if (!text) return; if (listening) stopDict();
  // 1) браузерде сапалы қазақ дауысы бар (мысалы Edge) — соны қолданамыз
  if (goodLocalVoice()) { try { zAud.pause(); } catch (e) {} webSpeak(text, rate); return; }
  // 2) жоқ болса — серверден бірдей жағымды дауыс (ноутбук пен телефонда бірдей)
  if (srvTTS) { serverSpeak(text, rate).catch(() => { srvTTS = false; setTimeout(() => { srvTTS = true; }, 60000); speakFallback(text, rate); }); return; }
  speakFallback(text, rate);
}
function speakFallback(text, rate) {
  if (tts) {
    tts.speak(String(text), { language: "kk", rate: rate || .85 }).catch(e => {
      if (e && e.code === "not_granted") { tts = null; webSpeak(text, rate); }
      else if (e && !["busy", "viewer_stopped"].includes(e.code)) webSpeak(text, rate);
    });
    return;
  }
  webSpeak(text, rate);
}
let lastSay = { txt: "", at: 0, slow: false };
function sayToggle(txt) {
  const now = Date.now(), slow = lastSay.txt === txt && now - lastSay.at < 4000 && !lastSay.slow;
  lastSay = { txt, at: now, slow }; speak(txt, slow ? .65 : undefined);
}
function stopDict() { if (listening && dict) { try { dict.stop().catch(() => {}); } catch (e) {} } }
function browserRec() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
  let r = null; const cb = { p() {}, f() {}, s() {} };
  return {
    onPartial(f) { cb.p = f; }, onFinal(f) { cb.f = f; }, onState(f) { cb.s = f; },
    start() {
      return new Promise((res, rej) => {
        try {
          r = new SR(); r.lang = "kk-KZ"; r.interimResults = true; r.continuous = false;
          r.onresult = e => { let fin = "", part = ""; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) fin += x[0].transcript; else part += x[0].transcript; } if (part) cb.p({ text: part }); if (fin) cb.f({ text: fin }); };
          r.onerror = ev => { cb.s({ state: "idle" }); if (ev.error === "not-allowed") rej({ code: "not_granted" }); };
          r.onend = () => cb.s({ state: "idle" }); r.start(); cb.s({ state: "listening" }); res();
        } catch (e) { rej(e); }
      });
    },
    stop() { try { r && r.stop(); } catch (e) {} return Promise.resolve(); }
  };
}
function wireDict(d) {
  dict = d; $("mic").classList.remove("hide");
  d.onPartial(({ text }) => { if (dictTarget === "chat") $("inp").value = dbase + text; else if ($("pheard")) $("pheard").textContent = "«" + text + "»"; });
  d.onFinal(({ text }) => {
    if (dictTarget === "chat") { dbase += text + " "; $("inp").value = dbase; }
    else { const it = L && L.items[L.i]; pronResult(((it && it.heard) ? it.heard + " " : "") + text); }
  });
  d.onState(({ state }) => {
    listening = state === "listening";
    $("mic").classList.toggle("on", listening && dictTarget === "chat");
    const pm = $("pm"); if (pm) pm.classList.toggle("on", listening && dictTarget === "pron");
  });
  if (L && L.i < L.items.length && L.items[L.i].k === "pron" && $("lesson").innerHTML) renderEx();
}

/* ---------------- ЖАТТЫҒУЛАР (зиптегі 7 механика) ---------------- */
const others = (ex, n) => shuffle(PHR.filter(p => p.kz !== ex.kz)).slice(0, n);
const exMC = p => ({ k: "mc", lab: "Аударма", q: "Қазақшасын таңдаңыз", p: m(p), ans: p.kz, speakAns: true, opts: shuffle([p.kz, ...others(p, 2).map(x => x.kz)]) });
const exMean = p => ({ k: "mc", lab: "Түсіну", q: "Бұл нені білдіреді?", p: p.kz, say: true, ans: m(p), opts: shuffle([m(p), ...others(p, 2).map(m)]) });
function exTile(p) {
  const tw = p.kz.replace(/[.,!?]/g, "").split(" ");
  const extra = shuffle(others(p, 4).flatMap(x => x.kz.replace(/[.,!?]/g, "").split(" ")).filter(w => !tw.includes(w))).slice(0, 3);
  return { k: "tile", lab: "Сөз плиткалары", q: "Сөйлемді құрастырыңыз", p: m(p), ans: p.kz, bank: shuffle([...tw, ...extra]), sel: [] };
}
const exListen = p => ({ k: "listen", lab: "Тыңдалым", q: "Тыңдап, естігеніңізді таңдаңыз", ans: p.kz, audio: p.kz, opts: shuffle([p.kz, ...others(p, 3).map(x => x.kz)]) });
function exPic(w, listen) {
  const ds = shuffle(WORDS.filter(x => x.kz !== w.kz)).slice(0, 3), all = shuffle([w, ...ds]);
  return listen
    ? { k: "pic", lab: "Тыңдалым", q: "Тыңдап, аудармасын таңдаңыз", audio: w.kz, ans: w.kz, opts: all.map(o => ({ show: m(o), val: o.kz })) }
    : { k: "pic", lab: "Сөздер", q: `«${m(w)}» қазақша қалай болады?`, audio: null, ans: w.kz, opts: all.map(o => ({ show: o.kz, val: o.kz })) };
}
const exPron = p => ({ k: "pron", lab: "Айтылым", q: "Дауыстап айтыңыз", kz: p.kz, mean: m(p), ans: p.kz });
const exFlash = w => ({ k: "flash", lab: "Жаңа сөз", q: "Жаңа сөз", w });
const exPairs = () => ({ k: "pairs", lab: "Жұптар", q: "Жұптарын табыңыз", ws: shuffle(WORDS.filter(w => w.kz !== w.ru)).slice(0, 5) });
const spkBtn = (txt, cls = "bs") => `<button class="${cls}" data-a="${esc(txt)}" aria-label="Тыңдау"><svg><use href="#spk"/></svg></button>`;

function run(title, items, onEnd) { L = { title, items, i: 0, ok: 0, combo: 0, best: 0, onEnd, graded: items.filter(x => x.k !== "flash").length }; renderEx(); }
function startLesson(id) {
  const s = byId(id); closeZ();
  run(s.t, [exMC(s.hint[0]), exListen(s.hint[2]), exTile(s.hint[1]), exPron(s.hint[0]), exMean(s.hint[2])],
    () => ({ btn: "Сұхбатқа өту", go: () => { startChat(id); switchTab("ai"); } }));
}

function renderEx() {
  const it = L.items[L.i]; it.choice = null;
  const face = it.k === "pic" && it.audio ? "tyndau" : (BARYS_BY_TASK[it.k] || "salem");
  let q = `<div class="q"><span class="qlabel">${esc(it.lab)}</span>`, foot = true;
  const opts = () => `<div class="opts">${it.opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="num">${i + 1}</span><span>${esc(o)}</span></button>`).join("")}</div>`;
  if (it.k === "mc" || it.k === "tile") q += `<h2>${esc(it.q)}</h2>`;
  else q += `<div class="qh"><h2>${esc(it.q)}</h2>${M(face, "qm lm")}</div>`;
  if (it.k === "mc") q += `<div class="prompt">${M(face, "mas lm")}${it.say ? `<button class="pb" data-a="${esc(it.p)}"><svg><use href="#spk"/></svg><span>${esc(it.p)}</span></button>` : `<div class="pb"><span>${esc(it.p)}</span></div>`}</div>${opts()}`;
  if (it.k === "listen") q += `<div class="bigspk">${spkBtn(it.audio)}<span class="cap">Қайта бассаңыз — баяу айтамын</span></div>${opts()}`;
  if (it.k === "pic") q += `${it.audio ? `<div class="bigspk">${spkBtn(it.audio)}<span class="cap">Қайта бассаңыз — баяу айтамын</span></div>` : ""}<div class="pics">${it.opts.map((o, i) => `<button class="pic" data-i="${i}">${esc(o.show)}</button>`).join("")}</div>`;
  if (it.k === "tile") q += `<div class="prompt">${M(face, "mas lm")}<div class="pb"><span>${esc(it.p)}</span></div></div><div class="ansl" id="ansl"></div><div class="bank" id="bank">${it.bank.map((w, i) => `<button class="tile" data-i="${i}">${esc(w)}</button>`).join("")}</div>`;
  if (it.k === "pron") q += `<div class="pron"><div class="kz" id="pkz">${it.kz.split(" ").map(w => `<span>${esc(w)}</span>`).join("")}</div><div class="mean">${esc(it.mean)}</div>
    <div class="prow">${spkBtn(it.kz, "bs sm")}${dict ? `<button class="bm" id="pm" aria-label="Айту"><svg><use href="#micI"/></svg></button>` : ""}</div>
    <div class="meter" id="pmeter"></div><div class="heard" id="pheard">${dict ? "Микрофонды басып, сөйлемді айтыңыз" : "Микрофон жоқ: тыңдап, дауыстап қайталаңыз"}</div>
    ${dict ? `<button id="pself" class="mt-2 text-xs font-extrabold text-duoBlue hover:underline">Микрофонсыз жалғастыру</button>` : ""}</div>`;
  if (it.k === "flash") {
    foot = false;
    q += `<div class="zflip"><div class="card3" id="fc" role="button" tabindex="0">
      <div class="face"><span class="ccat">${esc(CAT[it.w.c] || "Сөз")}</span><b>${esc(it.w.kz)}</b><small>Аудару үшін басыңыз</small></div>
      <div class="face bk"><small>Аудармасы / Мағынасы</small><b>${esc(m(it.w))}</b><small>${esc(CAT[it.w.c] || "")}</small></div></div></div>
      <div class="two"><button class="btn-3d btn-white py-3.5 rounded-2xl font-extrabold text-sm" id="fNo">Қайталау</button><button class="btn-3d btn-green py-3.5 rounded-2xl font-extrabold text-sm" id="fYes">Білемін ✓</button></div>`;
  }
  if (it.k === "pairs") {
    foot = false; const R = shuffle(it.ws), Lw = shuffle(it.ws);
    q += `<div class="pairs" id="pairs">${Lw.map((x, i) => `<button class="pc" data-s="L" data-id="${esc(x.kz)}" style="grid-column:1;grid-row:${i + 1}">${esc(x.kz)}</button><button class="pc" data-s="R" data-id="${esc(R[i].kz)}" style="grid-column:2;grid-row:${i + 1}">${esc(m(R[i]))}</button>`).join("")}</div>`;
  }
  q += `</div>`;
  $("lesson").innerHTML = `<div class="les"><div class="in"><div class="lhead"><button class="lx" id="lx" aria-label="Жабу">✕</button><div class="lbar"><i style="width:${L.i / L.items.length * 100}%"></i></div><span class="combo" id="combo"><i class="ico-flame"></i>${L.combo}</span></div>${q}</div>
    ${foot ? `<div class="lfoot" id="lfoot"><div class="in2" id="lf"><div class="flex flex-col sm:flex-row items-center justify-between gap-4"><span class="hidden sm:block text-xs font-bold text-duoTextLight dark:text-slate-400">Жауапты таңдап, «Тексеру» батырмасын басыңыз</span><button class="btn-3d btn-green w-full sm:w-44 py-3.5 rounded-2xl font-extrabold text-sm disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none" id="chk" disabled>Тексеру</button></div></div></div>` : ""}</div>`;

  $("lx").onclick = () => { playSound("click"); stopDict(); $("lesson").innerHTML = ""; };
  $("lesson").querySelectorAll("[data-a]").forEach(b => b.onclick = () => sayToggle(b.dataset.a));
  const pick = (sel, val) => $("lesson").querySelectorAll(sel).forEach(b => b.onclick = () => {
    playSound("click");
    $("lesson").querySelectorAll(sel).forEach(x => x.setAttribute("aria-pressed", x === b));
    it.choice = val(+b.dataset.i); $("chk").disabled = false;
    if (it.speakAns || (it.k === "pic" && !it.audio)) speak(it.choice);
  });
  if (it.k === "mc" || it.k === "listen") pick(".opt", i => it.opts[i]);
  if (it.k === "pic") pick(".pic", i => it.opts[i].val);
  if (it.audio) setTimeout(() => speak(it.audio), 350);
  if (it.k === "tile") {
    const draw = () => {
      $("ansl").innerHTML = it.sel.map((bi, k) => `<button class="tile" data-k="${k}">${esc(it.bank[bi])}</button>`).join("");
      document.querySelectorAll("#bank .tile").forEach(b => b.classList.toggle("used", it.sel.includes(+b.dataset.i)));
      $("ansl").querySelectorAll(".tile").forEach(b => b.onclick = () => { playSound("click"); it.sel.splice(+b.dataset.k, 1); draw(); });
      it.choice = it.sel.map(i => it.bank[i]).join(" "); $("chk").disabled = !it.sel.length;
    };
    document.querySelectorAll("#bank .tile").forEach(b => b.onclick = () => { playSound("click"); it.sel.push(+b.dataset.i); draw(); });
  }
  if (it.k === "pron") {
    const selfMode = () => { it.self = true; $("chk").disabled = false; $("chk").textContent = "Мен айттым"; };
    if (!dict) selfMode();
    else {
      $("pself").onclick = () => { playSound("click"); stopDict(); $("pself").remove(); selfMode(); };
      $("pm").onclick = () => {
      if (listening) { dict.stop().catch(() => {}); return; }
      dictTarget = "pron"; it.heard = ""; $("pheard").textContent = "Тыңдап тұрмын…";
      dict.start().catch(() => { $("pheard").textContent = "Микрофон қосылмады. Тыңдап, дауыстап қайталаңыз."; selfMode(); });
      };
    }
  }
  if (it.k === "flash") {
    const fc = $("fc"), flip = () => { playSound("click"); fc.classList.toggle("on"); };
    fc.onclick = flip; fc.onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); } };
    setTimeout(() => speak(it.w.kz), 300);
    $("fYes").onclick = () => { playSound("correct"); if (!appState.learned.includes(it.w.kz)) appState.learned.push(it.w.kz); saveState(); nextEx(); };
    $("fNo").onclick = () => { playSound("click"); appState.learned = appState.learned.filter(x => x !== it.w.kz); saveState(); nextEx(); };
  }
  if (it.k === "pairs") {
    let sel = null, left = it.ws.length, miss = 0;
    $("pairs").querySelectorAll(".pc").forEach(b => b.onclick = () => {
      if (b.dataset.s === "L") speak(b.textContent); else playSound("click");
      if (!sel || sel.dataset.s === b.dataset.s) { if (sel) sel.removeAttribute("aria-pressed"); sel = b; b.setAttribute("aria-pressed", "true"); return; }
      const a = sel; sel = null; a.removeAttribute("aria-pressed");
      if (a.dataset.id === b.dataset.id) {
        playSound("correct"); a.classList.add("ok"); b.classList.add("ok"); L.combo++; L.best = Math.max(L.best, L.combo); left--;
        if (left === 0) { L.ok += miss ? .5 : 1; setTimeout(nextEx, 500); }
      } else {
        playSound("wrong"); miss++; L.combo = 0;
        [a, b].forEach(x => { x.classList.add("no"); setTimeout(() => x.classList.remove("no"), 400); });
      }
      $("combo").innerHTML = `<i class="ico-flame"></i>${L.combo}`;
    });
  }
  if ($("chk")) $("chk").onclick = check;
}
function wordScore(target, heard) {
  const tw = norm(target).split(" "), hw = norm(heard).split(" ");
  const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
  const hit = tw.map(w => hw.some(h => 1 - lev(w, h) / Math.max(w.length, h.length) >= .7));
  return { hit, pct: Math.round(hit.filter(Boolean).length / tw.length * 100) };
}
function pronResult(text) {
  const it = L && L.items[L.i]; if (!it || it.k !== "pron" || !$("pkz")) return;
  it.heard = text; const r = wordScore(it.kz, text); it.pct = r.pct;
  $("pkz").querySelectorAll("span").forEach((s, i) => s.className = r.hit[i] ? "g" : "r");
  $("pmeter").textContent = r.pct + "%"; $("pmeter").style.color = r.pct >= 60 ? "#2E7CF6" : "#4F5BD5";
  $("pheard").textContent = `Естідім: «${text}»`; $("chk").disabled = false;
}
function check() {
  const it = L.items[L.i];
  const right = it.k === "pron" ? (it.self || (it.pct || 0) >= 60) : norm(it.choice || "") === norm(it.ans);
  if (right) { L.ok++; L.combo++; L.best = Math.max(L.best, L.combo); if (it.k === "pron") appState.pron++; }
  else {
    L.combo = 0;
    const p = PHR.find(x => x.kz === it.ans || m(x) === it.ans);
    if (p && it.k !== "pron" && !appState.review.includes(p.kz)) appState.review.unshift(p.kz);
  }
  saveState();
  playSound(right ? "correct" : "wrong");
  $("lfoot").className = "lfoot " + (right ? "good" : "bad");
  mood("#lesson .lm", right ? "joy" : "care");
  const title = right ? pickOne(["Ура! Дұрыс болды!", "Жарайсың, досым! Қуанып кеттім!", "Вау, қандай ақылдысың!", "Тамаша! Мен сенімен мақтанамын!"])
    : it.k === "pron" ? "Тағы жаттығайық!" : pickOne(["Ештеңе етпейді, жаным. Қайта көрейік!", "Ой, дәл болмады. Қорықпа, мен жаныңдамын!", "Қателесу — үйренудің бір жолы!"]);
  const sub = right ? "" : it.k === "pron" ? "Тағы бір рет тыңдап, баяу қайталаңыз." : "Дұрыс жауабы: " + it.ans;
  $("lf").innerHTML = `<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div><div class="verd"><i><svg>${right ? '<use href="#check"/>' : '<use href="#xmark"/>'}</svg></i>${esc(title)}</div>${sub ? `<p>${esc(sub)}</p>` : ""}</div>
    <button class="btn-3d ${right ? "btn-green" : "btn-red"} w-full sm:w-44 py-3.5 rounded-2xl font-extrabold text-sm shrink-0" id="nx">Жалғастыру</button></div>`;
  $("combo").innerHTML = `<i class="ico-flame"></i>${L.combo}`;
  if (right && it.k !== "pron") setTimeout(() => speak(it.k === "mc" && it.say ? it.p : (it.k === "pic" && it.audio ? it.audio : it.ans)), 200);
  $("nx").onclick = () => { playSound("click"); nextEx(); }; $("nx").focus();
}
function nextEx() { stopDict(); L.i++; if (L.i < L.items.length) renderEx(); else runDone(); }
function runDone() {
  const g = Math.max(1, L.graded), xp = Math.round(L.ok * 5) + (L.best >= 3 ? 5 : 0), acc = Math.round(Math.min(1, L.ok / g) * 100), coins = Math.max(3, Math.round(xp / 3));
  appState.xp += xp; appState.coins += coins; appState.dailyQuests.xpEarnedToday += xp;
  appState.prac++; appState.best = Math.max(appState.best, L.best); saveState();
  playSound("complete");
  const end = L.onEnd ? L.onEnd() : null;
  $("lesson").innerHTML = `<div class="les"><div class="in"><div class="big">${M(acc === 100 ? "tanqalu" : acc >= 50 ? "quanysh" : "mungaiu", "bigm")}
    <h2>${acc >= 80 ? "Ура! Керемет нәтиже!" : "Жаттығу аяқталды!"}</h2><p>${end ? "Енді Барыспен нағыз сұхбат құрайық." : "Мен сенімен мақтанамын, досым! Күніне 5 минут — және сен қазақша сөйлейсің!"}</p>
    <div class="grid grid-cols-3 gap-3 mt-6 max-w-md mx-auto">
      <div class="border-2 border-duoYellow bg-sky-50 dark:bg-sky-950/30 rounded-2xl p-3"><div class="text-[10px] font-extrabold text-duoYellowDark dark:text-duoYellow">Тәжірибе</div><div class="text-2xl font-black text-duoYellowDark dark:text-duoYellow mt-1">+${xp}</div></div>
      <div class="border-2 border-duoGreen bg-sky-50 dark:bg-sky-950/30 rounded-2xl p-3"><div class="text-[10px] font-extrabold text-duoGreenDark dark:text-duoGreen">Дұрыстық</div><div class="text-2xl font-black text-duoGreenDark dark:text-duoGreen mt-1">${acc}%</div></div>
      <div class="border-2 border-duoBlue bg-blue-50 dark:bg-blue-950/30 rounded-2xl p-3"><div class="text-[10px] font-extrabold text-duoBlue">Қатарынан</div><div class="text-2xl font-black text-duoBlue mt-1">${L.best}</div></div>
    </div></div></div>
    <div class="lfoot"><div class="in2"><button class="btn-3d btn-green w-full py-4 rounded-2xl font-extrabold text-sm" id="endB">${esc(end ? end.btn : "Жалғастыру")}</button></div></div></div>`;
  confetti();
  $("endB").onclick = () => { playSound("click"); $("lesson").innerHTML = ""; if (end) end.go(); else refreshCurrent(); };
}

/* ---------------- ПРАКТИКА ---------------- */
const PRAC = {
  mix: () => { const p = shuffle(PHR), w = shuffle(WORDS); run("Күнделікті жаттығу", [exListen(p[0]), exPic(w[0], true), exPron(p[1]), exTile(p[2]), exPairs(), exMC(p[3]), exPron(p[4]), exMean(p[5])]); },
  speak: () => run("Айтылым", shuffle(PHR).slice(0, 6).map(exPron)),
  listen: () => { const ps = shuffle(PHR).slice(0, 4), ws = shuffle(WORDS).slice(0, 4); run("Тыңдалым", shuffle([...ps.map(exListen), ...ws.map(w => exPic(w, true))])); },
  words: () => { const nl = WORDS.filter(w => !appState.learned.includes(w.kz)); const ws = shuffle(nl.length >= 4 ? nl : WORDS).slice(0, 4); run("Сөздер", [...ws.map(exFlash), ...shuffle(ws).slice(0, 2).map(w => exPic(w)), exPairs()]); },
  mist: () => { const r = reviewItems().filter(p => PHR.includes(p)); const s = shuffle(r.length ? r : PHR).slice(0, 6); run("Қателерім", s.map((p, i) => [exMC, exListen, exTile][i % 3](p))); }
};
function renderPrak() {
  const MODES = [
    ["speak", "Айтылым", "Тыңда да, дауыстап қайтала", "micI", "btn-green", `айтылды: ${appState.pron}`],
    ["listen", "Тыңдалым", "Тыңда да, дұрысын таңда", "headI", "btn-purple", "тапсырма: 8"],
    ["words", "Сөздер", "Карточкалар мен жұптар", "bookI", "btn-teal", `${appState.learned.length} / ${WORDS.length} сөз`],
    ["mist", "Қателерім", "Қиын фразаларды қайтала", "redoI", "btn-red", `фраза: ${appState.review.length}`]
  ];
  const mb = appState.mistakesBank.length;
  $("v-prak").innerHTML = `
    <div class="mb-6">
      <h1 class="text-2xl sm:text-3xl font-black">Практика</h1>
      <p class="text-sm font-semibold text-duoTextLight dark:text-slate-400 mt-1">Күн сайын аздап — сөйлеу дағдысы осылай қалыптасады.</p>
    </div>
    <button data-m="mix" class="w-full flex items-center gap-4 text-left rounded-3xl bg-gradient-to-br from-duoTeal to-sky-600 p-5 text-white shadow-[0_5px_0_#1E94D6] mb-5 btn-3d">
      ${M("joy", "mixm")}
      <div class="flex-1 min-w-0">
        <span class="px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-black">≈ 4 минут • 8 тапсырма</span>
        <h3 class="text-xl font-black leading-snug mt-1.5">Күнделікті жаттығу</h3>
        <p class="text-xs font-bold text-sky-50 mt-0.5">Тыңда, айт, құрастыр, жұпта — бәрі бір жаттығуда</p>
      </div>
    </button>
    <div class="grid grid-cols-2 gap-4">
      ${MODES.map(x => `
        <button data-m="${x[0]}" class="text-left border-2 border-duoGray dark:border-darkBorder rounded-3xl p-4 bg-white dark:bg-darkCard hover:border-duoBlue transition flex flex-col gap-2 min-h-[160px]">
          <span class="btn-3d ${x[4]} w-12 h-12 rounded-2xl flex items-center justify-center"><svg class="w-6 h-6"><use href="#${x[3]}"/></svg></span>
          <span class="font-black text-base leading-tight">${x[1]}</span>
          <span class="text-xs font-semibold text-duoTextLight dark:text-slate-400">${x[2]}</span>
          <span class="mt-auto self-start px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-duoBlue text-[11px] font-black">${esc(x[5])}</span>
        </button>`).join("")}
    </div>
    ${mb ? `
    <div class="mt-5 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border-2 border-duoRed/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h3 class="font-black text-duoRed">Сабақтағы қателер (${mb})</h3>
        <p class="text-xs font-semibold text-duoTextLight dark:text-slate-300">«Үйрену» бөліміндегі қателескен сұрақтарды қайта орындап, +15 XP алыңыз!</p>
      </div>
      <button onclick="startMistakesReviewLesson()" class="btn-3d btn-red px-5 py-2.5 rounded-xl font-extrabold text-xs shrink-0">Қателерді қайталау</button>
    </div>` : ""}
    <div class="mt-5 rounded-3xl border-2 border-duoGray dark:border-darkBorder p-4 bg-white dark:bg-darkCard flex items-center gap-3">
      ${M("idle", "qm")}
      <div class="flex-1 text-sm font-bold">Жаттықтың ба? Енді үйренгеніңді Барыспен нағыз сұхбатта қолдан!</div>
      <button onclick="switchTab('ai')" class="btn-3d btn-blue px-4 py-2.5 rounded-xl font-extrabold text-xs shrink-0">Барыс ИИ</button>
    </div>`;
  $("v-prak").querySelectorAll("[data-m]").forEach(b => b.onclick = () => { playSound("click"); PRAC[b.dataset.m](); });
}

/* ---------------- СӨЗДІК (сөйлесу кітапшасы) ---------------- */
// Пайдаланушының өз фотолары (браузерде сақталады): { "қазақша мәтін": "data:image/jpeg;base64,..." }
const PHOTO_KEY = "tildos_dict_photos";
let dictPhotos = (() => { try { return JSON.parse(localStorage.getItem(PHOTO_KEY)) || {}; } catch (e) { return {}; } })();
function savePhotos() { try { localStorage.setItem(PHOTO_KEY, JSON.stringify(dictPhotos)); return true; } catch (e) { return false; } }
// Нақты фотолар (Wikipedia): мақала атауы -> сурет сілтемесі. Жаңа атаулар ғана 40-тан топтап сұралады
const WIKI_KEY = "tildos_wiki_titles_v2";
let wikiT = (() => { try { return JSON.parse(localStorage.getItem(WIKI_KEY)) || {}; } catch (e) { return {}; } })();
let wikiBusy = false, wikiTried = false;
const wikiCands = kz => [].concat(WORD_WIKI[kz] || []);
function wordPhoto(kz) {
  if (WORD_PHOTO_URL[kz]) return WORD_PHOTO_URL[kz];
  for (const t of wikiCands(kz)) if (wikiT[t]) return wikiT[t]; // алғашқы суреті бар атау
  return "";
}
async function loadWikiPics() {
  if (wikiBusy || wikiTried) return;
  const need = [...new Set(Object.keys(WORD_WIKI).flatMap(wikiCands))].filter(t => !(t in wikiT));
  if (!need.length) return;
  wikiBusy = true; wikiTried = true;
  try {
    for (let i = 0; i < need.length; i += 40) {
      const chunk = need.slice(i, i + 40);
      const url = "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=480&pilimit=50&titles=" + encodeURIComponent(chunk.join("|"));
      const r = await fetch(url);
      if (!r.ok) throw new Error("HTTP " + r.status);
      const q = (await r.json()).query || {};
      const hop = {}; // normalized + redirects: бастапқы атау -> соңғы атау
      [...(q.normalized || []), ...(q.redirects || [])].forEach(x => { hop[x.from] = x.to; });
      const byTitle = {}; Object.values(q.pages || {}).forEach(pg => { byTitle[pg.title] = pg.thumbnail && pg.thumbnail.source; });
      chunk.forEach(t => { let f = t; for (let k = 0; k < 3 && hop[f]; k++) f = hop[f]; wikiT[t] = byTitle[f] || ""; });
      try { localStorage.setItem(WIKI_KEY, JSON.stringify(wikiT)); } catch (e) {}
      if (currentTab === "sozdik") renderPhr();
    }
  } catch (e) { /* интернет жоқ — эмодзи көрсетіле береді; келесі ашқанда қайта байқалады */ }
  wikiBusy = false;
}
// Суретті кішірейтіп (ұзын жағы 360 px) JPEG-ке айналдырады, сонда жады аз кетеді
function shrinkPhoto(file, max = 360) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = reject;
    fr.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.8));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
function pickPhoto(kz) {
  const f = document.createElement("input");
  f.type = "file"; f.accept = "image/*";
  f.onchange = async () => {
    const file = f.files && f.files[0]; if (!file) return;
    try {
      dictPhotos[kz] = await shrinkPhoto(file);
      if (!savePhotos()) { delete dictPhotos[kz]; showToast("Жад толып қалды — бірнеше фотоны өшіріңіз"); return; }
      playSound("correct"); renderPhr();
    } catch (e) { showToast("Фотоны ашу мүмкін болмады"); }
  };
  f.click();
}
function bigPhoto(kz) {
  const mine = !!dictPhotos[kz], src = dictPhotos[kz] || wordPhoto(kz);
  if (!src) return;
  zmodal(`<div class="dframe"><img src="${esc(src)}" alt="${esc(kz)}" referrerpolicy="no-referrer"></div>
    <div class="font-black text-2xl mt-4">${esc(kz)}</div>
    ${mine ? "" : '<div class="text-[10px] font-semibold text-duoTextLight dark:text-slate-400 mt-1">Сурет: Wikipedia</div>'}
    <button id="bpSay" class="btn-3d btn-blue w-full py-3 rounded-2xl font-extrabold text-xs mt-4">Тыңдау</button>
    <button id="bpClose" class="btn-3d btn-white w-full py-3 rounded-2xl font-extrabold text-xs text-duoTextLight mt-2">Жабу</button>`);
  $("bpSay").onclick = () => sayToggle(kz);
  $("bpClose").onclick = () => { playSound("click"); closeZ(); };
}
const CAM_SVG = '<svg viewBox="0 0 24 24" class="w-4 h-4" fill="currentColor"><path d="M9 3 7.2 5H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3zm3 5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/></svg>';
const DEL_SVG = '<svg viewBox="0 0 24 24" class="w-4 h-4" fill="currentColor"><path d="M6 7h12l-1 13H7zM9 3h6l1 2h4v2H4V5h4z"/></svg>';

// ---------- Сөздік: ортақ бөліктер (сөздер беті мен әліпби беті үшін) ----------
let dictMode = "words"; // "words" — сөздік, "alpha" — әліпби
let alphaSel = "А";
const dEmoji = k => `<span class="dpic dpic-e" aria-hidden="true">${WORD_PIC[k] || "💬"}</span>`;
const dPic = o => {
  if (dictPhotos[o.kz]) return `<img class="dpic dpic-w" data-big="${esc(o.kz)}" src="${dictPhotos[o.kz]}" alt="">`;
  const u = wordPhoto(o.kz);
  if (u) return `<img class="dpic dpic-w" data-big="${esc(o.kz)}" src="${esc(u)}" alt="${esc(o.kz)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML=this.dataset.fb" data-fb="${esc(dEmoji(o.kz))}">`;
  return dEmoji(o.kz);
};
function dRow(o, lang, sec) {
  return `<div role="button" tabindex="0" class="drow w-full text-left border-2 border-duoGray dark:border-darkBorder rounded-2xl p-3 bg-white dark:bg-darkCard flex items-center gap-3 hover:border-duoBlue transition cursor-pointer" data-kz="${esc(o.kz)}">
      ${dPic(o)}
      <div class="min-w-0 flex-1"><div class="font-black text-sm sm:text-base" data-i18n-skip>${esc(o.kz)}</div><div class="text-xs font-semibold text-duoTextLight dark:text-slate-400">${esc(dictTr(o, lang))}</div>${sec ? `<div class="text-[10px] font-extrabold text-duoBlue mt-0.5">${esc(sec)}</div>` : ""}</div>
      <button type="button" class="dcam btn-3d btn-white p-2.5 rounded-xl shrink-0" data-cam="${esc(o.kz)}" title="${dictPhotos[o.kz] ? "Фотоны өшіру" : "Өз фотоңызды қосу"}" aria-label="${dictPhotos[o.kz] ? "Фотоны өшіру" : "Фото қосу"}">${dictPhotos[o.kz] ? DEL_SVG : CAM_SVG}</button>
      <span class="btn-3d btn-white p-2.5 rounded-xl text-xs shrink-0"><i class=ico-speaker></i></span></div>`;
}
function dictHead(lang, title, sub) {
  const langSel = "";
  const chip = (m, t) => `<button type="button" data-dmode="${m}" class="btn-3d ${dictMode === m ? "btn-blue" : "btn-white"} px-5 py-2.5 rounded-xl font-extrabold text-xs">${t}</button>`;
  return `
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
      <div>
        <h1 class="text-2xl sm:text-3xl font-black">${title}</h1>
        <p class="text-sm font-semibold text-duoTextLight dark:text-slate-400 mt-1">${sub}</p>
      </div>
      <div class="flex flex-col items-start sm:items-end gap-2 self-start sm:self-auto">
        ${langSel}
        <div class="px-3 py-1.5 rounded-xl bg-sky-100 dark:bg-sky-900/40 text-duoBlue font-extrabold text-xs">Үйренген сөз: ${learnedCount()}</div>
      </div>
    </div>
    <div class="flex gap-2 mb-5">${chip("words", "Сөздік")}${chip("alpha", "Әліпби")}</div>`;
}
function bindDictCommon(root) {
  root.querySelectorAll("[data-dmode]").forEach(b => b.onclick = () => { playSound("click"); dictMode = b.dataset.dmode; renderPhr(); });
  root.querySelectorAll("[data-kz]").forEach(b => {
    b.onclick = () => sayToggle(b.dataset.kz);
    b.onkeydown = e => { if ((e.key === "Enter" || e.key === " ") && e.target === b) { e.preventDefault(); sayToggle(b.dataset.kz); } };
  });
  root.querySelectorAll("[data-cam]").forEach(b => b.onclick = e => {
    e.stopPropagation(); playSound("click");
    const kz = b.dataset.cam;
    if (dictPhotos[kz]) { delete dictPhotos[kz]; savePhotos(); renderPhr(); } else pickPhoto(kz);
  });
  root.querySelectorAll("[data-big]").forEach(im => im.onclick = e => { e.stopPropagation(); playSound("click"); bigPhoto(im.dataset.big); });
  loadWikiPics();
}
// Сөздіктің барлық бөліміндегі жазбалар бір тізімде: [{ o, sec }], қайталанбайды
function dictAll() {
  const seen = new Set(), out = [];
  const add = (arr, sec) => arr.forEach(o => { if (!seen.has(o.kz)) { seen.add(o.kz); out.push({ o, sec }); } });
  add(BASIC, "Негізгі фразалар"); add(lessonVocab(), "Сабақтан үйренген сөздер");
  [...ZS, FREE].forEach(s => add(s.hint, s.t));
  Object.keys(ZW).forEach(c => add(WORDS.filter(w => w.c === c), CAT[c]));
  add(reviewItems(), "Менің қайталау тізімім");
  return out;
}

function renderPhr() {
  if (dictMode === "alpha") return renderAlpha();
  const q = ($("pq") && $("pq").value) || "";
  const lang = appState.uiLang || "ru";
  const tr = o => dictTr(o, lang);
  const ok = o => !q || norm(o.kz + " " + o.ru + " " + tr(o)).includes(norm(q));
  const row = o => dRow(o, lang);
  const grp = (title, items, tag = "text-duoBlue") => items.length ? `<div class="mb-6"><h3 class="font-black text-xs ${tag} mb-2.5 uppercase tracking-wide">${title}</h3><div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${items.map(row).join("")}</div></div>` : "";
  const rv = reviewItems().filter(ok);
  const mb = appState.mistakesBank;
  let h = dictHead(lang, "Сөздік", "Фразаны бассаңыз — тыңдайсыз. Қазақша немесе таңдаған тіліңізде іздеңіз. Камера түймесімен әр жолға өз фотоңызды қосуға болады.") + `
    <input id="pq" type="search" placeholder="Іздеу… (мысалы: рақмет)" value="${esc(q)}"
      class="w-full px-4 py-3 rounded-2xl border-2 border-duoGray dark:border-darkBorder bg-white dark:bg-darkCard font-bold text-sm focus:outline-none focus:border-duoBlue mb-6" />
    <div class="mb-6">
      <h3 class="font-black text-xs text-duoRed mb-2.5 uppercase tracking-wide">Менің қайталау тізімім</h3>
      ${rv.length ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${rv.map(row).join("")}</div>`
        : `<div class="text-center py-6 border-2 border-dashed border-duoGray dark:border-darkBorder rounded-2xl text-xs font-semibold text-duoTextLight dark:text-slate-400">Қателескен фразаларыңыз бен Барыс ұсынған фразалар осында шығады.</div>`}
    </div>`;
  if (mb.length && !q) h += `
    <div class="mb-6 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border-2 border-duoRed/40">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div><h3 class="font-black text-duoRed">Сабақтағы қателер (${mb.length})</h3><p class="text-xs font-semibold text-duoTextLight dark:text-slate-300">Қайта орындап, +15 XP бонус алыңыз!</p></div>
        <button onclick="startMistakesReviewLesson()" class="btn-3d btn-red px-5 py-2.5 rounded-xl font-extrabold text-xs shrink-0">Қателерді қайталау</button>
      </div>
      <div class="space-y-2">${mb.slice(0, 5).map(x => `<div class="p-3 rounded-xl bg-white dark:bg-darkCard border border-duoGray dark:border-darkBorder text-xs"><div class="font-extrabold">${esc(x.prompt)}</div><div class="font-black text-duoGreen mt-0.5">✓ ${esc(Array.isArray(x.answer) ? x.answer.join(" ") : x.answer)}</div></div>`).join("")}</div>
    </div>`;
  h += grp("Негізгі фразалар", BASIC.filter(ok));
  h += grp("Сабақтан үйренген сөздер", lessonVocab().filter(ok), "text-duoGreen");
  [...ZS, FREE].forEach(s => { h += grp(s.t, s.hint.filter(ok), "text-duoTeal"); });
  Object.keys(ZW).forEach(c => { h += grp(CAT[c], WORDS.filter(w => w.c === c && ok(w)), "text-duoPurple"); });
  const root = $("v-sozdik");
  root.innerHTML = h;
  const inp = $("pq");
  inp.oninput = () => { const pos = inp.selectionStart; renderPhr(); const n = $("pq"); n.focus(); n.setSelectionRange(pos, pos); };
  bindDictCommon(root);
}

// ---------- Әліпби: 42 әріп + әр әріппен басталатын барлық сөз бір жерде ----------
function renderAlpha() {
  const lang = appState.uiLang || "ru";
  const all = dictAll();
  const lc = s => s.toLocaleLowerCase("kk");
  const cur = ALPHA.find(a => a[0] === alphaSel) || ALPHA[0];
  const [L, exKz, exRu] = cur;
  const known = all.find(x => x.o.kz === exKz);
  const ex = known ? known.o : X(exKz, exRu);
  const starts = all.filter(x => lc(x.o.kz).startsWith(lc(L)));
  const contains = starts.length ? [] : all.filter(x => lc(x.o.kz).includes(lc(L))).slice(0, 12);
  const list = starts.length ? starts : contains;
  const special = ALPHA_SPECIAL.includes(L);
  const btn = ([l]) => {
    const on = l === L, sp = ALPHA_SPECIAL.includes(l);
    return `<button type="button" data-letter="${l}" class="alpha-btn btn-3d ${on ? "btn-blue" : "btn-white"} rounded-xl py-2 font-black ${sp && !on ? "text-duoPurple" : ""}" aria-pressed="${on}"><span class="text-lg sm:text-xl">${l}</span><span class="text-xs opacity-70">${lc(l)}</span></button>`;
  };
  const h = dictHead(lang, "Әліпби", "Қазақ әліпбиі: 42 әріп. Әріпті басыңыз — мысал сөз бен сөздіктің барлық бөліміндегі осы әріптен басталатын жазбалар шығады.") + `
    <div class="alpha-grid mb-2">${ALPHA.map(btn).join("")}</div>
    <p class="text-xs font-extrabold text-duoPurple mb-5">Қазақ тіліне тән 9 әріп: ${[...ALPHA_SPECIAL].join(" ")}</p>
    <div class="rounded-3xl border-2 border-duoGray dark:border-darkBorder bg-white dark:bg-darkCard p-4 mb-6">
      <div class="flex items-center gap-4 mb-4">
        <div class="alpha-big ${special ? "text-duoPurple" : "text-duoBlue"}">${L}${lc(L)}</div>
        <div class="flex-1 min-w-0">
          <div class="font-black text-lg">${special ? "Қазақ тіліне тән әріп" : "Әріп"} «${L}»</div>
          <div class="text-xs font-semibold text-duoTextLight dark:text-slate-400">Мысал сөз төменде. Басып тыңдаңыз.</div>
        </div>
        <button type="button" id="alphaSay" class="btn-3d btn-blue p-3 rounded-xl shrink-0" aria-label="Әріпті тыңдау"><i class=ico-speaker></i></button>
      </div>
      ${dRow(ex, lang, "Мысал сөз")}
    </div>
    <h3 class="font-black text-xs text-duoGreen mb-2.5 uppercase tracking-wide">${starts.length ? `Сөздікте «${L}» әрпінен басталатындар (${starts.length})` : `«${L}» әрпі сөз басында сирек тұрады. Осы әріп кездесетін жазбалар (${contains.length})`}</h3>
    ${list.length ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${list.map(x => dRow(x.o, lang, x.sec)).join("")}</div>`
      : `<div class="text-center py-6 border-2 border-dashed border-duoGray dark:border-darkBorder rounded-2xl text-xs font-semibold text-duoTextLight dark:text-slate-400">Сөздікте бұл әріппен жазбалар әзірше жоқ.</div>`}`;
  const root = $("v-sozdik");
  root.innerHTML = h;
  bindDictCommon(root);
  root.querySelectorAll("[data-letter]").forEach(b => b.onclick = () => { playSound("click"); alphaSel = b.dataset.letter; renderPhr(); sayToggle(lc(alphaSel) + ", " + (ALPHA.find(a => a[0] === alphaSel) || [])[1]); });
  $("alphaSay").onclick = () => sayToggle(lc(L) + ", " + exKz);
}

/* ---------------- БАРЫС ИИ: ТҰРМЫСТЫҚ ДИАЛОГ ---------------- */
function applyModeLine() {
  const el = $("modeL"); if (!el) return;
  el.textContent = hasAI()
    ? "ИИ қосулы: жауаптарың тексеріліп, қателер сенің тіліңде түсіндіріледі."
    : "Демо режим: ИИ қосылмаған, Барыс сценарий бойынша жауап береді. Claude API кілтін жобадағы .env файлына жазып, сервер арқылы іске қосыңыз.";
}
function renderStrip() {
  const all = [FREE, ...ZS];
  $("sc-strip").innerHTML = all.map(s => {
    const act = C && C.s.id === s.id, sc = appState.done[s.id];
    return `<button class="chip ${act ? "on" : ""}" data-sc="${s.id}">${s.id === "free" ? '<span class="barys-face w-5 h-5 rounded-full"></span>' : `<svg viewBox="0 0 24 24">${s.ic}</svg>`}<span>${esc(s.t)}</span>${sc != null ? "<b>✓</b>" : ""}</button>`;
  }).join("");
  $("sc-strip").querySelectorAll("[data-sc]").forEach(b => b.onclick = () => openSc(b.dataset.sc));
  const act = $("sc-strip").querySelector(".on");
  if (act) { const st = $("sc-strip"); st.scrollLeft = Math.max(0, act.offsetLeft - st.offsetLeft - 8); }
}
function openSc(id) {
  playSound("click");
  if (C && C.busy) return;
  if (id === "free") { startChat("free"); return; }
  const s = byId(id), sc = appState.done[id];
  zmodal(`
    <div class="w-20 h-20 rounded-full bg-duoTeal text-white flex items-center justify-center mx-auto mb-4 shadow-[0_5px_0_#1E94D6]"><svg viewBox="0 0 24 24" class="w-10 h-10">${s.ic}</svg></div>
    <span class="text-xs font-extrabold text-duoTeal">ЖАҒДАЯТ • ${s.steps.length} ҚАДАМ • ${esc(s.who)}</span>
    <h3 class="text-2xl font-black mt-1 mb-2">${esc(s.t)}</h3>
    <p class="text-sm font-semibold text-duoText dark:text-slate-200 mb-2">${esc(s.goal)}</p>
    
    ${sc != null ? `<p class="text-xs font-black text-duoGreen mb-2">Ең жақсы нәтиже: ${sc} ұпай</p>` : ""}
    <div class="flex flex-col gap-3 mt-4">
      <button id="mChat" class="btn-3d btn-green w-full py-3.5 rounded-2xl font-extrabold text-sm">Сұхбатты бастау</button>
      <button id="mPrep" class="btn-3d btn-blue w-full py-3 rounded-2xl font-extrabold text-xs">Алдымен жаттығу (5 тапсырма)</button>
      <button id="mClose" class="btn-3d btn-white w-full py-3 rounded-2xl font-extrabold text-xs text-duoTextLight">Жабу</button>
    </div>`);
  $("mChat").onclick = () => { playSound("click"); closeZ(); startChat(id); };
  $("mPrep").onclick = () => { playSound("click"); startLesson(id); };
  $("mClose").onclick = () => { playSound("click"); closeZ(); };
}
function renderMis() {
  const s = C.s, n = s.steps.length;
  $("mis").innerHTML = `<div class="mis-bar">
      <button id="misT" class="flex items-center gap-2.5 flex-1 min-w-0 text-left" title="Мақсатты көрсету">
        <span class="mis-ic">${s.id === "free" ? '<span class="barys-face w-full h-full"></span>' : `<svg viewBox="0 0 24 24">${s.ic}</svg>`}</span>
        <span class="min-w-0 flex-1">
          <span class="flex items-center gap-1.5 flex-wrap"><b class="text-sm font-black">${esc(s.t)}</b><span class="text-[11px] font-bold text-duoTextLight dark:text-slate-400">· ${esc(s.who)}</span>${C.dialect ? `<span class="dl">${esc(C.dialect)} диалектісі</span>` : ""}${hasAI() ? "" : '<span class="dm">демо</span>'}</span>
          <span class="block text-[11px] font-semibold text-duoTextLight dark:text-slate-400 ${C.open ? "" : "truncate"}">${esc(s.goal)}</span>
        </span>
        ${n ? `<span class="mis-dots" title="${C.done.size}/${n} қадам">${s.steps.map((_, i) => `<i class="${C.done.has(i) ? "d" : ""}"></i>`).join("")}</span>` : ""}
      </button>
      <button id="newChat" class="mis-x" title="Жаңа чат" aria-label="Жаңа чат"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M20 11a8 8 0 1 1-2.3-5.7M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      ${s.id !== "free" ? `<button id="toFree" class="mis-x" title="Еркін әңгімеге өту">✕</button>` : ""}
    </div>
    ${C.open ? `<div class="mis-more">${n ? `<ul class="steps">${s.steps.map((x, i) => `<li class="${C.done.has(i) ? "d" : ""}">${esc(x)}</li>`).join("")}</ul>` : ""}</div>` : ""}`;
  $("misT").onclick = () => { playSound("click"); C.open = !C.open; renderMis(); };
  if ($("toFree")) $("toFree").onclick = () => { playSound("click"); if (!C.busy) startChat("free"); };
  $("newChat").onclick = () => { playSound("click"); newChat(); };
  renderHints();
}
function renderHints() {
  $("hints").innerHTML = C.s.hint.map(h => `<button class="hrow" data-use="${esc(h.kz)}"><span><b>${esc(h.kz)}</b><i>${esc(m(h))}</i></span><span class="hspk" data-say="${esc(h.kz)}" title="Тыңдау"><svg><use href="#spk"/></svg></span></button>`).join("");
  $("hints").classList.toggle("hide", !C.hints);
  $("htog2").classList.toggle("on", !!C.hints);
  $("hints").querySelectorAll("[data-say]").forEach(b => b.onclick = e => { e.stopPropagation(); sayToggle(b.dataset.say); });
  $("hints").querySelectorAll("[data-use]").forEach(b => b.onclick = () => { playSound("click"); $("inp").value = b.dataset.use; $("inp").focus(); C.hints = false; renderHints(); });
}
function renderTurns() {
  const free = C.s.id === "free";
  $("turns").textContent = C.turns ? (free ? `Реплика ${C.turns}` : `Реплика ${C.turns} / ${MAXT}`) : "";
  const f = $("fin");
  f.className = C.turns === 0 || (free && C.turns < 3) ? "hide" : "fin-link" + (C.taskDone ? " done" : "");
  f.textContent = C.taskDone ? "Тапсырма орындалды — пікір алу ✓" : "Аяқтау →";
}
function rerenderChat() { if (!C) return; renderMis(); renderTurns(); applyModeLine(); }
const down = () => requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));
// Еркін әңгіме тарихы сақталады (appState.freeChat), жаңа чат басқанша жоғалмайды
function saveFree() {
  if (!C || C.s.id !== "free") return;
  appState.freeChat = C.log.length > 1 ? { log: C.log.slice(-80), dialect: C.dialect || "", turns: C.turns } : null;
  saveState();
}
function startChat(id, opt = {}) {
  stopDict();
  const keepD = C && C.dialect ? C.dialect : "";
  C = { s: byId(id), hist: [], log: [], done: new Set(), turns: 0, taskDone: false, busy: false, hints: false, open: false, dialect: keepD };
  $("log").innerHTML = ""; $("res").classList.add("hide"); $("res").innerHTML = "";
  $("chatUi").classList.remove("hide"); $("chatBox").classList.remove("hide"); $("mis").classList.remove("hide");
  const sv = id === "free" && !opt.fresh && appState.freeChat && Array.isArray(appState.freeChat.log) && appState.freeChat.log.length > 1 ? appState.freeChat : null;
  if (sv) {
    C.dialect = sv.dialect || ""; C.turns = sv.turns || 0;
    sv.log.forEach(e => {
      if (e.r === "ai") { C.hist.push({ r: "ai", t: e.t }); addAI(e.t, e.tr, e.face, { restore: true, lazyTr: !!e.lz, noSpeak: !!e.ns }); }
      else { C.hist.push({ r: "me", t: e.t }); const fb = addMe(e.t, { restore: true }); if (e.res) fillFb(fb, e.res, true); else fb.remove(); }
    });
    C.log = sv.log.slice();
    renderStrip(); renderMis(); renderTurns(); applyModeLine();
    requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight }));
    return;
  }
  renderStrip(); renderMis(); renderTurns(); applyModeLine();
  C.hist.push({ r: "ai", t: C.s.open.kz }); addAI(C.s.open.kz, m(C.s.open));
  saveFree();
}
// «Жаңа чат»: еркін әңгіме тарихын тазалап, басынан бастайды
function newChat() {
  if (!C || C.busy) return;
  const id = C.s.id;
  if (id === "free") { appState.freeChat = null; saveState(); }
  startChat(id, { fresh: true });
}
function showTyping() {
  hideTyping();
  const el = document.createElement("div"); el.className = "m ai typing"; el.id = "typing";
  el.innerHTML = `${M("think", "av")}<div class="col"><div class="bub"><div class="dots"><span></span><span></span><span></span></div></div></div>`;
  $("log").append(el); down();
}
function hideTyping() { const t = document.getElementById("typing"); if (t) t.remove(); }
// Жауап мәтінін әдемі көрсету: абзацтар, тізімдер, **қалың** сөздер
function fmtMsg(t) {
  const inl = x => esc(x).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");
  let out = "", list = false, gap = false;
  for (const ln of String(t).replace(/\r/g, "").split("\n")) {
    const mm = ln.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (mm) { if (!list) { out += "<ul>"; list = true; } out += `<li>${inl(mm[1])}</li>`; gap = false; continue; }
    if (list) { out += "</ul>"; list = false; }
    if (!ln.trim()) { if (!gap) out += '<div class="gap"></div>'; gap = true; continue; }
    out += `<p>${inl(ln)}</p>`; gap = false;
  }
  return out + (list ? "</ul>" : "");
}
function addAI(text, tr, face, opt = {}) {
  hideTyping();
  const lg = uiL(), lazy = !!opt.lazyTr && !tr, canTr = (tr || lazy) && lg !== "kk";
  const rich = text.length > 110 || text.includes("\n");
  const el = document.createElement("div"); el.className = "m ai";
  el.innerHTML = `${M(face || "idle", "av")}<div class="col"><div class="bub${rich ? " rich" : ""}"><span class="tx"></span>${opt.noSpeak ? "" : '<button class="bspk" aria-label="Тыңдау"><svg><use href="#spk"/></svg></button>'}${canTr ? `<button class="btr" title="Аудармасы">${TRL[lg] || "RU"}</button>` : ""}</div><div class="tr hide"></div></div>`;
  const tx = el.querySelector(".tx"); tx.innerHTML = fmtMsg(text);
  const trEl = el.querySelector(".tr"); trEl.textContent = tr || "";
  const sp = el.querySelector(".bspk");
  tx.onclick = () => sayToggle(text.slice(0, 600)); if (sp) sp.onclick = tx.onclick;
  $("log").append(el);
  const entry = opt.restore ? null : { r: "ai", t: text, tr: tr || "", face: face || "idle", lz: lazy, ns: !!opt.noSpeak };
  if (canTr) el.querySelector(".btr").onclick = async () => {
    trEl.classList.toggle("hide");
    if (!trEl.textContent && lazy && !trEl.classList.contains("hide") && hasAI()) {
      trEl.textContent = "…";
      try { const t = await zText(translatePrompt(text)); trEl.innerHTML = fmtMsg(t); trEl.dataset.done = "1"; const en = (C && C.log || []).find(x => x.r === "ai" && x.t === text); if (en) { en.tr = t; saveFree(); } }
      catch (e) { trEl.textContent = ""; showToast("Аударма жасалмады, қайталап көріңіз"); }
    }
  };
  if (tr && opt.restore) trEl.innerHTML = fmtMsg(tr);
  if (!opt.restore) { C.log.push(entry); saveFree(); down(); if (appState.auto && !opt.noSpeak) speak(text.slice(0, 280)); }
}
function addMe(text, opt = {}) {
  const el = document.createElement("div"); el.className = "m me";
  el.innerHTML = `<div class="col"><div class="bub"></div></div>`; el.querySelector(".bub").textContent = text;
  $("log").append(el);
  const fb = document.createElement("div"); fb.className = "fb";
  if (!opt.restore) {
    fb.innerHTML = `<div class="thinking">${M("think", "thk")}<div class="dots"><span></span><span></span><span></span></div></div>`;
    C.log.push({ r: "me", t: text }); fb._li = C.log.length - 1;
  }
  $("log").append(fb);
  if (!opt.restore) { down(); mood("#nav-mob-ai,#nav-desk-ai", "think"); }
  return fb;
}
function fillFb(fb, r, restore) {
  const errs = Array.isArray(r.errors) ? r.errors : [];
  let h = "";
  if (errs.length) {
    fb.className = "fb warn";
    h = errs.map(e => `<div class="err"><s>${esc(e.wrong)}</s> → <b>${esc(e.right)}</b><div>${esc(e.why)}</div></div>`).join("");
    if (r.corrected) h += `<div class="cor">Түзетілген нұсқа: <b>${esc(r.corrected)}</b></div>`;
    if (r.better) h += `<div class="bet">Табиғи нұсқа: <b>${esc(r.better)}</b>${r.better_tr ? ` <span class="tr">— ${esc(r.better_tr)}</span>` : ""}</div>`;
  } else {
    fb.className = "fb mini";
    h = r.offline
      ? (r.better ? `<span class="tr">Былай да айтуға болады: <b>${esc(r.better)}</b></span>` : "")
      : `<span class="okp">✓ Қатесіз</span>`;
  }
  if (r.dialect_note) h += `<div class="dn">${esc(r.dialect ? r.dialect + " диалектісі" : "Диалект")} · әдеби тілде: ${esc(r.dialect_note)}</div>`;
  if (r.note) h += `<div class="tr mt-1">${esc(r.note)}</div>`;
  fb.innerHTML = h;
  if (!h) fb.remove();
  if (!restore) {
    if (fb._li != null && C && C.log[fb._li]) C.log[fb._li].res = { errors: errs.slice(0, 3), corrected: r.corrected || "", better: r.better || "", better_tr: r.better_tr || "", dialect: r.dialect || "", dialect_note: r.dialect_note || "", note: r.note || "", offline: !!r.offline };
    if (!errs.length && !r.offline) { appState.perfect++; saveState(); }
    saveFree();
  }
}
function turnPrompt(msg) {
  const s = C.s, free = !s.steps.length, ln = userLangAI();
  return `You are the role-play partner in a Kazakh everyday-dialogue trainer (app "TilDos"). The learner's own language is ${ln}; level: ${userLevelAI()}${appState.name ? `; name: ${appState.name}` : ""}.
Scenario: ${s.tEn}. Your role: ${s.role}.
Learner's task: ${s.goalEn}
${free ? "This is free conversation: there are no sub-goals; steps_done is [] and task_done is false." : `Sub-goals, 0-indexed: ${s.stepsEn.map((x, i) => i + ": " + x).join("; ")}.\nSub-goals already achieved: [${[...C.done].join(",")}].`}
${C.dialect ? `So far the learner has been speaking the ${C.dialect} regional dialect of Kazakh.` : ""}
Conversation so far:
${C.hist.slice(-20).map(h => (h.r === "ai" ? "YOU: " : "LEARNER: ") + h.t).join("\n")}
Learner's latest message: """${msg}"""

Do all of this:
1. DIALECT AND REGISTER MIRRORING. Look at the learner's messages: do they use a regional Kazakh dialect (Батыс / Western, Оңтүстік / Southern, Солтүстік / Northern, Шығыс / Eastern) — regional words, particles, shortened or regional verb forms, regional forms of address — or a casual/slang register? If yes, answer in THAT SAME dialect and register, the way a real native speaker from that region would talk to them, so it feels natural. If they write standard literary Kazakh, answer in standard Kazakh. Only use regional features you are confident are real; keep the reply easy to understand.
2. Stay in character and answer in simple, natural Kazakh (Cyrillic), 1-2 short sentences matched to the learner's level.${free ? " This is a real open-ended chat: react to what the learner actually said, remember earlier messages, follow any topic they bring up (study, family, food, travel, plans, feelings, culture), answer their questions, and usually end with one friendly follow-up question. If the learner writes in their own language or asks how to say something in Kazakh, answer helpfully in Kazakh and put a short explanation in the \"note\" field." : " Move the talk toward the task but never do the task for the learner. Invent realistic details (times, prices in tenge, bus numbers) and keep them consistent."} If the learner wrote in another language, still answer in Kazakh and gently encourage Kazakh.
3. Check the latest message for real Kazakh mistakes: grammar (case and possessive endings, verb forms, vowel harmony), word choice, Russian words where a common Kazakh word exists, missing Kazakh letters (ә ғ қ ң ө ұ ү һ і), politeness (сіз vs сен for the role). Regional dialect words and forms are NOT mistakes — never list them in errors. Ignore punctuation and capitals. At most 3 errors, most important first. Explain each in ${ln}, one short sentence. No real errors: empty list.
4. dialect: the learner's dialect name in Kazakh ("Батыс", "Оңтүстік", "Солтүстік", "Шығыс") if their latest message shows one, otherwise "". dialect_note: only if dialect is not empty — the standard literary (әдеби) Kazakh equivalents of the dialect words they used, short, e.g. "ұка → іні", otherwise "".
5. Suggest one natural Kazakh phrase the learner could use now (in the same dialect they use), with a ${ln} translation.
6. ${free ? "steps_done: []" : "List ALL sub-goal indexes achieved so far, including earlier ones."}
7. task_done is true only when every sub-goal is achieved.
8. reply_tr is your reply translated into ${ln}.
9. corrected: the learner's whole latest message rewritten without mistakes ("" if it had none).
10. note: a short helpful remark in ${ln} (only if the learner asked about the language, or wrote in ${ln}); otherwise "".
${ln === "Kazakh" ? "The learner's own language is Kazakh: write the explanations (why) in simple Kazakh and leave reply_tr and better_tr as empty strings." : ""}

Reply with JSON only, no markdown:
{"reply":"...","reply_tr":"...","errors":[{"wrong":"...","right":"...","why":"..."}],"corrected":"","dialect":"","dialect_note":"","better":"...","better_tr":"...","note":"","steps_done":[],"task_done":false}`;
}
// Еркін чат екі сұраныспен жүреді (қатар): 1) жауап — қарапайым мәтін, 2) грамматика тексеру — шағын JSON.
// Осылай ұзын жауап JSON-ды бұзбайды, ал грамматика түзету әрдайым жұмыс істейді.
function freeAnswerPrompt(msg) {
  const ln = userLangAI();
  return `You are Barys — a warm, cheerful snow-leopard cub AND a capable, knowledgeable AI assistant inside a Kazakh-learning app ("TilDos"). The learner's own language is ${ln}; level: ${userLevelAI()}${appState.name ? `; name: ${appState.name}` : ""}.

The learner can ask you ANYTHING: Kazakh grammar and vocabulary, translations, homework, facts, science, history, advice, writing help, coding, planning, or just chat. Answer every request fully, accurately and helpfully, like a top assistant — no artificial length limit (short for simple questions, complete and well structured for complex ones). If a web search tool is available, use it for current information (weather, news, prices, dates). If you cannot verify live data, say so in one short sentence and still help as much as you can. Follow normal safety rules; never refuse a topic just because it is not about Kazakh.

LANGUAGE OF THE ANSWER:
- If the learner wrote in Kazakh, answer in clear Kazakh suited to their level (add short ${ln} glosses in parentheses for hard words).
- If the learner wrote in another language, or asks for an explanation or translation, answer in that language and add Kazakh examples with translations when relevant.
- If the learner names the answer language, use it.

STYLE: friendly and lively, at most one emoji. Short paragraphs separated by blank lines; "- " bullets for lists; **bold** for key words; no headings, no tables, no code fences unless asked for code. If the learner's message is in Kazakh and has mistakes, still answer the question first; the grammar corrections are shown separately by the app, so do not list them unless the learner asked you to check or explain a text.

Conversation so far:
${C.hist.slice(-24).map(h => (h.r === "ai" ? "YOU: " : "LEARNER: ") + h.t).join("\n")}
Learner's latest message: """${msg}"""

Write only your answer.`;
}
function freeCheckPrompt(msg) {
  const ln = userLangAI();
  return `You are a precise Kazakh grammar checker for a learner whose own language is ${ln} (level: ${userLevelAI()}). Check ONLY this message written by the learner: """${msg}"""

Look for real Kazakh mistakes: case and possessive endings, plural, verb forms and tenses, vowel harmony (сингармонизм), consonant assimilation (ға/қа, да/та, дан/тан), word order, word choice, Russian words where a common Kazakh word exists, missing Kazakh letters (ә ғ қ ң ө ұ ү һ і), politeness (сіз/сен). Regional dialect words are NOT mistakes. If the message is not Kazakh, or has no mistakes, return an empty errors list and corrected "".
For each mistake: wrong form, right form, and a short "why" in ${ln}${ln === "Kazakh" ? " (simple Kazakh)" : ""}. corrected = the whole message rewritten correctly. dialect = regional dialect name in Kazakh ("Батыс", "Оңтүстік", "Солтүстік", "Шығыс") if shown, else ""; dialect_note = literary equivalents. better = one more natural way to say it in Kazakh ("" if not needed); better_tr = its ${ln} translation ("" if the learner's language is Kazakh).

Reply with JSON only, no code fences:
{"errors":[{"wrong":"...","right":"...","why":"..."}],"corrected":"","dialect":"","dialect_note":"","better":"","better_tr":""}`;
}
// Бір айналым: жауап + тексеру қатар жүреді
async function freeTurn(msg) {
  const [a, c] = await Promise.allSettled([zText(freeAnswerPrompt(msg), true), zai(freeCheckPrompt(msg))]);
  if (a.status === "rejected") throw a.reason;
  if (!a.value) throw { code: "parse" };
  const ck = c.status === "fulfilled" && c.value && typeof c.value === "object" ? c.value : {};
  const reply = a.value, kzc = (reply.match(/[әіңғүұқөһӘІҢҒҮҰҚӨҺ]/g) || []).length, isKk = kzc >= Math.max(2, reply.length / 60);
  return { reply, reply_tr: "", lang: isKk ? "kk" : "other", lazyTr: isKk && uiL() !== "kk", errors: Array.isArray(ck.errors) ? ck.errors : [], corrected: ck.corrected || "",
    dialect: ck.dialect || "", dialect_note: ck.dialect_note || "", better: ck.better || "", better_tr: ck.better_tr || "", note: "" };
}
// Аударманы тек түймені басқанда сұраймыз (жауап жылдам шығады)
const translatePrompt = t => `Translate this Kazakh text into ${userLangAI()}. Keep the line breaks and bullet marks. Output only the translation.\n\n${t}`;
function finalPrompt() {
  const s = C.s, free = !s.steps.length, ln = userLangAI();
  return `You are Barys, a kind Kazakh teacher. A learner whose own language is ${ln} (level: ${userLevelAI()}) just did a role-play in Kazakh.
Scenario: ${s.tEn}, partner role: ${s.role}. Task: ${s.goalEn}. ${free ? "Free conversation: completed = the learner kept a meaningful conversation in Kazakh." : `Sub-goals: ${s.stepsEn.map((x, i) => i + ": " + x).join("; ")}. Achieved: [${[...C.done].join(",")}].`}
${C.dialect ? `The learner speaks the ${C.dialect} regional dialect. Regional dialect words are not mistakes — do not lower the score for them; you may kindly mention their literary equivalents.` : ""}
Dialogue:
${C.hist.slice(-40).map(h => (h.r === "ai" ? "PARTNER: " : "LEARNER: ") + h.t).join("\n")}

Write all feedback in ${ln}. completed: was the practical task achieved. score 0-100 for task success and language accuracy together. summary: 2 sentences. strengths: up to 3 short points. review: 3-5 Kazakh phrases to practise (correct versions of the learner's mistakes or phrases they lacked), each with a ${ln} translation in "tr". tip: one concrete next step.
JSON only, no markdown:
{"completed":true,"score":80,"summary":"...","strengths":["..."],"review":[{"kz":"...","tr":"..."}],"tip":"..."}`;
}
function parseJ(x, loose) {
  const s = String(x || ""), i = s.indexOf("{"), j = s.lastIndexOf("}");
  try { if (i < 0 || j < i) throw 0; return JSON.parse(s.slice(i, j + 1)); }
  catch (e) {
    // Модель JSON орнына қарапайым мәтін жіберсе — жауап ретінде көрсетеміз (еркін чатта)
    if (loose && s.trim()) {
      // Қысқарып қалған JSON-нан "reply" мәтінін алып, таза мәтін ретінде береміз
      const m = s.match(/"reply"\s*:\s*"((?:[^"\\]|\\.)*)/);
      let txt = s.replace(/^\s*```\w*|```\s*$/g, "").trim();
      if (m) { try { txt = JSON.parse('"' + m[1].replace(/\\$/, "") + '"'); } catch (e2) { txt = m[1].replace(/\\n/g, "\n").replace(/\\"/g, '"'); } }
      return { reply: txt, reply_tr: "", errors: [], lang: "other", steps_done: [], task_done: false };
    }
    throw { code: "parse" };
  }
}
async function zText(prompt, search) {
  if (zserver) {
    const r = await fetch("api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt, plain: true, search: !!search }) });
    if (!r.ok) { let d = ""; try { d = (await r.json()).detail || ""; } catch (e) {} throw { code: r.status === 429 ? "rate_limited" : "server", detail: d }; }
    const j = await r.json(); return String(j.text || "").trim();
  }
  if (zsample) { const r = await zsample(prompt, { cache: false }); return String(r.text || "").trim(); }
  throw { code: "no_ai" };
}
async function zai(prompt, loose) {
  if (zserver) {
    const r = await fetch("api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt }) });
    if (!r.ok) { let d = ""; try { d = (await r.json()).detail || ""; } catch (e) {} throw { code: r.status === 429 ? "rate_limited" : "server", detail: d }; }
    const j = await r.json(); return parseJ(j.text, loose);
  }
  if (zsample) {
    const o = { cache: false };
    if (typeof zsample.json === "function") { try { const v = await zsample.json(prompt, o); if (v && typeof v === "object") return v; } catch (e) { if (e && e.code && e.code !== "parse") throw e; } }
    const r = await zsample(prompt, o); return parseJ(r.text, loose);
  }
  throw { code: "no_ai" };
}
// ИИ жоқ кезде: сценарий жауабы + HTML-дегі қарапайым тексеру эвристикасы
const RU_KZ = { "здравствуйте": "сәлеметсіз бе", "привет": "сәлем", "сколько": "қанша", "спасибо": "рақмет", "пожалуйста": "-шы/-ші (өтінемін)", "можно": "бола ма", "где": "қайда", "как": "қалай", "да": "иә", "нет": "жоқ", "хорошо": "жақсы", "извините": "кешіріңіз" };
const MISS_KZ = { "салеметсиз": "сәлеметсіз", "салем": "сәлем", "канша": "қанша", "калай": "қалай", "калайсыз": "қалайсыз", "кешириниз": "кешіріңіз", "кайда": "қайда", "жаксы": "жақсы", "тусиндим": "түсіндім", "кош": "қош" };
// Демо режимде диалектті қарапайым белгілер бойынша ғана танимыз (толық диалект — Claude кілтімен)
const DIALECT_MARKS = [
  { name: "Оңтүстік", words: { "ұка": "іні", "апке": "апа (әпке)", "әпке": "апа", "келатыр": "келе жатыр", "баратыр": "бара жатыр", "келатырмын": "келе жатырмын", "баратырмын": "бара жатырмын" } },
  { name: "Батыс", words: { "қойсиш": "қойшы", "қойш": "қойшы" } }
];
// Демо режимдегі қарапайым грамматика тексеруі: буын үндестігі (сингармонизм) жалғауларда
const H_BACK = "аоұы", H_FRONT = "әеөүі";
const H_SUF = [["дан", "ден"], ["тан", "тен"], ["лар", "лер"], ["дар", "дер"], ["тар", "тер"], ["ға", "ге"], ["қа", "ке"], ["да", "де"], ["та", "те"], ["ым", "ім"], ["ың", "ің"]];
function harmonyFix(tok) {
  const w = tok.replace(/^[^а-яәғқңөұүһіё]+|[^а-яәғқңөұүһіё]+$/gi, "");
  if (w.length < 4 || w[0] !== w[0].toLowerCase() || /стан$/i.test(w)) return null;
  for (const [b, f] of H_SUF) {
    for (const [suf, alt, wantFront] of [[b, f, false], [f, b, true]]) {
      if (!w.endsWith(suf)) continue;
      const stem = w.slice(0, -suf.length);
      if (stem.length < 2) continue;
      let v = ""; for (const ch of stem) if (H_BACK.includes(ch) || H_FRONT.includes(ch)) v = ch;
      if (!v) continue;
      const stemFront = H_FRONT.includes(v);
      // жалғау сөздің жуан/жіңішкелігіне сай келмесе — қате
      if (stemFront !== wantFront) return { wrong: w, right: stem + alt, why: `Буын үндестігі: «${stem}» сөзі ${stemFront ? "жіңішке" : "жуан"} айтылады, сондықтан жалғау «-${alt}» болады.` };
    }
  }
  return null;
}
// Демо режимдегі еркін әңгіме: тақырыпқа қарай жауап таңдайды, қайталанбайды
const FREE_TOPICS = [
  { kw: ["сәлем", "атым", "танысқа", "есімім"], r: [X("Танысқаныма қуаныштымын! Сен қайда тұрасың?", "Очень приятно познакомиться! Где ты живёшь?"), X("Қош келдің! Қазақша сөйлегенің маған ұнайды. Бүгін не істедің?", "Добро пожаловать! Мне нравится, что ты говоришь по-казахски. Что ты сегодня делал(а)?")] },
  { kw: ["оқимын", "университет", "студент", "сабақ", "мектеп", "пән", "емтихан"], r: [X("Қандай жақсы! Сенің сүйікті пәнің қандай?", "Как здорово! Какой твой любимый предмет?"), X("Оқу қиын ба? Сабақтарың қалай өтіп жатыр?", "Учиться трудно? Как проходят твои занятия?")] },
  { kw: ["кітап", "музыка", "спорт", "футбол", "кино", "ойын", "бос уақыт", "хобби", "жүзу", "сурет"], r: [X("Қызық екен! Мен де осыны ұнатамын. Оны қашаннан бастап істейсің?", "Интересно! Мне это тоже нравится. С каких пор ты этим занимаешься?"), X("Тамаша хобби! Достарыңмен бірге істейсің бе?", "Отличное хобби! Ты занимаешься этим с друзьями?")] },
  { kw: ["тамақ", "палау", "шай", "бәліш", "ет", "нан", "ас ", "тағам", "дәмді", "бешбармақ"], r: [X("Ммм, дәмді естіледі! Сенің сүйікті тағамың қандай?", "Ммм, звучит вкусно! Какое твоё любимое блюдо?"), X("Үйде өзің дайындайсың ба, әлде дәмханаға барасың ба?", "Ты готовишь дома или ходишь в кафе?")] },
  { kw: ["отбасы", "анам", "әкем", "әпкем", "ағам", "бауыр", "әжем", "атам", "қарындас", "сіңлім"], r: [X("Отбасың туралы айтқаның жақсы! Сенің отбасыңда неше адам бар?", "Хорошо, что ты рассказываешь о семье! Сколько человек в твоей семье?"), X("Отбасы — ең басты байлық. Олармен бірге уақыт өткізесің бе?", "Семья — главное богатство. Ты проводишь с ними время?")] },
  { kw: ["ауа райы", "жаңбыр", "қар", "суық", "жылы", "қала", "алматы", "астана", "саяхат", "демалыс"], r: [X("Ауа райы туралы айту — тамаша жаттығу! Бүгін далада қандай?", "Говорить о погоде — отличная практика! Какая сегодня погода на улице?"), X("Қала туралы айтып берші. Онда не ұнайды?", "Расскажи о городе. Что тебе в нём нравится?")] },
  { kw: ["шаршадым", "қуаныштымын", "қиын", "көңіл", "жаман", "ренжіді", "уайым"], r: [X("Түсіндім. Көңіл-күйіңді айтқаның жақсы! Толығырақ айтып берші.", "Понимаю. Хорошо, что ты делишься настроением! Расскажи подробнее."), X("Сенімен сөйлесу маған қуаныш! Бүгін ең жақсы не болды?", "Мне приятно с тобой говорить! Что сегодня было самым хорошим?")] },
  { kw: ["қалай айтады", "қалай болады", "не деген", "как сказать", "how to say", "ne demek"], r: [X("Жақсы сұрақ! Қателессең де қорықпа, жаза бер. Мен түзетіп тұрамын.", "Хороший вопрос! Не бойся ошибаться, пиши. Я буду поправлять."), X("Мысал келтіріп көрейік: қазақша бір сөйлем жазып жіберші.", "Давай на примере: напиши одно предложение по-казахски.")] }
];
const FREE_GENERIC = [X("Қызық екен! Бұл туралы толығырақ айтып берші.", "Интересно! Расскажи об этом подробнее."), X("Түсіндім. Ал сен бұған қалай қарайсың?", "Понятно. А как ты к этому относишься?"), X("Жарайсың! Тағы бір сөйлем құрап көрші.", "Молодец! Попробуй составить ещё одно предложение."), X("Қандай қызық! Мұны қашан білдің?", "Как интересно! Когда ты это узнал(а)?"), X("Рақмет, айтқаның қызық болды. Енді мен сұрайын: ертең не істейсің?", "Спасибо, интересно. Теперь я спрошу: что ты будешь делать завтра?"), X("Тамаша! Қазақша сөйлеуің барған сайын жақсарып келеді.", "Отлично! Твой казахский становится всё лучше.")];
function offlineFree(low) {
  C.used = C.used || new Set();
  for (const t of FREE_TOPICS) {
    if (!t.kw.some(w => low.includes(w))) continue;
    const r = t.r.find(x => !C.used.has(x.kz));
    if (r) { C.used.add(r.kz); return r; }
  }
  const r = FREE_GENERIC[(C.turns - 1) % FREE_GENERIC.length];
  C.used.add(r.kz); return r;
}
function offline(msg) {
  const low = msg.toLowerCase(), s = C.s, ws = norm(msg).split(" ");
  s.kw.forEach((k, i) => { if (k.some(w => low.includes(w))) C.done.add(i); });
  const free = !s.steps.length;
  const k = Math.min(C.turns - 1, s.off.length - 1), h = s.hint[Math.min(C.turns - 1, s.hint.length - 1)];
  const rep = free ? offlineFree(low, ws) : s.off[k];
  let dialect = "", notes = [];
  DIALECT_MARKS.forEach(d => ws.forEach(w => { if (d.words[w]) { dialect = d.name; notes.push(w + " → " + d.words[w]); } }));
  const errors = [];
  ws.forEach(w => {
    if (RU_KZ[w]) errors.push({ wrong: w, right: RU_KZ[w], why: "Бұл орыс сөзі — қазақшаға батыл көшіңіз!" });
    else if (MISS_KZ[w]) errors.push({ wrong: w, right: MISS_KZ[w], why: "Қазақ әріптерін (ә, қ, ң, ұ, ү, і) ұмытпаңыз — сонда сөйлеу табиғи шығады." });
  });
  const toks = msg.split(/\s+/); let corrected = "";
  toks.forEach(t => { const f = harmonyFix(t); if (f && !errors.some(e => e.wrong === f.wrong)) errors.push(f); });
  if (errors.length) {
    corrected = toks.map(t => { const e = errors.find(x => t.toLowerCase().includes(x.wrong.toLowerCase())); return e ? t.replace(new RegExp(e.wrong, "i"), e.right) : t; }).join(" ");
    if (corrected === msg) corrected = "";
  }
  const openQ = free && !FREE_TOPICS.some(t => t.kw.some(k => low.includes(k))) && /\?|қалай|неге|қанша|кім |қайда|не үшін|как |почему|что |зачем|what|why|how |who |where|nasıl|neden|nima/i.test(msg);
  return { reply: rep.kz, reply_tr: m(rep), corrected, errors: errors.slice(0, 3), dialect, dialect_note: notes.join(", "),
    note: openQ ? "Демо режимде еркін сұрақтарға толық жауап бере алмаймын. Нағыз ИИ жауаптары үшін Claude API кілтін қосыңыз."
      : dialect ? "Демо режимде Барыс әдеби тілде жауап береді. Диалектіңізбен жауап беруі үшін Claude кілтін қосыңыз." : "",
    better: h.kz, better_tr: m(h), steps_done: [...C.done], task_done: s.steps.length > 0 && C.done.size === s.steps.length, offline: true };
}
async function send() {
  const msg = $("inp").value.trim(); if (!msg || !C || C.busy) return;
  stopDict(); playSound("click");
  C.busy = true; $("send").disabled = true; $("inp").value = ""; $("inp").style.height = ""; dbase = ""; C.turns++;
  if (C.hints) { C.hints = false; renderHints(); }
  const fb = addMe(msg); let r;
  setTimeout(() => { if (C && C.busy) showTyping(); }, 400);
  try { r = hasAI() ? (C.s.id === "free" ? await freeTurn(msg) : await zai(turnPrompt(msg))) : offline(msg); }
  catch (e) {
    if (e && e.code === "not_granted") zsample = null;
    r = offline(msg);
    r.note = e && e.code === "rate_limited" ? "ИИ бос емес, сәл күтіңіз — демо жауап көрсетілді."
      : e && e.code === "parse" ? "Claude жауабын оқи алмадым — демо жауап көрсетілді. Қайта жазып көріңіз."
      : "ИИ жауап бермеді — демо жауап көрсетілді." + (e && e.detail ? " Себебі: " + e.detail : "");
    // Еркін чатта дұрыс емес «демо» жауап орнына шынайы түсініктеме береміз (грамматика тексеруі офлайн қалады)
    if (C.s.id === "free") {
      const why = e && e.code === "rate_limited" ? "Сұраныс тым көп — 10–20 секундтан кейін қайта жазыңыз."
        : e && e.code === "parse" ? "Жауап толық келмеді — сұрақты қайта жіберіп көріңіз."
        : "Қазір ИИ-мен байланыс жоқ" + (e && e.detail ? " (" + String(e.detail).slice(0, 160) + ")" : "") + ". Бір минуттан кейін қайта жазып көріңіз.";
      r.reply = "Кешіріңіз, сұрағыңызға жауап ала алмадым 😔\n" + why; r.reply_tr = ""; r.lang = "kk"; r.lazyTr = false; r.note = "";
    }
    console.warn("[Барыс ИИ]", e);
  }
  C.hist.push({ r: "me", t: msg });
  if (r.dialect) C.dialect = String(r.dialect).slice(0, 20);
  fillFb(fb, r);
  (Array.isArray(r.steps_done) ? r.steps_done : []).forEach(i => { if (Number.isInteger(i) && i >= 0 && i < C.s.steps.length) C.done.add(i); });
  C.taskDone = !!r.task_done || (C.s.steps.length > 0 && C.done.size === C.s.steps.length) || (!C.s.steps.length && C.turns >= 3);
  const errs = Array.isArray(r.errors) && r.errors.length;
  const reply = String(r.reply || "…"); C.hist.push({ r: "ai", t: reply });
  saveFree();
  setTimeout(() => {
    addAI(reply, r.reply_tr, r.offline ? (errs ? "care" : "idle") : (errs ? "care" : "joy"), { noSpeak: r.lang === "other", lazyTr: !!r.lazyTr });
    mood("#nav-mob-ai,#nav-desk-ai", "idle");
    renderMis(); renderTurns(); C.busy = false; $("send").disabled = false;
    if (C.s.id !== "free" && C.turns >= MAXT) setTimeout(finish, 900);
  }, 350);
}
async function finish() {
  if (!C || C.busy || C.turns === 0) return;
  playSound("click");
  C.busy = true; stopDict();
  $("chatUi").classList.add("hide"); $("chatBox").classList.add("hide"); $("hints").classList.add("hide"); $("res").classList.remove("hide");
  $("res").innerHTML = `<div class="border-2 border-duoGray dark:border-darkBorder rounded-3xl p-8 bg-white dark:bg-darkCard text-center">${M("think", "prepm")}<p class="font-extrabold">Барыс пікір дайындап жатыр</p><div class="dots mt-2"><span></span><span></span><span></span></div></div>`;
  let f;
  try { if (!hasAI()) throw 0; f = await zai(finalPrompt()); }
  catch (e) {
    const n = C.s.steps.length, done = n ? C.done.size === n : C.turns >= 3;
    f = { completed: done, score: n ? Math.round(C.done.size / n * 100) : Math.min(100, C.turns * 20),
      summary: done ? "Керемет! Сіз нақты тұрмыстық жағдайда қазақша сұхбат жүргізіп, өз ойыңызды сенімді жеткіздіңіз." : "Сіз диалогты соңына дейін жеткіздіңіз — бұл ең бастысы! Төмендегі фразаларды қайталап шығыңыз.",
      strengths: [...C.done].map(i => C.s.steps[i]), review: C.s.hint.map(h => ({ kz: h.kz, tr: m(h) })), tip: "" };
  }
  const sc = Math.max(0, Math.min(100, Number(f.score) || 0));
  let xp = 10 + Math.round(sc / 5) + (f.completed ? 10 : 0);
  if (appState.doubleXpUses > 0) { xp *= 2; appState.doubleXpUses--; }
  const coins = f.completed ? 25 : 10;
  if (C.s.id === "free") { appState.free++; appState.freeChat = null; }
  else { appState.done[C.s.id] = Math.max(appState.done[C.s.id] || 0, sc); if (!appState.completedDialogues.includes(C.s.id)) appState.completedDialogues.push(C.s.id); }
  const rv = (Array.isArray(f.review) ? f.review : []).filter(x => x && x.kz);
  appState.xp += xp; appState.coins += coins;
  appState.dailyQuests.xpEarnedToday += xp; appState.dailyQuests.dialoguesToday += 1;
  saveState();
  playSound("complete");
  $("res").innerHTML = `<div class="border-2 border-duoGray dark:border-darkBorder rounded-3xl p-6 sm:p-8 bg-white dark:bg-darkCard shadow-lg">
    <div class="text-center mb-6">
      ${M(sc >= 90 ? "tanqalu" : f.completed ? "quanysh" : "mungaiu", "rhm")}
      <div class="inline-block px-4 py-1.5 rounded-full bg-sky-100 ${f.completed ? "text-duoGreenDark" : "text-sky-800"} font-black text-xs mt-3 mb-2">${f.completed ? "Тапсырма шешілді!" : "Тапсырма жартылай шешілді"}</div>
      <h2 class="text-2xl sm:text-3xl font-black">${f.completed ? "Мақсат толық орындалды!" : "Жақсы талпыныс! Тәжірибе жалғасуда"}</h2>
      <div class="ring2" style="--p:${sc}"><span>${sc}</span></div>
    </div>
    <div class="grid grid-cols-2 gap-4 mb-6">
      <div class="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border-2 border-duoBlue text-center"><div class="text-xs font-extrabold text-duoBlue">Жиналған тәжірибе</div><div class="text-2xl font-black text-duoBlue mt-1">+${xp} XP</div></div>
      <div class="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border-2 border-duoYellow text-center"><div class="text-xs font-extrabold text-duoYellowDark dark:text-duoYellow">Сыйақы теңге</div><div class="text-2xl font-black text-duoYellowDark dark:text-duoYellow mt-1">+${coins} <i class=ico-coin></i></div></div>
    </div>
    ${f.summary ? `<div class="mb-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-duoGray dark:border-darkBorder"><h3 class="font-black text-sm mb-1 text-duoBlue">Барыстың пікірі</h3><p class="text-sm font-semibold leading-relaxed">${esc(f.summary)}</p></div>` : ""}
    ${Array.isArray(f.strengths) && f.strengths.length ? `<div class="mb-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-duoGray dark:border-darkBorder"><h3 class="font-black text-sm mb-1 text-duoGreen">Не жақсы шықты</h3><ul class="list-disc pl-5 text-sm font-semibold space-y-0.5">${f.strengths.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
    ${rv.length ? `<div class="mb-4"><h3 class="text-base font-black mb-3">Қайталайтын фразалар:</h3><div class="space-y-2.5">${rv.map((x, i) => {
      const saved = appState.review.includes(x.kz);
      return `<div class="p-3.5 rounded-2xl border-2 border-duoGray dark:border-darkBorder flex items-center justify-between gap-3"><div><div class="font-extrabold text-sm">${esc(x.kz)}</div><div class="text-xs font-semibold text-duoTextLight dark:text-slate-400">${esc(x.tr || "")}</div></div>
        <div class="flex gap-2 shrink-0"><button data-say="${i}" class="btn-3d btn-white px-3 py-2 rounded-xl text-xs"><i class=ico-speaker></i></button><button data-save="${i}" class="btn-3d ${saved ? "btn-green" : "btn-blue"} px-3 py-2 rounded-xl font-extrabold text-[11px]">${saved ? "✓ Сақталды" : "+ Сөздікке"}</button></div></div>`;
    }).join("")}</div></div>` : ""}
    ${f.tip ? `<div class="mb-6 p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/50"><h3 class="font-black text-sm mb-1 text-sky-700 dark:text-sky-400">Келесі қадам</h3><p class="text-sm font-semibold">${esc(f.tip)}</p></div>` : ""}
    <div class="flex flex-col sm:flex-row gap-3">
      <button id="again" class="btn-3d btn-white flex-1 py-3.5 rounded-2xl font-extrabold text-xs">Қайта өту</button>
      <button id="toFreeR" class="btn-3d btn-blue flex-1 py-3.5 rounded-2xl font-extrabold text-xs">Еркін әңгіме</button>
      <button id="toPr" class="btn-3d btn-green flex-1 py-3.5 rounded-2xl font-extrabold text-xs">Практикаға өту</button>
    </div></div>`;
  $("res").querySelectorAll("[data-say]").forEach(b => b.onclick = () => sayToggle(String(rv[+b.dataset.say].kz)));
  $("res").querySelectorAll("[data-save]").forEach(b => b.onclick = () => {
    const x = rv[+b.dataset.save]; addReview(x.kz, x.tr); saveState(); playSound("correct");
    b.textContent = "✓ Сақталды"; b.className = "btn-3d btn-green px-3 py-2 rounded-xl font-extrabold text-[11px]"; showToast("Сөздікке сақтап қойдым!");
  });
  const sid = C.s.id;
  $("again").onclick = () => { playSound("click"); startChat(sid); };
  $("toFreeR").onclick = () => { playSound("click"); startChat("free"); };
  $("toPr").onclick = () => switchTab("prak");
  if (f.completed) confetti();
  C.busy = false; renderStrip();
  $("res").scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------------- ПРОФИЛЬ ---------------- */
function renderProf() {
  const n = Object.keys(appState.done).length, d = leagueData();
  const got = [n >= 1 || appState.free > 0, n >= 3, n >= 6, appState.perfect >= 5, appState.xp >= 100, appState.streak >= 3, appState.free > 0, Object.values(appState.done).some(v => v >= 90), learnedCount() >= 20, appState.pron >= 10, appState.best >= 8, appState.prac >= 10];
  const ACH = ["Алғашқы диалог|1 диалог өтіңіз", "Белсенді|3 диалог өтіңіз", "Бәрі!|Барлық 6 жағдаят", "Қатесіз|5 жауап қатесіз", "100 XP|100 XP жинаңыз", "Отты серия|3 күн қатарынан", "Әңгімешіл|Барыспен еркін сөйлесіңіз", "Шебер|Жағдаятта 90+ ұпай", "Сөзқұмар|20 сөз үйреніңіз", "Шешен|10 рет дұрыс айтыңыз", "Комбо|Қатарынан 8 дұрыс", "Табанды|10 жаттығу"];
  const row = (label, ctrl, sub = "") => `<div class="flex items-center justify-between gap-3 px-4 py-3.5 border-b-2 border-duoGray dark:border-darkBorder last:border-b-0"><div><div class="font-extrabold text-sm">${label}</div>${sub ? `<div class="text-[11px] font-semibold text-duoTextLight dark:text-slate-400">${sub}</div>` : ""}</div>${ctrl}</div>`;
  $("v-profil").innerHTML = `<div class="space-y-8 pb-6">
    <div class="bg-gradient-to-r from-duoBlue to-sky-500 rounded-3xl p-6 text-white shadow-[0_6px_0_#2B86E8] flex flex-col sm:flex-row items-center gap-5">
      <div class="w-20 h-20 rounded-full overflow-hidden shrink-0 bg-white/20">${getBarysSVG("quanysh", true, "barys-tap")}</div>
      <div class="text-center sm:text-left flex-1">
        <span class="px-3 py-1 rounded-full bg-white/20 text-xs font-extrabold">TilDos студенті</span>
        <h1 class="text-2xl sm:text-3xl font-black mt-1">${esc(appState.name || "Сіздің профиліңіз")}</h1>
        <p class="text-sm font-bold text-blue-100 mt-0.5">Қазақ тілін үйренуде • ${d.league.name}</p>
      </div>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
      <div class="border-2 border-duoGray dark:border-darkBorder rounded-2xl p-4 bg-white dark:bg-darkCard"><div class="text-2xl mb-1 text-duoOrange"><i class=ico-flame></i></div><div class="text-2xl font-black">${appState.streak}</div><div class="text-xs font-bold text-duoTextLight dark:text-slate-400">Күндік серия</div></div>
      <div class="border-2 border-duoGray dark:border-darkBorder rounded-2xl p-4 bg-white dark:bg-darkCard"><div class="text-2xl mb-1 text-duoBlue"><i class=ico-bolt></i></div><div class="text-2xl font-black">${appState.xp}</div><div class="text-xs font-bold text-duoTextLight dark:text-slate-400">Жалпы XP</div></div>
      <div class="border-2 border-duoGray dark:border-darkBorder rounded-2xl p-4 bg-white dark:bg-darkCard"><div class="text-2xl mb-1 text-duoTeal"><svg class="ico-svg"><use href="#bookI"/></svg></div><div class="text-2xl font-black">${learnedCount()}</div><div class="text-xs font-bold text-duoTextLight dark:text-slate-400">Үйренген сөз</div></div>
      <div class="border-2 border-duoGray dark:border-darkBorder rounded-2xl p-4 bg-white dark:bg-darkCard"><div class="text-2xl mb-1 text-duoPurple"><svg class="ico-svg"><use href="#chatI"/></svg></div><div class="text-2xl font-black">${n}/6</div><div class="text-xs font-bold text-duoTextLight dark:text-slate-400">Өткен диалог</div></div>
    </div>

    <div class="border-2 border-duoGray dark:border-darkBorder rounded-3xl p-5 sm:p-6 bg-white dark:bg-darkCard">
      <div class="mb-4"><h2 class="text-xl font-black">Апталық Лига турнирі</h2><p class="text-xs font-semibold text-duoTextLight dark:text-slate-400">Көбірек XP жинап, келесі лигаға (Қола → Күміс → Алтын → Алмас) көтеріліңіз!</p></div>
      <div class="space-y-2.5">${d.competitors.map((c, idx) => `
        <div class="flex items-center justify-between p-3 rounded-2xl border-2 ${c.isUser ? "border-duoBlue bg-blue-50/70 dark:bg-blue-950/30" : "border-duoGray dark:border-darkBorder"}">
          <div class="flex items-center gap-3"><span class="w-6 font-black text-sm ${idx < 3 ? "text-duoGreen" : "text-duoTextLight"}">#${idx + 1}</span><span class="w-8 h-8 rounded-full bg-sky-100 text-duoBlue flex items-center justify-center text-sm font-black">${esc(c.name[0])}</span><span class="font-extrabold text-sm ${c.isUser ? "text-duoBlue" : ""}">${esc(c.name)}</span></div>
          <span class="font-black text-sm text-duoTextLight dark:text-slate-300">${c.xp} XP</span>
        </div>`).join("")}</div>
    </div>

    <div>
      <h2 class="text-xl font-black mb-4">Жетістіктер • ${got.filter(Boolean).length}/12</h2>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3.5">${got.map((g, i) => { const [a, b] = ACH[i].split("|"); return `
        <div class="border-2 rounded-2xl p-4 flex items-center gap-3 ${g ? "border-duoYellow bg-sky-50/40 dark:bg-sky-950/20" : "border-duoGray dark:border-darkBorder opacity-55 grayscale"}">
          <div class="w-11 h-11 rounded-2xl ${g ? "bg-duoYellow text-white shadow-[0_3px_0_#3B97F0]" : "bg-duoGray dark:bg-slate-800 text-duoGrayDark"} flex items-center justify-center shrink-0"><svg class="w-6 h-6"><use href="#star"/></svg></div>
          <div class="min-w-0"><h4 class="font-black text-sm leading-tight">${a}</h4><p class="text-[11px] font-semibold text-duoTextLight dark:text-slate-400 leading-tight mt-0.5">${b}</p></div>
        </div>`; }).join("")}</div>
    </div>

    <div>
      <h2 class="text-xl font-black mb-4">Баптаулар</h2>
      <div class="border-2 border-duoGray dark:border-darkBorder rounded-3xl bg-white dark:bg-darkCard overflow-hidden">
        ${row("Сайт тілі", `<select id="sLang" class="px-3 py-2 rounded-xl border-2 border-duoGray dark:border-darkBorder bg-slate-50 dark:bg-darkBg font-bold text-sm focus:outline-none focus:border-duoBlue">${Object.entries(OB_LANGS).map(([k, l]) => `<option value="${k}" ${k === (appState.uiLang || "ru") ? "selected" : ""}>${l.native}</option>`).join("")}</select>`, "Сайт пен Барыстың түсіндірмелері осы тілде болады")}
        ${row("Деңгей", `<select id="sLevel" class="px-3 py-2 rounded-xl border-2 border-duoGray dark:border-darkBorder bg-slate-50 dark:bg-darkBg font-bold text-sm focus:outline-none focus:border-duoBlue">${[["beginner", "Бастауыш"], ["basic", "Базалық"], ["mid", "Орта"]].map(([k, t]) => `<option value="${k}" ${k === (appState.level || "beginner") ? "selected" : ""}>${t}</option>`).join("")}</select>`)}
        ${row("Атың", `<input id="sName" type="text" maxlength="24" value="${esc(appState.name)}" placeholder="Мысалы: Айым" class="w-40 px-3 py-2 rounded-xl border-2 border-duoGray dark:border-darkBorder bg-slate-50 dark:bg-darkBg font-bold text-sm focus:outline-none focus:border-duoBlue" />`)}
        ${row("Барыстың жауаптарын дауыстап оқу", `<input type="checkbox" class="sw" id="sAuto" ${appState.auto ? "checked" : ""}>`)}
        ${row("Түнгі режим", `<input type="checkbox" class="sw" id="sDark" ${appState.theme === "dark" ? "checked" : ""}>`)}
        ${row("Дыбыс эффектілері", `<input type="checkbox" class="sw" id="sSound" ${appState.soundEnabled ? "checked" : ""}>`)}
        ${row("Claude API (Барыс ИИ)", `<button id="sApi" class="btn-3d btn-white px-4 py-2 rounded-xl font-extrabold text-xs">${zserver ? "✓ Қосулы" : "Қалай қосамын?"}</button>`, "Кілт сервердегі .env файлында сақталады")}
        ${row("Прогресті нөлдеу", `<button id="sReset" class="btn-3d btn-red px-4 py-2 rounded-xl font-extrabold text-xs">Нөлдеу</button>`)}
      </div>
      <p class="text-[11px] font-semibold text-duoTextLight dark:text-slate-400 mt-2">${hasAI() ? "ИИ қосулы: жауаптар тексеріліп, қателер түсіндіріледі." : "Демо режим: ИИ қосылмаған, жауаптар сценарий бойынша."} ${dict ? "Микрофон қолжетімді." : "Бұл құрылғыда микрофон жоқ — жауаптарды жазыңыз."}</p>
    </div>

    <div>
      <h2 class="text-xl font-black mb-4">Аккаунт</h2>
      <div class="border-2 border-duoGray dark:border-darkBorder rounded-3xl bg-white dark:bg-darkCard overflow-hidden">
        ${row("Аккаунттан шығу", `<button id="sLogout" class="btn-3d btn-white px-4 py-2 rounded-xl font-extrabold text-xs">Шығу</button>`, "Прогресің осы құрылғыда сақталады — қайта кіргенде атыңды жазсаң, бәрі қайтады")}
      </div>
    </div>
  </div>`;
  $("sName").onchange = e => { appState.name = e.target.value.trim(); saveState(); renderProf(); };
  $("sLang").onchange = e => { playSound("click"); setUiLang(e.target.value); };
  $("sLevel").onchange = e => { appState.level = e.target.value; saveState(); };
  $("sAuto").onchange = e => { appState.auto = e.target.checked; saveState(); };
  $("sDark").onchange = () => toggleTheme();
  $("sSound").onchange = () => toggleSound();
  $("sApi").onclick = () => openSettingsModal();
  $("sReset").onclick = () => openResetModal();
  $("sLogout").onclick = () => { playSound("click"); openLogoutModal(); };
}

// Бастапқы іске қосу
window.addEventListener("DOMContentLoaded", () => {
  document.getElementById("sidebar-mascot-box").innerHTML = getBarysSVG("salem", true);
  document.getElementById("mobile-mascot-box").innerHTML = getBarysSVG("salem", true);

  applyTheme();
  updateAllUI();
  switchTab("learn");

  // Барыс ИИ чаты: оқиғалар
  $("send").onclick = send;
  $("fin").onclick = finish;
  $("htog2").onclick = () => { if (!C) return; playSound("click"); C.hints = !C.hints; renderHints();  };
  $("inp").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
  $("inp").addEventListener("input", () => { const x = $("inp"); x.style.height = "auto"; x.style.height = Math.min(x.scrollHeight, 130) + "px"; });
  $("mic").onclick = () => {
    if (!dict) return;
    if (listening) { dict.stop().catch(() => {}); return; }
    dictTarget = "chat"; dbase = $("inp").value ? $("inp").value.replace(/\s*$/, " ") : "";
    dict.start().catch(e => { if (e && e.code === "not_granted") { dict = null; $("mic").classList.add("hide"); showToast("Микрофонға рұқсат берілмеді — жазып жібер!"); } });
  };
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if ($("zmodal").innerHTML) closeZ();
    else if ($("lesson").innerHTML) { stopDict(); $("lesson").innerHTML = ""; }
  });

  // ИИ, дауыс және микрофон: сервер (.env ішіндегі Claude API кілті) → болмаса демо режим
  // Жобаның server/ бөлігі іске қосылса (START-WINDOWS.bat), ИИ мен дауыс сервер арқылы жүреді
  if (location.protocol !== "file:") fetch("api/health").then(r => r.ok ? r.json() : null).then(j => { if (j && j.ok) { serverUp = true; zserver = !!j.ai; zmodel = j.model || ""; srvTTS = !!j.tts; applyModeLine(); if (currentTab === "profile") renderProf(); } }).catch(() => {});
  const use = n => window.claude && window.claude.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
  Promise.race([use("sample").then(s => { zsample = s; }), new Promise(r => setTimeout(r, 8000))]).then(() => { applyModeLine(); });
  use("tts").then(x => { if (x) tts = x; });
  use("dictation").then(d => { if (d) wireDict(d); else { const b = browserRec(); if (b) wireDict(b); } });
  applyModeLine();
});
