// TilDos — Дауыспен басқару (Voice control)
// =========================================================================
// Микрофон батырмасын басыңыз, команданы айтыңыз: «сөздік», «практика», «іздеу нан», «қараңғы режим».
// Бір команда = бір рет тыңдайды (басқа микрофон функцияларымен араласпайды).
// Браузердің SpeechRecognition қызметін қолданады (Chrome, Edge, Safari). Жоқ болса, батырма көрінбейді.
// Жаңа команда қосу: VC_COMMANDS ішіне { id, kw: {тіл: [сөздер]} } қосып, vcRun ішінде орындаңыз.
// =========================================================================
const VC_LANGS = {
  kk: { name: "Қазақша", rec: "kk-KZ", hint: "«сөздік», «практика», «іздеу нан», «қараңғы режим», «тоқта»" },
  ru: { name: "Русский", rec: "ru-RU", hint: "«словарь», «практика», «поиск хлеб», «тёмная тема», «стоп»" },
  en: { name: "English", rec: "en-US", hint: "“dictionary”, “practice”, “search bread”, “dark mode”, “stop”" },
  tr: { name: "Türkçe", rec: "tr-TR", hint: "“sözlük”, “pratik”, “ara ekmek”, “karanlık mod”, “dur”" },
  uz: { name: "O'zbekcha", rec: "uz-UZ", hint: "“lug'at”, “mashq”, “qidirish non”, “qorong'i rejim”, “stop”" },
  ky: { name: "Кыргызча", rec: "ky-KG", hint: "«сөздүк», «практика», «издөө нан», «караңгы режим», «токто»" },
  zh: { name: "中文", rec: "zh-CN", hint: "“词典”、“练习”、“搜索 面包”、“深色模式”、“停止”" }
};

// Командалар: әр тілдегі кілт сөздер (кіші әріппен, айтылу түрінде)
const VC_COMMANDS = [
  { id: "logout", kw: { kk: ["аккаунттан шық", "жүйеден шық", "аккаунттан шығу", "шығу"], ru: ["выйти из аккаунта", "выйти из профиля", "выход из аккаунта", "разлогин", "выйти"], en: ["log out", "logout", "log me out", "sign out", "sign off", "leave account", "leave my account", "switch account", "change account"], tr: ["hesaptan çık", "çıkış yap", "oturumu kapat", "cikis yap"], uz: ["akkauntdan chiq", "chiqish", "akkauntdan chiqish"], ky: ["аккаунттан чык", "чыгуу", "аккаунттан чыгуу"], zh: ["退出登录", "退出账号", "登出", "注销"] } },
  { id: "stop", kw: { kk: ["тоқта", "жап", "болды"], ru: ["стоп", "хватит", "остановись", "закрой"], en: ["stop", "close", "cancel", "exit", "never mind", "quit", "that's all", "hide"], tr: ["dur", "kapat", "iptal"], uz: ["stop", "to'xta", "yop"], ky: ["токто", "жап"], zh: ["停止", "关闭", "取消"] } },
  { id: "light", kw: { kk: ["жарық", "күндізгі"], ru: ["светл", "дневн", "выключи тёмн", "выключи темн"], en: ["light mode", "light theme", "bright", "day mode", "daylight", "white mode", "turn off dark", "dark mode off", "disable dark", "light"], tr: ["aydınlık", "aydinlik", "açık mod", "gündüz"], uz: ["yorug'", "yorug", "kunduzgi"], ky: ["жарык", "күндүзгү"], zh: ["浅色", "亮", "白天"] } },
  { id: "dark", kw: { kk: ["қараңғы", "түнгі"], ru: ["тёмн", "темн", "ночн"], en: ["dark mode", "dark theme", "night mode", "night theme", "dark", "black mode", "turn on dark"], tr: ["karanlık", "karanlik", "gece"], uz: ["qorong'i", "qorongi", "tungi"], ky: ["караңгы", "түнкү"], zh: ["深色", "暗", "夜间"] } },
  { id: "learn", tab: "learn", kw: { kk: ["үйрену", "сабақ", "басты бет"], ru: ["учить", "учиться", "обучени", "урок", "главная", "домой"], en: ["learn", "lesson", "lessons", "course", "units", "home", "main page", "start page", "study"], tr: ["öğren", "ogren", "ders", "ana sayfa"], uz: ["o'rgan", "organ", "dars", "bosh sahifa"], ky: ["үйрөн", "сабак", "башкы"], zh: ["学习", "课程", "首页"] } },
  { id: "prak", tab: "prak", kw: { kk: ["практика", "жаттығу"], ru: ["практик", "тренировк", "упражнени"], en: ["practice", "practise", "exercise", "exercises", "training", "drill", "quiz"], tr: ["pratik", "alıştırma", "alistirma"], uz: ["mashq", "amaliyot", "praktika"], ky: ["практика", "көнүгү"], zh: ["练习", "实践"] } },
  { id: "ai", tab: "ai", kw: { kk: ["барыс", "әңгіме", "сөйлесу"], ru: ["барыс", "диалог", "чат", "разговор", "поговор"], en: ["barys", "chat", "dialogue", "dialog", "talk", "conversation", "speak with", "ai chat", "assistant"], tr: ["barıs", "baris", "sohbet", "diyalog", "konuş"], uz: ["baris", "barys", "suhbat", "dialog"], ky: ["барыс", "сүйлөш", "маек"], zh: ["巴雷斯", "对话", "聊天"] } },
  { id: "alpha", kw: { kk: ["әліпби", "алфавит"], ru: ["алфавит", "азбук"], en: ["alphabet", "letters", "abc", "alphabets"], tr: ["alfabe"], uz: ["alifbo", "alfavit"], ky: ["алфавит", "әлипбе", "алиппе"], zh: ["字母"] } },
  { id: "sozdik", tab: "sozdik", kw: { kk: ["сөздік"], ru: ["словар"], en: ["dictionary", "vocabulary", "vocab", "words", "phrasebook", "phrases", "glossary"], tr: ["sözlük", "sozluk", "kelime"], uz: ["lug'at", "lugat", "luğat"], ky: ["сөздүк"], zh: ["词典", "字典", "单词"] } },
  { id: "profile", tab: "profile", kw: { kk: ["профиль", "жетістік"], ru: ["профил", "статистик"], en: ["profile", "stats", "statistics", "settings", "my account", "achievements", "account"], tr: ["profil", "istatistik", "ayarlar"], uz: ["profil", "statistika", "sozlama"], ky: ["профиль", "статистика"], zh: ["个人", "资料", "设置"] } },
  { id: "shop", tab: "shop", kw: { kk: ["дүкен"], ru: ["магазин"], en: ["shop", "store", "buy", "market"], tr: ["mağaza", "magaza", "dükkan", "dukkan"], uz: ["do'kon", "dokon"], ky: ["дүкөн"], zh: ["商店"] } }
];
const VC_SEARCH = {
  kk: ["іздеу", "іздең", "ізде", "тап"], ru: ["поиск", "найди", "найти", "ищи", "искать"], en: ["search for", "look up", "look for", "search", "find", "translate"],
  tr: ["ara", "bul"], uz: ["qidirish", "qidir", "top"], ky: ["издөө", "издеп", "издө", "тап"], zh: ["搜索", "查找", "查询", "搜"]
};

const vcNorm = s => String(s || "").toLowerCase().replace(/[.,!?«»"“”‘’—–:;()]/g, " ").replace(/\s+/g, " ").trim();
let vcRec = null, vcOn = false, vcLangKey = "", vcBad = false;

function vcLang() {
  // Тіл — тіркелгенде таңдалған тіл (appState.uiLang). Қолмен таңдау жоқ.
  const k = (typeof appState !== "undefined" && appState.uiLang) || "ru";
  return VC_LANGS[k] ? k : "ru";
}

// Айтылған мәтінді командаға айналдырады. Қайтарады: { id, tab?, query? } немесе null
function vcParse(text, lang) {
  const t = vcNorm(text); if (!t) return null;
  // 1. Іздеу: «іздеу нан»
  for (const pref of VC_SEARCH[lang] || []) {
    let q = "";
    if (lang === "zh") { if (t.startsWith(pref)) q = t.slice(pref.length).trim(); }
    else { const m = t.match(new RegExp("(?:^|\\s)" + pref.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?:\\s|$)")); if (m) q = t.slice(m.index + m[0].length).trim(); }
    if (q) return { id: "search", query: q };
  }
  // 2. Қалған командалар (барлық тілдің сөздері тексеріледі, бірақ қазіргі тіл бірінші)
  const order = [lang, ...Object.keys(VC_LANGS).filter(k => k !== lang)];
  for (const c of VC_COMMANDS) {
    for (const k of order) {
      if ((c.kw[k] || []).some(w => t.includes(w))) return c;
    }
  }
  return null;
}

function vcRun(cmd) {
  if (cmd.id === "stop") { vcClose(); return "Жабылды"; }
  if (cmd.id === "logout") { vcClose(); if (typeof openLogoutModal === "function") openLogoutModal(); return "Аккаунттан шығу"; }
  if (cmd.id === "dark" || cmd.id === "light") {
    const want = cmd.id;
    if (appState.theme !== want) toggleTheme();
    return want === "dark" ? "Қараңғы режим" : "Жарық режим";
  }
  if (cmd.id === "alpha") { dictMode = "alpha"; switchTab("sozdik"); return "Әліпби"; }
  if (cmd.id === "search") {
    dictMode = "words";
    switchTab("sozdik");
    const inp = document.getElementById("pq");
    if (inp) { inp.value = cmd.query; renderPhr(); }
    return "Іздеу: " + cmd.query;
  }
  if (cmd.tab) {
    if (cmd.tab === "sozdik") dictMode = "words";
    if (typeof closeZ === "function") closeZ();
    switchTab(cmd.tab);
    return { learn: "Үйрену", prak: "Практика", ai: "Барыс ИИ", sozdik: "Сөздік", profile: "Профиль", shop: "Дүкен" }[cmd.tab];
  }
  return "";
}

// ---------- Интерфейс ----------
function vcPanel() { return document.getElementById("vc-panel"); }
function vcSay(text, cls) {
  vcBad = cls === "bad";
  const s = document.getElementById("vc-status");
  if (s) { s.textContent = text; s.className = "vc-status" + (cls ? " " + cls : ""); }
}
function vcClose() {
  vcOn = false;
  try { vcRec && vcRec.abort(); } catch (e) {}
  const p = vcPanel(); if (p) p.classList.add("hide");
  const f = document.getElementById("vc-fab"); if (f) f.classList.remove("on");
}

function vcListen() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;
  if (typeof stopDict === "function") stopDict(); // басқа микрофон ашық болса, жабамыз
  try { vcRec && vcRec.abort(); } catch (e) {}
  vcLangKey = vcLang();
  const r = vcRec = new SR();
  r.lang = VC_LANGS[vcLangKey].rec; r.continuous = false; r.interimResults = true; r.maxAlternatives = 3;
  let heard = false;
  r.onstart = () => vcSay("Тыңдап тұрмын…", "on");
  r.onresult = e => {
    const res = e.results[e.results.length - 1];
    const first = res[0].transcript;
    vcSay("«" + first + "»", "on");
    if (!res.isFinal) return;
    heard = true;
    let cmd = null;
    for (let i = 0; i < res.length && !cmd; i++) cmd = vcParse(res[i].transcript, vcLangKey);
    if (cmd) {
      if (typeof playSound === "function") playSound("correct");
      const label = vcRun(cmd);
      if (vcOn) vcSay("✓ " + label, "ok");
      if (cmd.id !== "stop" && typeof showToast === "function") showToast("Дауыс: " + label);
    } else {
      if (typeof playSound === "function") playSound("wrong");
      vcSay("Команда түсініксіз.", "bad");
      const h = document.getElementById("vc-hint"); if (h) h.textContent = "Мысалы: " + VC_LANGS[vcLangKey].hint;
    }
  };
  r.onerror = ev => {
    if (ev.error === "not-allowed" || ev.error === "service-not-allowed") { vcSay("Микрофонға рұқсат берілмеген", "bad"); }
    else if (ev.error === "no-speech") { vcSay("Дыбыс естілмеді. Қайта басып көріңіз", "bad"); }
    else if (ev.error === "language-not-supported") { vcSay("Бұл тіл браузерде қолдау таппайды", "bad"); }
    else if (ev.error !== "aborted") { vcSay("Қате: " + ev.error, "bad"); }
  };
  r.onend = () => { if (vcOn) { const f = document.getElementById("vc-fab"); if (f) f.classList.remove("on"); if (!heard && !vcBad) vcSay("Қайта айту үшін микрофонды басыңыз", ""); } };
  try { r.start(); document.getElementById("vc-fab").classList.add("on"); } catch (e) { vcSay("Микрофон қосылмады", "bad"); }
}

function vcBuild() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return; // браузер қолдамаса, батырма жоқ
  const wrap = document.createElement("div");
  wrap.innerHTML = `
    <button id="vc-fab" class="vc-fab" type="button" title="Дауыспен басқару" aria-label="Дауыспен басқару"><svg><use href="#micI"/></svg></button>
    <div id="vc-panel" class="vc-panel hide" role="dialog" aria-label="Дауыспен басқару">
      <div class="vc-row">
        <b class="vc-title">Дауыспен басқару</b>
        <span id="vc-lang" class="vc-chip" data-i18n-skip title="Тіл"></span>
        <button id="vc-x" class="vc-x" type="button" aria-label="Жабу">✕</button>
      </div>
      <p id="vc-status" class="vc-status">Микрофонды басыңыз</p>
      <p id="vc-hint" class="vc-hint"></p>
    </div>`;
  while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
  const fab = document.getElementById("vc-fab"), chip = document.getElementById("vc-lang");
  const sync = () => { const k = vcLang(); chip.textContent = "🎙 " + VC_LANGS[k].name; document.getElementById("vc-hint").textContent = "Мысалы: " + VC_LANGS[k].hint; };
  window.vcRefresh = () => { if (document.getElementById("vc-panel")) sync(); };
  fab.onclick = () => {
    if (typeof playSound === "function") playSound("click");
    if (vcOn && fab.classList.contains("on")) { vcClose(); return; } // тыңдап тұрғанда қайта бассаңыз — жабылады
    vcOn = true; vcPanel().classList.remove("hide"); sync(); vcListen();
  };
  document.getElementById("vc-x").onclick = vcClose;
}
window.addEventListener("DOMContentLoaded", vcBuild);
