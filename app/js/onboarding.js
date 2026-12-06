// =========================================================================
// СӘЛЕМДЕСУ ЭКРАНЫ (ONBOARDING) — TilDos
//   1-қадам: тілді таңдау (қай тіл арқылы қазақшаны үйренеді)
//   2-қадам: атын жазу + деңгейді таңдау (таңдалған тілде)
//   3-қадам: Барыс қарсы алады → қосымшаға кіреді
// Нәтиже appState ішінде сақталады: name, uiLang, level, onboarded
// =========================================================================

const OB_LANGS = {
  kk: {
    native: "Қазақша", via: "Қазақ тілін қазақша үйрен", ai: "Kazakh",
    bubble: "Сәлем! Мен Барыспын, сенің қазақ досыңмын.",
    tagline: "Қазақша еркін сөйлеуді үйрен — ойын арқылы, ИИ-досыңмен бірге.",
    nameQ: "Атың кім?", namePh: "Мысалы, Әлия", nameErr: "Атыңды жаз",
    levels: [["Бастауыш", "Бірнеше сөз білемін"], ["Базалық", "Қарапайым сөйлем құрай аламын"], ["Орта", "Сөйлеймін, бірақ қателесемін"]],
    start: "Бастау", next: "Келесі", back: "Тілді өзгерту",
    hello: "Танысқаныма қуаныштымын, {name}!", helloSub: "Мен саған қазақ тілін қадам-қадаммен үйретемін. Кеттік!", go: "Кеттік!"
  },
  ru: {
    native: "Русский", via: "Учу казахский через русский", ai: "Russian",
    bubble: "Привет! Я Барыс, твой казахский друг.",
    tagline: "Научитесь свободно говорить по-казахски — играючи, с ИИ-другом.",
    nameQ: "Как вас зовут?", namePh: "Например, Алия", nameErr: "Напишите своё имя",
    levels: [["Начинающий", "Знаю несколько слов"], ["Базовый", "Составляю простые предложения"], ["Средний", "Говорю, но ошибаюсь"]],
    start: "Начать", next: "Далее", back: "Сменить язык",
    hello: "Рад знакомству, {name}!", helloSub: "Я буду учить тебя казахскому шаг за шагом. Поехали!", go: "Поехали!"
  },
  en: {
    native: "English", via: "Learn Kazakh in English", ai: "English",
    bubble: "Hi! I'm Barys, your Kazakh friend.",
    tagline: "Learn to speak Kazakh fluently — through play, with an AI friend.",
    nameQ: "What's your name?", namePh: "For example, Aliya", nameErr: "Please type your name",
    levels: [["Beginner", "I know a few words"], ["Elementary", "I can make simple sentences"], ["Intermediate", "I speak, but make mistakes"]],
    start: "Start", next: "Next", back: "Change language",
    hello: "Nice to meet you, {name}!", helloSub: "I'll teach you Kazakh step by step. Let's go!", go: "Let's go!"
  },
  tr: {
    native: "Türkçe", via: "Kazakçayı Türkçe öğren", ai: "Turkish",
    bubble: "Merhaba! Ben Barıs, Kazak arkadaşın.",
    tagline: "Kazakçayı akıcı konuşmayı öğren — oynayarak, yapay zekâ arkadaşınla.",
    nameQ: "Adın ne?", namePh: "Örneğin, Aliya", nameErr: "Lütfen adını yaz",
    levels: [["Başlangıç", "Birkaç kelime biliyorum"], ["Temel", "Basit cümleler kurabiliyorum"], ["Orta", "Konuşuyorum ama hata yapıyorum"]],
    start: "Başla", next: "İleri", back: "Dili değiştir",
    hello: "Tanıştığıma memnun oldum, {name}!", helloSub: "Sana Kazakçayı adım adım öğreteceğim. Hadi başlayalım!", go: "Hadi!"
  },
  uz: {
    native: "O'zbekcha", via: "Qozoq tilini o'zbekcha o'rganing", ai: "Uzbek",
    bubble: "Salom! Men Baris, sening qozoq do'sting.",
    tagline: "Qozoq tilida erkin gapirishni o'rganing — o'ynab, sun'iy intellekt do'sti bilan.",
    nameQ: "Ismingiz nima?", namePh: "Masalan, Aliya", nameErr: "Ismingizni yozing",
    levels: [["Boshlang'ich", "Bir nechta so'z bilaman"], ["Asosiy", "Oddiy gaplar tuza olaman"], ["O'rta", "Gapiraman, lekin xato qilaman"]],
    start: "Boshlash", next: "Keyingi", back: "Tilni o'zgartirish",
    hello: "Tanishganimdan xursandman, {name}!", helloSub: "Senga qozoq tilini qadamma-qadam o'rgataman. Ketdik!", go: "Ketdik!"
  },
  ky: {
    native: "Кыргызча", via: "Казак тилин кыргызча үйрөнүү", ai: "Kyrgyz",
    bubble: "Салам! Мен Барыс, сенин казак досуң.",
    tagline: "Казакча эркин сүйлөгөндү үйрөнүңүз — ойноп, ЖИ-дос менен.",
    nameQ: "Атыңыз ким?", namePh: "Мисалы, Алия", nameErr: "Атыңызды жазыңыз",
    levels: [["Башталгыч", "Бир нече сөз билем"], ["Негизги", "Жөнөкөй сүйлөм түзө алам"], ["Орто", "Сүйлөйм, бирок жаңылам"]],
    start: "Баштоо", next: "Улантуу", back: "Тилди алмаштыруу",
    hello: "Таанышканыма кубанычтамын, {name}!", helloSub: "Сага казак тилин кадам-кадам менен үйрөтөм. Кеттик!", go: "Кеттик!"
  },
  zh: {
    native: "中文", via: "用中文学哈萨克语", ai: "Chinese (Simplified)",
    bubble: "你好！我是巴雷斯，你的哈萨克朋友。",
    tagline: "和AI朋友一起，在游戏中学会流利地说哈萨克语。",
    nameQ: "你叫什么名字？", namePh: "例如：阿丽娅", nameErr: "请输入你的名字",
    levels: [["初级", "我知道几个单词"], ["基础", "我能造简单的句子"], ["中级", "我会说，但会犯错"]],
    start: "开始", next: "下一步", back: "更换语言",
    hello: "很高兴认识你，{name}！", helloSub: "我会一步一步教你哈萨克语。出发吧！", go: "出发！"
  }
};
const OB_LEVELS = ["beginner", "basic", "mid"];
const OB_LEVEL_AI = { beginner: "beginner (knows a few words)", basic: "elementary (simple sentences)", mid: "intermediate (speaks, but makes mistakes)" };
// «Тілді таңдаңыз» — әр тілде кезекпен ауысып тұрады
const OB_PICK = ["Тілді таңдаңыз", "Выберите язык", "Choose your language", "Dilini seç", "Tilni tanlang", "Тилди тандаңыз", "选择语言"];

// Басқа модульдер үшін (Барыс ИИ промпттары)
function userLangAI() { return (OB_LANGS[appState.uiLang] || OB_LANGS.ru).ai; }
function userLevelAI() { return OB_LEVEL_AI[appState.level] || OB_LEVEL_AI.beginner; }

let obLang = null, obLevel = "beginner", obPickTimer = null, obWelcomeBack = false;
const obEsc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const obT = () => OB_LANGS[obLang] || OB_LANGS.ru;

function obGuessLang() {
  const n = (navigator.language || "ru").slice(0, 2).toLowerCase();
  return OB_LANGS[n] ? n : "ru";
}

function obHeader(bubble, mood = "salem") {
  return `<div class="ob-hero">
    <div class="ob-barys-wrap">
      <div class="ob-bubble">${obEsc(bubble)}</div>
      <div class="ob-barys">${barysImg(mood, "barys-tap")}</div>
    </div>
    <div class="ob-logo"><span>Til</span><b>Dos</b></div>
  </div>`;
}

// ---------- 1-ҚАДАМ: ТІЛ ----------
function obStepLang() {
  const cur = obLang || obGuessLang();
  $ob().innerHTML = `<div class="ob-step">
    ${obHeader("Сәлем! Мен — Барыс.")}
    <p class="ob-tag">Қазақ тілін кез келген тілден үйрен!</p>
    <div class="ob-card">
      <label for="ob-lang" class="ob-h2"><span id="ob-pick">${OB_PICK[0]}</span></label>
      <select id="ob-lang" class="ob-select">${Object.entries(OB_LANGS).map(([k, l]) =>
        `<option value="${k}" ${k === cur ? "selected" : ""}>${obEsc(l.native)}</option>`).join("")}</select>
      <p id="ob-via" class="ob-via"></p>
      <button id="ob-next" class="btn-3d btn-green ob-go"></button>
    </div>
  </div>`;
  const sel = document.getElementById("ob-lang");
  const sync = () => {
    obLang = sel.value;
    document.getElementById("ob-via").textContent = obT().via;
    document.getElementById("ob-next").textContent = obT().next + " →";
  };
  sync();
  sel.onchange = () => { playSound("click"); sync(); };
  document.getElementById("ob-next").onclick = () => { playSound("click"); sync(); obStepName(); };
  // Тақырып әр 1.8 секунд сайын басқа тілге ауысады
  let i = 0;
  clearInterval(obPickTimer);
  obPickTimer = setInterval(() => {
    const el = document.getElementById("ob-pick");
    if (!el) return clearInterval(obPickTimer);
    i = (i + 1) % OB_PICK.length;
    el.classList.remove("ob-fade"); void el.offsetWidth; el.classList.add("ob-fade");
    el.textContent = OB_PICK[i];
  }, 1800);
}

// ---------- 2-ҚАДАМ: АТЫ + ДЕҢГЕЙ ----------
function obStepName() {
  clearInterval(obPickTimer);
  const t = obT();
  $ob().innerHTML = `<div class="ob-step">
    ${obHeader(t.bubble)}
    <p class="ob-tag">${obEsc(t.tagline)}</p>
    <div class="ob-card">
      <button class="ob-back" id="ob-back">← ${obEsc(t.back)}</button>
      <label for="ob-name" class="ob-h2">${obEsc(t.nameQ)}</label>
      <input id="ob-name" class="ob-input" type="text" maxlength="24" autocomplete="given-name" placeholder="${obEsc(t.namePh)}" value="${obEsc(appState.name || "")}">
      <p id="ob-err" class="ob-err"></p>
      <div class="ob-levels">${t.levels.map((l, i) => `
        <button class="ob-opt ob-level ${OB_LEVELS[i] === obLevel ? "sel" : ""}" data-level="${OB_LEVELS[i]}">
          <span class="ob-opt-t">${obEsc(l[0])}</span><span class="ob-opt-s">${obEsc(l[1])}</span>
        </button>`).join("")}
      </div>
      <button id="ob-start" class="btn-3d btn-green ob-go">${obEsc(t.start)}</button>
    </div>
  </div>`;
  const inp = document.getElementById("ob-name");
  setTimeout(() => inp.focus(), 250);
  inp.addEventListener("input", () => { document.getElementById("ob-err").textContent = ""; inp.classList.remove("bad"); });
  inp.addEventListener("keydown", e => { if (e.key === "Enter") obSubmit(); });
  $ob().querySelectorAll(".ob-level").forEach(b => b.onclick = () => {
    playSound("click");
    obLevel = b.dataset.level;
    $ob().querySelectorAll(".ob-level").forEach(x => x.classList.toggle("sel", x === b));
  });
  document.getElementById("ob-back").onclick = () => { playSound("click"); obStepLang(); };
  document.getElementById("ob-start").onclick = obSubmit;
}

function obSubmit() {
  const inp = document.getElementById("ob-name");
  const name = inp.value.trim().replace(/\s+/g, " ");
  if (!name) {
    playSound("wrong");
    document.getElementById("ob-err").textContent = obT().nameErr;
    inp.classList.remove("bad"); void inp.offsetWidth; inp.classList.add("bad");
    setBarys("mungaiu", $ob().querySelector(".ob-barys"), 1600);
    inp.focus();
    return;
  }
  playSound("correct");
  const nm = name.charAt(0).toUpperCase() + name.slice(1);
  // Осы атпен бұрын шыққан аккаунт болса — прогресі қайтарылады
  const old = typeof accountRestore === "function" ? accountRestore(nm) : null;
  if (old) { obWelcomeBack = true; }
  appState.name = nm;
  appState.uiLang = obLang;
  if (!old) appState.level = obLevel;
  if (typeof localizeAll === "function") localizeAll();
  obStepHello();
}

// ---------- 3-ҚАДАМ: БАРЫС ҚАРСЫ АЛАДЫ ----------
function obStepHello() {
  const t = obT(), name = appState.name;
  const kz = obWelcomeBack ? `Қайта қош келдің, ${name}!` : `Сәлем, ${name}! Танысқаныма қуаныштымын!`;
  $ob().innerHTML = `<div class="ob-step ob-hello">
    ${obHeader("Қош келдің!", "quanysh")}
    <div class="ob-card text-center">
      <div class="ob-kz">
        <span>${obEsc(kz)}</span>
        <button class="ob-spk" id="ob-spk" title="Тыңдау" aria-label="Тыңдау"><svg><use href="#spk"/></svg></button>
      </div>
      <p class="ob-tr">${obEsc(t.hello.replace("{name}", name))}</p>
      <p class="ob-sub">${obEsc(t.helloSub)}</p>
      <button id="ob-enter" class="btn-3d btn-green ob-go">${obEsc(t.go)}</button>
    </div>
  </div>`;
  setTimeout(() => { const b = $ob().querySelector(".ob-barys"); if (b) setBarys("quanysh", b); }, 120);
  document.getElementById("ob-spk").onclick = () => speakKazakh(kz);
  document.getElementById("ob-enter").onclick = obFinish;
}

function obFinish() {
  playSound("complete");
  appState.onboarded = true;
  saveState();
  const el = $ob();
  el.classList.add("ob-out");
  setTimeout(() => {
    el.classList.add("hidden");
    el.classList.remove("ob-out");
    el.innerHTML = "";
    document.body.classList.remove("ob-lock");
    switchTab("learn");
    if (typeof showToast === "function") showToast(`Қош келдің, ${appState.name}!`);
  }, 380);
}

function $ob() { return document.getElementById("onboard"); }

function showOnboarding() {
  obLang = appState.uiLang || null;
  obLevel = appState.level || "beginner";
  const el = $ob();
  el.classList.remove("hidden");
  document.body.classList.add("ob-lock");
  obStepLang();
}

window.addEventListener("DOMContentLoaded", () => {
  if (!appState.onboarded) showOnboarding();
});
