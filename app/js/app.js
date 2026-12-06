// TilDos — негізгі логика: күй, дыбыс, навигация, оқу жолы, сабақ ойнатқышы, дүкен, лига
// =========================================================================
// 0. SVG БАРЫС МАСКОТЫ (КӨҢІЛ-КҮЙІНЕ ҚАРАЙ ӨЗГЕРЕДІ)
// =========================================================================
// Барыс суреті (реакциялар js/barys.js ішінде). head=true — дөңгелек бас суреті
function getBarysSVG(mood = "salem", head = false, cls = "") { return barysImg(mood, cls, head); }
function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }
function barysSay() {
  const el = document.getElementById("barys-says"); if (!el) return;
  let t;
  if (appState.hearts <= 1) t = "Ой-ой, жүрекшелерің азайып қалды. Дүкенге барып толтырайық, жарай ма?";
  else if (appState.xp === 0) t = "Сәлем, досым! Мен — Барыспын. Бірге қазақша үйренейік! Мен сенімен боламын.";
  else if (appState.dailyQuests.lessonsToday > 0) t = "Ура! Бүгін көп үйрендің ғой. Мен сенімен мақтанамын!";
  else t = "Бүгін не үйренеміз, досым? Мен дайынмын!";
  el.textContent = t;
  const lb = document.getElementById("learn-barys");
  if (lb) {
    const m = appState.hearts <= 1 ? "mungaiu" : appState.xp === 0 ? "salem" : appState.dailyQuests.lessonsToday > 0 ? "quanysh" : "salem";
    if (!lb.firstElementChild) lb.innerHTML = barysImg(m, "barys-tap barys-follow");
    else if (lb.firstElementChild.dataset.mood !== m) setBarys(m, lb);
  }
}

// =========================================================================
// 3. ҚОСЫМША КҮЙІ (STATE) ЖӘНЕ LOCALSTORAGE
// =========================================================================
const STORAGE_KEY = "tildos_v1";

const DEFAULT_STATE = {
  xp: 0,
  coins: 50,
  streak: 1,
  lastActiveDate: new Date().toDateString(),
  hearts: 5,
  completedLessons: [],
  completedDialogues: [],
  savedPhrases: [], // Диалогтан сақталған фразалар
  mistakesBank: [], // Қателескен сұрақтар
  aiChatHistory: [], // AI-көмекші хабарламалары
  hasStreakFreeze: false,
  doubleXpUses: 0,
  dailyQuests: {
    date: new Date().toDateString(),
    xpEarnedToday: 0,
    lessonsToday: 0,
    dialoguesToday: 0
  },
  theme: "light",
  soundEnabled: true,
  // Зиптегі модульдер үшін (Практика, Барыс ИИ, Сөздік, Профиль)
  name: "",
  uiLang: "",        // сәлемдесу экранында таңдалған тіл (ru, en, tr, uz, ky, zh)
  level: "beginner", // beginner | basic | mid
  onboarded: false,
  done: {},
  review: [],
  zphr: [],
  perfect: 0,
  free: 0,
  auto: true,
  learned: [],
  pron: 0,
  best: 0,
  prac: 0
};

let appState = loadState();

// Ойнатқыш күйлері
let activeLesson = null;
let isMistakeReviewMode = false;
let currentQuestionIndex = 0;
let selectedAnswer = null;
let builtWords = [];
let availableWords = [];
let matchSelectedKz = null;
let matchSelectedTr = null;
let matchedCount = 0;
let correctAnswersCount = 0;
let isAnswerChecked = false;

// Диалог тренажёрі күйлері
let dialogueLevel = "beginner";
let activeScenario = null;
let dialogueStepIndex = 0;
let dialogueHistory = [];
let dialogueMistakesCount = 0;
let dialogueHintsUsed = 0;

// Флэш-карточка күйлері
let currentCardIndex = 0;
let combinedVocabList = [];

// Сабақтағы жауап нұсқаларының орысша глоссын таңдалған тілге аударады (тек көрсету үшін; жауап мәні өзгермейді).
let _ruIdx = null;
function locRu(str) {
  const lang = appState.uiLang || "ru";
  if (lang === "ru" || lang === "kk" || typeof dictTr !== "function") return str;
  const nk = x => String(x).toLowerCase().replace(/[.!?…,\s]+$/g, "").trim();
  if (!_ruIdx) {
    _ruIdx = new Map();
    const set = _ruIdx.set.bind(_ruIdx); _ruIdx.set = (k, v) => set(nk(k), v);
    try {
      (typeof CURRICULUM !== "undefined" ? CURRICULUM : []).forEach(u => {
        (u.guidebook ? u.guidebook.phrases : []).forEach(p => _ruIdx.set(p.tr, { kz: p.kz, ru: p.tr }));
        (u.lessons || []).forEach(l => {
          (l.vocab || []).forEach(v => { _ruIdx.set(v.tr, { kz: v.kz, ru: v.tr }); if (v.exTr && v.exKz) _ruIdx.set(v.exTr, { kz: v.exKz, ru: v.exTr }); });
          (l.questions || []).forEach(q => (q.pairs || []).forEach(p => _ruIdx.set(p.tr, { kz: p.kz, ru: p.tr })));
        });
      });
      if (typeof PHR !== "undefined") PHR.forEach(p => _ruIdx.set(p.ru, p));
      if (typeof WORDS !== "undefined") WORDS.forEach(w => _ruIdx.set(w.ru, w));
    } catch (e) {}
  }
  const it = _ruIdx.get(nk(str));
  return it ? dictTr(it, lang) : str;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    const parsed = JSON.parse(raw);
    const today = new Date().toDateString();

    // Күндік тексеру (Streak және Daily Quests)
    if (parsed.lastActiveDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      if (parsed.lastActiveDate === yesterday.toDateString()) {
        parsed.streak = (parsed.streak || 1) + 1;
      } else if (parsed.hasStreakFreeze) {
        parsed.hasStreakFreeze = false; // Freeze қолданылды
      } else {
        parsed.streak = 1;
      }
      parsed.lastActiveDate = today;
      parsed.hearts = 5;
    }

    if (!parsed.dailyQuests || parsed.dailyQuests.date !== today) {
      parsed.dailyQuests = {
        date: today,
        xpEarnedToday: 0,
        lessonsToday: 0,
        dialoguesToday: 0
      };
    }

    return { ...JSON.parse(JSON.stringify(DEFAULT_STATE)), ...parsed };
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}

function saveState() {
  try {
    appState.lastActiveDate = new Date().toDateString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (e) {
    console.error(e);
  }
  updateAllUI();
}

// =========================================================================
// 4. WEB AUDIO API (ДЫБЫС ЭФФЕКТІЛЕРІ) ЖӘНЕ WEB SPEECH API (KK-KZ)
// =========================================================================
let audioCtx = null;

function playSound(type) {
  if (!appState.soundEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;
    if (type === "click") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (type === "correct") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "wrong") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(130, now + 0.22);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (type === "complete") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.1);
      osc.frequency.setValueAtTime(783.99, now + 0.2);
      osc.frequency.setValueAtTime(1046.5, now + 0.3);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.start(now);
      osc.stop(now + 0.55);
    }
  } catch (e) {}
}

// Қазақша мәтінді дыбыстап оқу (батырмалар үшін — «клик» дыбысымен).
// Нақты дауыс таңдау зиптегі speak()/webSpeak() функцияларында (төменде).
function speakKazakh(text) {
  playSound("click");
  if (!("speechSynthesis" in window) && !tts) {
    showToast("Браузер дыбыстауды қолдамайды");
    return;
  }
  speak(text);
}
// =========================================================================
// 5. ТЕМА (LIGHT/DARK), ДЫБЫС ЖӘНЕ НАВИГАЦИЯ
// =========================================================================
function applyTheme() {
  const html = document.documentElement;
  const isDark = appState.theme === "dark";
  if (isDark) {
    html.classList.add("dark");
  } else {
    html.classList.remove("dark");
  }
  const icon = isDark ? "" : "";
  const label = isDark ? "Күндізгі" : "Түнгі";
  const dIcon = document.getElementById("theme-icon-desk");
  const dLabel = document.getElementById("theme-label-desk");
  const mIcon = document.getElementById("theme-icon-mob");
  if (dIcon) dIcon.textContent = icon;
  if (dLabel) dLabel.textContent = label;
  if (mIcon) mIcon.textContent = icon;
}

function toggleTheme() {
  playSound("click");
  appState.theme = appState.theme === "dark" ? "light" : "dark";
  saveState();
  applyTheme();
  requestAnimationFrame(drawPathLines);
}

function toggleSound() {
  appState.soundEnabled = !appState.soundEnabled;
  saveState();
  if (appState.soundEnabled) playSound("click");
}

let currentTab = "learn";
function switchTab(tabName) {
  playSound("click");
  const target = document.getElementById(`tab-${tabName}`);
  if (!target) return;
  document.querySelectorAll(".tab-content").forEach(sec => sec.classList.add("hidden"));
  target.classList.remove("hidden");
  currentTab = tabName;

  // Desktop nav active state
  document.querySelectorAll(".nav-btn-desk").forEach(btn => {
    btn.classList.remove("bg-blue-50", "dark:bg-slate-800", "text-duoBlue", "border-duoBlue/40");
    btn.classList.add("text-duoTextLight", "dark:text-slate-400");
  });
  const deskBtn = document.getElementById(`nav-desk-${tabName}`);
  if (deskBtn && deskBtn.classList.contains("nav-btn-desk")) {
    deskBtn.classList.add("bg-blue-50", "dark:bg-slate-800", "text-duoBlue", "border-duoBlue/40");
    deskBtn.classList.remove("text-duoTextLight", "dark:text-slate-400");
  }
  document.getElementById("nav-desk-ai").classList.toggle("is-active", tabName === "ai");

  // Mobile nav active state (ортадағы Барыс ИИ бөлек)
  document.querySelectorAll(".nav-btn-mob:not(.mob-ai)").forEach(btn => {
    btn.classList.remove("text-duoBlue", "bg-blue-50", "dark:bg-slate-800");
    btn.classList.add("text-duoTextLight", "dark:text-slate-400");
  });
  const mobBtn = document.getElementById(`nav-mob-${tabName}`);
  if (mobBtn && !mobBtn.classList.contains("mob-ai")) {
    mobBtn.classList.add("text-duoBlue", "bg-blue-50", "dark:bg-slate-800");
    mobBtn.classList.remove("text-duoTextLight", "dark:text-slate-400");
  }
  document.getElementById("nav-mob-ai").classList.toggle("is-active", tabName === "ai");

  if (tabName === "learn") requestAnimationFrame(drawPathLines);
  if (tabName === "prak") renderPrak();
  if (tabName === "sozdik") renderPhr();
  if (tabName === "profile") renderProf();
  if (tabName === "ai") { renderStrip(); if (!C) startChat("free"); else rerenderChat(); }
  window.scrollTo(0, 0);
}

function updateAllUI() {
  barysSay();
  document.querySelectorAll(".stat-xp").forEach(el => el.textContent = appState.xp);
  document.querySelectorAll(".stat-coins").forEach(el => el.textContent = appState.coins);
  document.querySelectorAll(".stat-streak").forEach(el => el.textContent = appState.streak);
  document.querySelectorAll(".stat-hearts").forEach(el => el.textContent = appState.hearts);

  const sIcon = document.getElementById("sound-icon-desk");
  if (sIcon) sIcon.innerHTML = appState.soundEnabled ? "<i class=ico-speaker></i>" : "<i class=ico-speaker style=opacity:.35></i>";

  // Күшейткіштер белгілері
  document.getElementById("double-xp-badge").classList.toggle("hidden", appState.doubleXpUses <= 0);
  document.getElementById("freeze-badge").classList.toggle("hidden", !appState.hasStreakFreeze);

  // Жүректер ескертуі
  document.getElementById("low-hearts-banner").classList.toggle("hidden", appState.hearts > 1);

  // Сөздіктегі қайталау + сабақ қателері саны бейджі
  const mCount = appState.mistakesBank.length + (appState.review || []).length;
  const navBadge = document.getElementById("nav-mistakes-badge");
  if (mCount > 0) {
    navBadge.textContent = mCount;
    navBadge.classList.remove("hidden");
  } else {
    navBadge.classList.add("hidden");
  }

  renderLearningPath();
  renderDailyQuests();
  updateShopUI();
  updateLeagueMini();
}

// =========================================================================
// 6. ОҚУ ЖОЛЫ (LEARNING PATH) ЖӘНЕ GUIDEBOOK
// =========================================================================
function getAllLessonsFlat() {
  const list = [];
  CURRICULUM.forEach(u => u.lessons.forEach(l => list.push({ ...l, unit: u })));
  return list;
}

function renderLearningPath() {
  const container = document.getElementById("learning-path-container");
  container.innerHTML = "";

  const allLessons = getAllLessonsFlat();
  let firstUncompleted = allLessons.findIndex(l => !appState.completedLessons.includes(l.id));
  if (firstUncompleted === -1) firstUncompleted = allLessons.length;

  let globalIdx = 0;

  CURRICULUM.forEach(unit => {
    const themes = {
      green: { bg: "bg-duoGreen", shadow: "shadow-[0_5px_0_#1F5FCC]", sub: "text-sky-100", node: "bg-duoGreen shadow-[0_6px_0_#1F5FCC]" },
      blue: { bg: "bg-duoBlue", shadow: "shadow-[0_5px_0_#2B86E8]", sub: "text-blue-100", node: "bg-duoBlue shadow-[0_6px_0_#2B86E8]" },
      purple: { bg: "bg-duoPurple", shadow: "shadow-[0_5px_0_#2B55B8]", sub: "text-blue-100", node: "bg-duoPurple shadow-[0_6px_0_#2B55B8]" },
      teal: { bg: "bg-duoTeal", shadow: "shadow-[0_5px_0_#1E94D6]", sub: "text-sky-50", node: "bg-duoTeal shadow-[0_6px_0_#1E94D6]" }
    };
    const t = themes[unit.color] || themes.green;

    const unitDiv = document.createElement("div");
    unitDiv.className = "space-y-6";

    // Unit Header + Guidebook батырмасы
    unitDiv.innerHTML = `
      <div class="${t.bg} ${t.shadow} rounded-3xl p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span class="text-xs font-extrabold ${t.sub}">${unit.unitNumber}</span>
          <h2 class="text-xl font-black mt-0.5">${unit.title}</h2>
          <p class="text-xs font-bold ${t.sub} mt-1">${unit.description}</p>
        </div>
        <button onclick="openGuidebook(${unit.unitId})" class="btn-3d bg-white/20 hover:bg-white/30 border-2 border-white/40 px-4 py-2.5 rounded-2xl font-extrabold text-xs flex items-center gap-2 shrink-0 self-start sm:self-center">
          <span></span>
          <span>Ережелер</span>
        </button>
      </div>
    `;

    // Сабақтар картадағыдай ирек жолмен орналасады; арасы нүктелі сызықпен қосылады
    const nodesCol = document.createElement("div");
    nodesCol.className = "path-col relative flex flex-col items-center gap-9 py-4";
    const pathSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    pathSvg.setAttribute("class", "path-svg absolute inset-0 w-full h-full pointer-events-none");
    nodesCol.appendChild(pathSvg);
    const offsets = [0, -62, -20, 52, 62, 10];

    unit.lessons.forEach((lesson, lIdx) => {
      const isCompleted = appState.completedLessons.includes(lesson.id);
      const isCurrent = globalIdx === firstUncompleted;
      const isLocked = !isCompleted && !isCurrent;

      const nodeWrap = document.createElement("div");
      nodeWrap.className = "path-node relative z-10 flex flex-col items-center";
      nodeWrap.style.transform = `translateX(${offsets[lIdx % offsets.length]}px)`;
      nodeWrap.dataset.done = isCompleted ? "1" : "0";

      if (isCurrent) {
        const floatBadge = document.createElement("div");
        floatBadge.className = "animate-float mb-2 px-3.5 py-1 rounded-xl bg-white dark:bg-darkCard border-2 border-duoGray dark:border-darkBorder shadow-sm font-black text-[11px] text-duoGreen z-10";
        floatBadge.textContent = "БАСТАУ";
        nodeWrap.appendChild(floatBadge);
      }

      const btn = document.createElement("button");
      if (isCompleted) {
        btn.className = "lesson-node bg-duoYellow shadow-[0_6px_0_#3B97F0] text-white cursor-pointer";
        btn.innerHTML = `
          <span class="text-3xl">${lesson.icon}</span>
          <span class="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-duoGreen border-2 border-white flex items-center justify-center text-xs font-black">✓</span>
        `;
        btn.onclick = () => openLessonPreview(lesson, unit);
      } else if (isCurrent) {
        btn.className = `lesson-node ${t.node} text-white cursor-pointer ring-8 ring-slate-100 dark:ring-slate-800`;
        btn.innerHTML = `<span class="text-3xl">${lesson.icon}</span>`;
        btn.onclick = () => openLessonPreview(lesson, unit);
      } else {
        btn.className = "lesson-node locked bg-duoGray dark:bg-darkCard shadow-[0_6px_0_#9DB4D3] dark:shadow-[0_6px_0_#25406B] text-duoGrayDark cursor-not-allowed opacity-75";
        btn.innerHTML = `<svg class="w-7 h-7" viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>`;
        btn.onclick = () => {
          playSound("wrong");
          showToast("Алдымен алдыңғы сабақты бітірейік, жарай ма?");
        };
      }

      const lbl = document.createElement("span");
      lbl.className = `mt-2 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-darkBg/80 text-xs font-extrabold text-center max-w-[140px] ${isLocked ? "text-duoTextLight dark:text-slate-500" : ""}`;
      lbl.textContent = lesson.title;

      nodeWrap.appendChild(btn);
      nodeWrap.appendChild(lbl);
      nodesCol.appendChild(nodeWrap);
      globalIdx++;
    });

    unitDiv.appendChild(nodesCol);
    container.appendChild(unitDiv);
  });
  requestAnimationFrame(drawPathLines);
}

// Түйіндер арасына карта сияқты жол сызу: өтілген бөлік — көк, алдағысы — нүктелі сұр
function drawPathLines() {
  document.querySelectorAll(".path-col").forEach(col => {
    const svg = col.querySelector(".path-svg");
    const box = col.getBoundingClientRect();
    if (!box.width) return; // бөлім жасырын болса — кейін сызамыз
    const nodes = [...col.querySelectorAll(".path-node")];
    const pts = nodes.map(n => {
      const r = n.querySelector(".lesson-node").getBoundingClientRect();
      return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, done: n.dataset.done === "1" };
    });
    const dark = document.documentElement.classList.contains("dark");
    let html = "";
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], my = (a.y + b.y) / 2;
      const d = `M${a.x} ${a.y} C${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}`;
      html += a.done
        ? `<path d="${d}" fill="none" stroke="#2E7CF6" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 14" opacity=".9"/>`
        : `<path d="${d}" fill="none" stroke="${dark ? "#25406B" : "#B9CDE8"}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 14"/>`;
    }
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    svg.innerHTML = html;
  });
}
window.addEventListener("resize", () => { clearTimeout(window.__pathT); window.__pathT = setTimeout(drawPathLines, 120); });

function openGuidebook(unitId) {
  playSound("click");
  const unit = CURRICULUM.find(u => u.unitId === unitId);
  if (!unit) return;
  document.getElementById("gb-unit-tag").textContent = `${unit.unitNumber} • АНЫҚТАМАЛЫҚ`;
  document.getElementById("gb-title").textContent = unit.title;

  const content = document.getElementById("gb-content");
  content.innerHTML = `
    <div class="space-y-3">
      <h4 class="font-black text-duoBlue text-xs">Грамматикалық ережелер</h4>
      ${unit.guidebook.rules.map(r => `
        <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-duoGray dark:border-darkBorder">
          <div class="font-black mb-1">${r.title}</div>
          <p class="text-xs font-semibold text-duoTextLight dark:text-slate-300 leading-relaxed">${r.text}</p>
        </div>
      `).join("")}
    </div>
    <div class="space-y-2.5 pt-2">
      <h4 class="font-black text-duoGreen text-xs">Негізгі сөз тіркестері</h4>
      ${unit.guidebook.phrases.map(p => `
        <div class="p-3 rounded-2xl border border-duoGray dark:border-darkBorder flex items-center justify-between gap-2">
          <div>
            <div class="font-extrabold" data-i18n-skip>${p.kz}</div>
            <div class="text-xs font-semibold text-duoTextLight dark:text-slate-400">${typeof dictTr === "function" ? dictTr({ kz: p.kz, ru: p.tr }, appState.uiLang || "ru") : p.tr}</div>
          </div>
          <button onclick="speakKazakh('${p.kz.replace(/'/g, "\\'")}')" class="btn-3d btn-blue p-2 rounded-xl text-xs"><i class=ico-speaker></i></button>
        </div>
      `).join("")}
    </div>
  `;
  document.getElementById("guidebook-modal").classList.remove("hidden");
}

function closeGuidebook() {
  playSound("click");
  document.getElementById("guidebook-modal").classList.add("hidden");
}

// =========================================================================
// 7. КҮНДЕЛІКТІ 3 КВЕСТ (DAILY QUESTS)
// =========================================================================
function renderDailyQuests() {
  const dq = appState.dailyQuests;
  const quests = [
    { icon: "★", title: "Бүгін 30 XP жинаңыз", current: Math.min(dq.xpEarnedToday, 30), target: 30 },
    { icon: "★", title: "1 сабақты сәтті аяқтаңыз", current: Math.min(dq.lessonsToday, 1), target: 1 },
    { icon: "★", title: "1 тұрмыстық диалог өтіңіз", current: Math.min(dq.dialoguesToday, 1), target: 1 }
  ];

  const container = document.getElementById("daily-quests-container");
  container.innerHTML = quests.map(q => {
    const pct = Math.round((q.current / q.target) * 100);
    const done = q.current >= q.target;
    return `
      <div class="space-y-1.5">
        <div class="flex items-center justify-between text-xs font-extrabold">
          <span class="flex items-center gap-1.5"><span>${q.icon}</span> ${q.title}</span>
          <span class="${done ? 'text-duoGreen' : 'text-duoTextLight'}">${q.current}/${q.target} ${done ? '✓' : ''}</span>
        </div>
        <div class="h-3 bg-duoGray dark:bg-slate-800 rounded-full overflow-hidden">
          <div class="h-full ${done ? 'bg-duoGreen' : 'bg-duoYellow'} rounded-full transition-all duration-300" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  }).join("");
}

// =========================================================================
// 8. ИНТЕРАКТИВТІ ЖАТТЫҒУ ОЙНАТҚЫШЫ (5 ТҮРЛІ МЕХАНИКА)
// =========================================================================
function openLessonPreview(lesson, unit) {
  playSound("click");
  activeLesson = lesson;
  isMistakeReviewMode = false;
  document.getElementById("modal-lesson-icon").textContent = lesson.icon;
  document.getElementById("modal-unit-badge").textContent = `${unit.unitNumber} • ${lesson.questions.length} ТАПСЫРМА`;
  document.getElementById("modal-lesson-title").textContent = lesson.title;
  document.getElementById("modal-lesson-desc").textContent = lesson.desc;
  document.getElementById("lesson-preview-modal").classList.remove("hidden");
}

function closeLessonModal() {
  playSound("click");
  document.getElementById("lesson-preview-modal").classList.add("hidden");
}

function startCurrentLesson() {
  if (appState.hearts <= 0) {
    closeLessonModal();
    showToast("Ой, жүрекшелерің таусылды! Дүкенге барып толтырайық");
    switchTab("shop");
    return;
  }

  playSound("click");
  closeLessonModal();
  currentQuestionIndex = 0;
  correctAnswersCount = 0;
  isAnswerChecked = false;

  document.getElementById("lesson-player").classList.remove("hidden");
  document.getElementById("player-hearts-count").textContent = appState.hearts;
  renderQuestion();
}

function startMistakesReviewLesson() {
  if (appState.mistakesBank.length === 0) return;
  activeLesson = {
    id: "mistakes_review",
    title: "Қателерді пысықтау",
    xpReward: 15,
    questions: [...appState.mistakesBank]
  };
  isMistakeReviewMode = true;
  currentQuestionIndex = 0;
  correctAnswersCount = 0;
  isAnswerChecked = false;

  document.getElementById("lesson-player").classList.remove("hidden");
  document.getElementById("player-hearts-count").textContent = appState.hearts;
  renderQuestion();
}

function speakCurrentQuestionAudio() {
  const q = activeLesson.questions[currentQuestionIndex];
  if (q && q.audioText) speakKazakh(q.audioText);
}

function renderQuestion() {
  const q = activeLesson.questions[currentQuestionIndex];
  const total = activeLesson.questions.length;

  document.getElementById("lesson-progress-bar").style.width = `${Math.round((currentQuestionIndex / total) * 100)}%`;
  document.getElementById("player-mascot-container").innerHTML = barysImg(BARYS_BY_TASK[q.type] || "salem", "barys-tap");

  selectedAnswer = null;
  builtWords = [];
  matchSelectedKz = null;
  matchSelectedTr = null;
  matchedCount = 0;
  isAnswerChecked = false;

  const footer = document.getElementById("lesson-footer");
  footer.className = "border-t-2 border-duoGray dark:border-darkBorder bg-white dark:bg-darkBg transition-colors duration-200";
  document.getElementById("feedback-box").classList.add("hidden");
  document.getElementById("footer-placeholder").classList.remove("hidden");

  const btnCheck = document.getElementById("btn-check-answer");
  const btnNext = document.getElementById("btn-next-question");
  btnCheck.classList.remove("hidden");
  btnCheck.disabled = true;
  btnNext.classList.add("hidden");

  const typeLabel = document.getElementById("q-type-label");
  const promptText = document.getElementById("q-prompt-text");
  const audioBtn = document.getElementById("q-audio-btn");
  const area = document.getElementById("q-interactive-area");
  area.innerHTML = "";
  promptText.textContent = q.prompt;

  if (q.audioText) {
    audioBtn.classList.remove("hidden");
    if (q.type === "listen") setTimeout(() => speakKazakh(q.audioText), 250);
  } else {
    audioBtn.classList.add("hidden");
  }

  // 1. Нұсқа таңдау (choice) немесе Тыңдау (listen)
  if (q.type === "choice" || q.type === "listen") {
    typeLabel.textContent = q.type === "listen" ? "Тыңдау және таңдау" : "Дұрыс аудармасын таңдаңыз";
    const grid = document.createElement("div");
    grid.className = "grid grid-cols-1 sm:grid-cols-2 gap-3";
    q.options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.className = "option-tile btn-3d btn-white p-4 rounded-2xl text-left font-extrabold text-sm sm:text-base flex items-center gap-3";
      btn.innerHTML = `<span class="w-7 h-7 rounded-lg border-2 border-duoGray dark:border-darkBorder flex items-center justify-center text-xs font-black shrink-0">${i + 1}</span><span>${locRu(opt)}</span>`;
      btn.onclick = () => {
        if (isAnswerChecked) return;
        playSound("click");
        document.querySelectorAll(".option-tile").forEach(b => b.classList.remove("selected"));
        btn.classList.add("selected");
        selectedAnswer = opt;
        btnCheck.disabled = false;
      };
      grid.appendChild(btn);
    });
    area.appendChild(grid);
  }

  // 2. Сөздерден сөйлем құрастыру (Word Bank - build)
  else if (q.type === "build") {
    typeLabel.textContent = "Сөз плиткаларынан сөйлем құрастырыңыз";
    availableWords = q.words.map((w, idx) => ({ id: idx, word: w, used: false }));
    area.innerHTML = `
      <div id="sentence-dropzone" class="min-h-[72px] border-2 border-dashed border-duoGrayDark dark:border-darkBorder bg-slate-50 dark:bg-darkCard rounded-2xl p-3 mb-5 flex flex-wrap gap-2 items-center"></div>
      <div id="sentence-wordbank" class="flex flex-wrap justify-center gap-2.5"></div>
    `;
    renderSentenceBuilder();
  }

  // 3. Грамматикалық конструктор (Үндестік заңы - grammar)
  else if (q.type === "grammar") {
    typeLabel.textContent = "Грамматикалық конструктор (Үндестік заңы)";
    const grid = document.createElement("div");
    grid.className = "grid grid-cols-2 sm:grid-cols-4 gap-3";
    q.options.forEach(opt => {
      const btn = document.createElement("button");
      btn.className = "option-tile btn-3d btn-white py-4 px-3 rounded-2xl text-center font-black text-lg";
      btn.textContent = opt;
      btn.onclick = () => {
        if (isAnswerChecked) return;
        playSound("click");
        document.querySelectorAll(".option-tile").forEach(b => b.classList.remove("selected"));
        btn.classList.add("selected");
        selectedAnswer = opt;
        btnCheck.disabled = false;
      };
      grid.appendChild(btn);
    });
    area.appendChild(grid);
  }

  // 5. Аударып жазу (type) және Тыңдап жазу (dictation) — қазақ әріптері пернетақтасымен
  else if (q.type === "type" || q.type === "dictation") {
    typeLabel.textContent = q.type === "type" ? "Аударма • жазу" : "Диктант";
    area.innerHTML = `
      ${q.type === "dictation" ? `<div class="flex justify-center items-end gap-3 mb-5">
        <button id="dict-play" class="btn-3d btn-blue w-24 h-24 rounded-3xl flex items-center justify-center" title="Тыңдау"><svg class="w-12 h-12"><use href="#spk"/></svg></button>
        <button id="dict-slow" class="btn-3d btn-white w-16 h-16 rounded-2xl text-[11px] font-black">Баяу</button></div>` : ""}
      <textarea id="type-input" rows="3" autocomplete="off" spellcheck="false" placeholder="Қазақша жазыңыз…"
        class="w-full px-4 py-3 rounded-2xl border-2 border-duoGray dark:border-darkBorder bg-white dark:bg-darkCard font-bold text-base resize-none focus:outline-none focus:border-duoBlue"></textarea>
      <div class="flex flex-wrap gap-2 mt-3">${"әғқңөұүһі".split("").map(ch => `<button class="kzk btn-3d btn-white w-10 h-10 rounded-xl font-black text-base">${ch}</button>`).join("")}</div>`;
    const inp = document.getElementById("type-input");
    const sync = () => { selectedAnswer = inp.value; btnCheck.disabled = !inp.value.trim(); };
    inp.addEventListener("input", sync);
    inp.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!btnCheck.disabled && !isAnswerChecked) checkAnswer(); } });
    area.querySelectorAll(".kzk").forEach(k => k.onclick = () => {
      if (isAnswerChecked) return;
      const a = inp.selectionStart ?? inp.value.length, b = inp.selectionEnd ?? a;
      inp.value = inp.value.slice(0, a) + k.textContent + inp.value.slice(b);
      inp.focus(); inp.setSelectionRange(a + 1, a + 1); sync();
    });
    if (q.type === "dictation") {
      document.getElementById("dict-play").onclick = () => speak(q.audioText);
      document.getElementById("dict-slow").onclick = () => speak(q.audioText, .6);
      setTimeout(() => speak(q.audioText), 300);
    }
    setTimeout(() => inp.focus(), 50);
  }

  // 6. Сөйлемді толықтыру (fill)
  else if (q.type === "fill") {
    typeLabel.textContent = "Бос орын";
    const parts = q.sentence.split("___");
    area.innerHTML = `
      <div class="p-5 rounded-2xl bg-white dark:bg-darkCard border-2 border-duoGray dark:border-darkBorder mb-5 text-center">
        <div class="text-xl sm:text-2xl font-black leading-relaxed">${parts[0]}<span id="fill-blank" class="inline-block min-w-[90px] mx-1 px-2 border-b-4 border-dashed border-duoBlue text-duoBlue">&nbsp;</span>${parts[1] || ""}</div>
        ${q.translation ? `<div class="text-xs font-semibold text-duoTextLight dark:text-slate-400 mt-2">${q.translation}</div>` : ""}
      </div>
      <div id="fill-opts" class="grid grid-cols-2 gap-3"></div>`;
    const wrap = document.getElementById("fill-opts");
    q.options.forEach(opt => {
      const btn = document.createElement("button");
      btn.className = "option-tile btn-3d btn-white py-3.5 px-3 rounded-2xl text-center font-black text-base";
      btn.textContent = opt;
      btn.onclick = () => {
        if (isAnswerChecked) return;
        playSound("click");
        document.querySelectorAll(".option-tile").forEach(b => b.classList.remove("selected"));
        btn.classList.add("selected");
        selectedAnswer = opt;
        document.getElementById("fill-blank").textContent = opt;
        btnCheck.disabled = false;
      };
      wrap.appendChild(btn);
    });
  }

  // 7. Дауыстап айту (speak)
  else if (q.type === "speak") {
    typeLabel.textContent = "Айтылым";
    const hasMic = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    area.innerHTML = `
      <div class="p-5 rounded-3xl bg-white dark:bg-darkCard border-2 border-duoGray dark:border-darkBorder text-center">
        <div id="spk-words" class="text-2xl font-black leading-snug flex flex-wrap justify-center gap-x-2 gap-y-1">${q.answer.split(" ").map(w => `<span class="px-1 rounded-lg transition-colors">${w}</span>`).join("")}</div>
        ${q.translation ? `<div class="text-xs font-semibold text-duoTextLight dark:text-slate-400 mt-1.5">${q.translation}</div>` : ""}
        <div class="flex justify-center items-center gap-4 mt-5">
          <button id="spk-listen" class="btn-3d btn-white w-14 h-14 rounded-2xl flex items-center justify-center" title="Тыңдау"><svg class="w-7 h-7 text-duoBlue"><use href="#spk"/></svg></button>
          ${hasMic ? `<button id="spk-mic" class="btn-3d btn-blue w-20 h-20 rounded-full flex items-center justify-center" title="Айту"><svg class="w-9 h-9"><use href="#micI"/></svg></button>` : ""}
        </div>
        <div id="spk-meter" class="text-2xl font-black mt-3 min-h-[2rem]"></div>
        <div id="spk-status" class="text-xs font-bold text-duoTextLight dark:text-slate-400">${hasMic ? "Микрофонды басып, сөйлемді айтыңыз" : "Микрофон жоқ: тыңдап, дауыстап қайталаңыз"}</div>
        <button id="spk-skip" class="mt-3 text-xs font-extrabold text-duoBlue hover:underline">${hasMic ? "Қазір айта алмаймын" : "Мен айттым"}</button>
      </div>`;
    document.getElementById("spk-listen").onclick = () => speak(q.answer);
    document.getElementById("spk-skip").onclick = () => {
      if (isAnswerChecked) return;
      stopLessonRec(); q._self = true; selectedAnswer = 100; btnCheck.disabled = false; checkAnswer();
    };
    if (hasMic) document.getElementById("spk-mic").onclick = () => startLessonRec(q);
  }

  // 4. Жұптарды сәйкестендіру (Matching Pairs - match)
  else if (q.type === "match") {
    typeLabel.textContent = "Жұптарды сәйкестендіріңіз (Қазақша ↔ Орысша)";
    btnCheck.classList.add("hidden"); // Автоматты тексеріледі

    const kzItems = [...q.pairs].sort(() => Math.random() - 0.5);
    const trItems = [...q.pairs].sort(() => Math.random() - 0.5);

    const cols = document.createElement("div");
    cols.className = "grid grid-cols-2 gap-4";
    const leftCol = document.createElement("div");
    leftCol.className = "space-y-2.5";
    const rightCol = document.createElement("div");
    rightCol.className = "space-y-2.5";

    kzItems.forEach(pair => {
      const b = document.createElement("button");
      b.className = "match-kz btn-3d btn-white w-full py-3 px-3 rounded-2xl font-extrabold text-sm text-center";
      b.textContent = pair.kz;
      b.dataset.val = pair.kz;
      b.onclick = () => handleMatchClick("kz", pair.kz, b);
      leftCol.appendChild(b);
    });

    trItems.forEach(pair => {
      const b = document.createElement("button");
      b.className = "match-tr btn-3d btn-white w-full py-3 px-3 rounded-2xl font-extrabold text-sm text-center";
      b.textContent = locRu(pair.tr);
      b.dataset.val = pair.kz; // Салыстыру кілті ретінде kz мәнін сақтаймыз
      b.onclick = () => handleMatchClick("tr", pair.kz, b);
      rightCol.appendChild(b);
    });

    cols.appendChild(leftCol);
    cols.appendChild(rightCol);
    area.appendChild(cols);
  }
}

// Сабақтағы «Дауыстап айту» тапсырмасы үшін микрофон
let lessonRec = null;
function stopLessonRec() { try { lessonRec && lessonRec.stop(); } catch (e) {} lessonRec = null; }
function startLessonRec(q) {
  if (isAnswerChecked) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = document.getElementById("spk-mic"), st = document.getElementById("spk-status");
  if (lessonRec) { stopLessonRec(); return; }
  try {
    lessonRec = new SR(); lessonRec.lang = "kk-KZ"; lessonRec.interimResults = true; lessonRec.continuous = false;
    mic.classList.add("mic-recording"); st.textContent = "Тыңдап тұрмын…";
    let heard = "";
    lessonRec.onresult = e => { heard = [...e.results].map(r => r[0].transcript).join(" "); st.textContent = "«" + heard + "»"; };
    lessonRec.onerror = ev => { st.textContent = ev.error === "not-allowed" ? "Микрофонға рұқсат жоқ — «Қазір айта алмаймын» басыңыз" : "Анық естімедім, қайта айтып көр"; };
    lessonRec.onend = () => {
      mic.classList.remove("mic-recording"); lessonRec = null;
      if (!heard || isAnswerChecked) return;
      const r = wordScore(q.answer, heard);
      document.querySelectorAll("#spk-words span").forEach((s, i) => s.className = "px-1 rounded-lg " + (r.hit[i] ? "bg-sky-100 text-duoGreenDark dark:bg-sky-900/50" : "bg-indigo-100 text-duoRedDark dark:bg-indigo-900/50"));
      const m = document.getElementById("spk-meter"); m.textContent = r.pct + "%"; m.style.color = r.pct >= 60 ? "#2E7CF6" : "#4F5BD5";
      selectedAnswer = r.pct; document.getElementById("btn-check-answer").disabled = false;
    };
    lessonRec.start();
  } catch (e) { st.textContent = "Микрофон қосылмады — «Қазір айта алмаймын» басыңыз"; lessonRec = null; mic.classList.remove("mic-recording"); }
}

// Жазбаша жауапты салыстыру: тыныс белгілері мен бас әріп ескерілмейді
const normAns = s => String(s || "").toLowerCase().replace(/[.,!?«»"“”—–\-:;()]/g, " ").replace(/\s+/g, " ").trim();
const foldKz = s => normAns(s).replace(/ә/g, "а").replace(/ғ/g, "г").replace(/қ/g, "к").replace(/ң/g, "н").replace(/ө/g, "о").replace(/[ұү]/g, "у").replace(/һ/g, "х").replace(/і/g, "и");

function handleMatchClick(side, keyVal, btnEl) {
  if (isAnswerChecked) return;
  playSound("click");

  if (side === "kz") {
    document.querySelectorAll(".match-kz").forEach(el => el.classList.remove("selected"));
    btnEl.classList.add("selected");
    matchSelectedKz = { key: keyVal, el: btnEl };
  } else {
    document.querySelectorAll(".match-tr").forEach(el => el.classList.remove("selected"));
    btnEl.classList.add("selected");
    matchSelectedTr = { key: keyVal, el: btnEl };
  }

  if (matchSelectedKz && matchSelectedTr) {
    const q = activeLesson.questions[currentQuestionIndex];
    if (matchSelectedKz.key === matchSelectedTr.key) {
      playSound("correct");
      matchSelectedKz.el.classList.remove("selected");
      matchSelectedTr.el.classList.remove("selected");
      matchSelectedKz.el.classList.add("matched");
      matchSelectedTr.el.classList.add("matched");
      matchedCount++;
      matchSelectedKz = null;
      matchSelectedTr = null;

      if (matchedCount === q.pairs.length) {
        isAnswerChecked = true;
        correctAnswersCount++;
        showFeedbackBanner(true, "Барлық жұптар дұрыс табылды!", q.explanation);
      }
    } else {
      playSound("wrong");
      matchSelectedKz.el.classList.add("animate-shake");
      matchSelectedTr.el.classList.add("animate-shake");
      const kEl = matchSelectedKz.el;
      const tEl = matchSelectedTr.el;
      setTimeout(() => {
        kEl.classList.remove("selected", "animate-shake");
        tEl.classList.remove("selected", "animate-shake");
      }, 400);
      matchSelectedKz = null;
      matchSelectedTr = null;
    }
  }
}

function renderSentenceBuilder() {
  const dropZone = document.getElementById("sentence-dropzone");
  const wordBank = document.getElementById("sentence-wordbank");
  const btnCheck = document.getElementById("btn-check-answer");
  if (!dropZone || !wordBank) return;

  dropZone.innerHTML = "";
  if (builtWords.length === 0) {
    dropZone.innerHTML = `<span class="text-xs font-bold text-duoTextLight dark:text-slate-400 px-2">Төмендегі сөздерді басып осында жинаңыз...</span>`;
    btnCheck.disabled = true;
  } else {
    btnCheck.disabled = false;
    builtWords.forEach((item, idx) => {
      const tile = document.createElement("button");
      tile.className = "btn-3d btn-white px-3.5 py-2 rounded-xl font-extrabold text-sm";
      tile.textContent = item.word;
      tile.onclick = () => {
        if (isAnswerChecked) return;
        playSound("click");
        builtWords.splice(idx, 1);
        const orig = availableWords.find(w => w.id === item.id);
        if (orig) orig.used = false;
        renderSentenceBuilder();
      };
      dropZone.appendChild(tile);
    });
  }

  wordBank.innerHTML = "";
  availableWords.forEach(item => {
    const tile = document.createElement("button");
    if (item.used) {
      tile.className = "px-3.5 py-2 rounded-xl font-extrabold text-sm bg-duoGray dark:bg-slate-800 text-transparent cursor-default";
      tile.textContent = item.word;
      tile.disabled = true;
    } else {
      tile.className = "btn-3d btn-white px-3.5 py-2 rounded-xl font-extrabold text-sm";
      tile.textContent = item.word;
      tile.onclick = () => {
        if (isAnswerChecked) return;
        playSound("click");
        item.used = true;
        builtWords.push(item);
        renderSentenceBuilder();
      };
    }
    wordBank.appendChild(tile);
  });
}

function checkAnswer() {
  if (isAnswerChecked) return;
  isAnswerChecked = true;

  const q = activeLesson.questions[currentQuestionIndex];
  let isCorrect = false;

  let letterHint = "";
  if (q.type === "choice" || q.type === "listen" || q.type === "grammar" || q.type === "fill") {
    isCorrect = selectedAnswer === q.answer;
  } else if (q.type === "build") {
    isCorrect = JSON.stringify(builtWords.map(w => w.word)) === JSON.stringify(q.answer);
  } else if (q.type === "type" || q.type === "dictation") {
    const answers = q.answers || [q.answer];
    isCorrect = answers.some(a => normAns(a) === normAns(selectedAnswer));
    if (!isCorrect && answers.some(a => foldKz(a) === foldKz(selectedAnswer))) {
      isCorrect = true; // мағынасы дұрыс, тек қазақ әріптері түсіп қалған
      letterHint = "Қазақ әріптеріне назар аудар: «" + answers[0] + "». ";
    }
    const ti = document.getElementById("type-input"); if (ti) ti.disabled = true;
  } else if (q.type === "speak") {
    stopLessonRec();
    isCorrect = !!q._self || Number(selectedAnswer) >= 60;
    const selfMode = !!q._self; delete q._self;
    if (selfMode) { correctAnswersCount++; showFeedbackBanner(true, "Жарайды, кейін айтып көрейік!", q.explanation); return; }
  }

  if (isCorrect) {
    correctAnswersCount++;
    // Егер қателерді қайталау режимінде дұрыс шешсе, қателер қорынан өшіреміз
    if (isMistakeReviewMode) {
      appState.mistakesBank = appState.mistakesBank.filter(m => m.prompt !== q.prompt);
      saveState();
    }
    showFeedbackBanner(true, pickOne(["Ура! Дұрыс болды!","Жарайсың, досым! Қуанып кеттім!","Вау, қандай ақылдысың!","Тамаша! Мен сенімен мақтанамын!"]), letterHint + q.explanation);
    if (q.type === "dictation" || q.type === "type" || q.type === "fill") setTimeout(() => speak(q.type === "fill" ? q.sentence.replace("___", q.answer) : (q.answers || [q.answer])[0]), 250);
  } else {
    // Қателер қорына сақтау
    if (!appState.mistakesBank.some(m => m.prompt === q.prompt)) {
      appState.mistakesBank.push(q);
    }
    appState.hearts = Math.max(0, appState.hearts - 1);
    saveState();

    document.getElementById("player-hearts-count").textContent = appState.hearts;
    const hIcon = document.getElementById("player-heart-icon");
    hIcon.classList.add("animate-shake");
    setTimeout(() => hIcon.classList.remove("animate-shake"), 500);

    const rightStr = q.answers ? q.answers[0] : Array.isArray(q.answer) ? q.answer.join(" ") : q.answer;
    showFeedbackBanner(false, pickOne(["Ештеңе етпейді, жаным. Қайта көрейік!","Ой, дәл болмады. Қорықпа, мен жаныңдамын!","Қателесу — үйренудің бір жолы. Бірге үйренейік!"]), "Дұрыс жауабы: " + rightStr + ". " + q.explanation);
  }
}

function showFeedbackBanner(isCorrect, title, explanation) {
  const footer = document.getElementById("lesson-footer");
  const fBox = document.getElementById("feedback-box");
  const fIcon = document.getElementById("feedback-icon");
  const fTitle = document.getElementById("feedback-title");
  const fExp = document.getElementById("feedback-explanation");
  const btnCheck = document.getElementById("btn-check-answer");
  const btnNext = document.getElementById("btn-next-question");

  document.getElementById("footer-placeholder").classList.add("hidden");
  fBox.classList.remove("hidden");
  btnCheck.classList.add("hidden");
  btnNext.classList.remove("hidden");

  if (isCorrect) {
    playSound("correct");
    setBarys("quanysh", document.getElementById("player-mascot-container"));
    footer.className = "border-t-2 border-sky-300 bg-sky-100 dark:bg-sky-950/70 text-duoGreenDark dark:text-sky-300";
    fIcon.className = "w-11 h-11 rounded-full flex items-center justify-center text-xl font-black shrink-0 bg-duoGreen text-white";
    fIcon.textContent = "✓";
    btnNext.className = "btn-3d btn-green w-full sm:w-44 py-3.5 rounded-2xl font-extrabold text-sm";
  } else {
    playSound("wrong");
    setBarys("mungaiu", document.getElementById("player-mascot-container"));
    footer.className = "border-t-2 border-indigo-300 bg-indigo-100 dark:bg-indigo-950/70 text-duoRedDark dark:text-indigo-300";
    fIcon.className = "w-11 h-11 rounded-full flex items-center justify-center text-xl font-black shrink-0 bg-duoRed text-white";
    fIcon.textContent = "✕";
    btnNext.className = "btn-3d btn-red w-full sm:w-44 py-3.5 rounded-2xl font-extrabold text-sm";
  }

  fTitle.textContent = title;
  fExp.textContent = explanation;
}

function nextQuestion() {
  playSound("click");
  stopLessonRec();
  if (appState.hearts <= 0 && !isMistakeReviewMode) {
    document.getElementById("lesson-player").classList.add("hidden");
    showToast("Ой, жүрекшелерің таусылды! Дүкенге барып толтырайық");
    switchTab("shop");
    return;
  }

  currentQuestionIndex++;
  if (currentQuestionIndex < activeLesson.questions.length) {
    renderQuestion();
  } else {
    completeLesson();
  }
}

function completeLesson() {
  playSound("complete");
  document.getElementById("lesson-progress-bar").style.width = "100%";

  const total = activeLesson.questions.length;
  const accuracy = Math.round((correctAnswersCount / total) * 100);
  let earnedXp = activeLesson.xpReward;
  if (appState.doubleXpUses > 0) {
    earnedXp *= 2;
    appState.doubleXpUses--;
  }
  const earnedCoins = 15;

  appState.xp += earnedXp;
  appState.coins += earnedCoins;
  appState.dailyQuests.xpEarnedToday += earnedXp;
  if (!isMistakeReviewMode) {
    appState.dailyQuests.lessonsToday += 1;
    if (!appState.completedLessons.includes(activeLesson.id)) {
      appState.completedLessons.push(activeLesson.id);
    }
  }
  saveState();

  document.getElementById("complete-mascot-box").innerHTML = barysImg(accuracy === 100 ? "tanqalu" : "quanysh", "barys-tap");
  setTimeout(() => setBarys(accuracy === 100 ? "tanqalu" : "quanysh", document.getElementById("complete-mascot-box")), 250);
  document.getElementById("summary-xp").textContent = `+${earnedXp}`;
  document.getElementById("summary-accuracy").textContent = `${accuracy}%`;
  document.getElementById("summary-coins").textContent = `+${earnedCoins}`;

  document.getElementById("lesson-player").classList.add("hidden");
  document.getElementById("lesson-complete-screen").classList.remove("hidden");
}

function finishAndGoHome() {
  playSound("click");
  document.getElementById("lesson-complete-screen").classList.add("hidden");
  updateAllUI();
  refreshCurrent();
}

function confirmExitLesson() {
  openConfirmModal("Сабақтан шығасыз ба?", "Қазір шықсаңыз, ағымдағы прогресс сақталмайды.", "Шығу", () => {
    closeConfirmModal();
    document.getElementById("lesson-player").classList.add("hidden");
  });
}

// =========================================================================
// 11. ДҮКЕН (SHOP) ЖӘНЕ ЛИГА / ПРОФИЛЬ
// =========================================================================
function updateShopUI() {
  document.getElementById("shop-freeze-owned").classList.toggle("hidden", !appState.hasStreakFreeze);
  document.getElementById("shop-doublexp-owned").classList.toggle("hidden", appState.doubleXpUses <= 0);
}

function buyShopItem(item) {
  if (item === "hearts") {
    if (appState.hearts >= 5) {
      showToast("Жүрекшелерің толы ғой, досым!");
      return;
    }
    if (appState.coins < 30) {
      playSound("wrong");
      showToast("Теңгең жетпей тұр. Сабақ өтіп, теңге жинайық!");
      return;
    }
    playSound("complete");
    appState.coins -= 30;
    appState.hearts = 5;
    saveState();
    showToast("Ура! Жүрекшелерің қайта толды!");
  } else if (item === "freeze") {
    if (appState.hasStreakFreeze) {
      showToast("Серияң қорғалып тұр, уайымдама!");
      return;
    }
    if (appState.coins < 50) {
      playSound("wrong");
      showToast("Теңге жеткіліксіз (50керек)!");
      return;
    }
    playSound("complete");
    appState.coins -= 50;
    appState.hasStreakFreeze = true;
    saveState();
    showToast("Серияңды қорғап қойдым!");
  } else if (item === "doublexp") {
    if (appState.coins < 40) {
      playSound("wrong");
      showToast("Теңге жеткіліксіз (40керек)!");
      return;
    }
    playSound("complete");
    appState.coins -= 40;
    appState.doubleXpUses += 2;
    saveState();
    showToast("Келесі 2 тапсырмада XP екі есе болады!");
  }
}

// Лига деңгейі және боттармен бәсеке (HTML-ден)
function leagueData() {
  let league = { name: "Қола лигасы", icon: "★" };
  if (appState.xp >= 300) league = { name: "Алмас лигасы", icon: "★" };
  else if (appState.xp >= 180) league = { name: "Алтын лигасы", icon: "★" };
  else if (appState.xp >= 80) league = { name: "Күміс лигасы", icon: "★" };
  const competitors = [
    { name: "Аружан К.", xp: 240, isUser: false },
    { name: "Санжар Б.", xp: 165, isUser: false },
    { name: "Мәдина Т.", xp: 95, isUser: false },
    { name: appState.name ? appState.name : "Сен", xp: appState.xp, isUser: true },
    { name: "Әлішер Н.", xp: 45, isUser: false },
    { name: "Дана Е.", xp: 20, isUser: false }
  ].sort((a, b) => b.xp - a.xp);
  return { league, competitors, rank: competitors.findIndex(c => c.isUser) + 1 };
}

function updateLeagueMini() {
  const d = leagueData();
  document.getElementById("mini-league-icon").textContent = d.league.icon;
  document.getElementById("mini-league-name").textContent = d.league.name;
  document.getElementById("mini-league-rank").textContent = `#${d.rank}`;
}

// =========================================================================
// 12. МОДАЛДАР, TOAST ЖӘНЕ RESET
// =========================================================================
function showToast(msg) {
  let t = document.getElementById("ql-toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "ql-toast";
    t.className = "fixed bottom-20 lg:bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-5 py-3 rounded-2xl font-extrabold text-xs sm:text-sm shadow-md z-50 transition-opacity duration-300 text-center";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = "1";
  clearTimeout(t.timer);
  t.timer = setTimeout(() => { t.style.opacity = "0"; }, 2700);
}

function openSettingsModal() {
  playSound("click");
  document.getElementById("ai-status").textContent = zserver
    ? (zmodel ? `✓ Қосулы — модель: ${zmodel}` : "✓ Қосулы")
    : (serverUp ? "Кілт енгізілмеген — демо режим (.env файлын толтырыңыз)" : "Сервер іске қосылмаған — файлды START-WINDOWS.bat арқылы ашыңыз");
  const tb = document.getElementById("ai-test-btn"), tr = document.getElementById("ai-test-res");
  if (tb) { tr.textContent = ""; tb.onclick = async () => {
    tb.disabled = true; tr.textContent = "Claude-пен байланыс тексеріліп жатыр…";
    try { const j = await (await fetch("api/test")).json(); tr.textContent = j.ok ? `✓ Жұмыс істейді! Модель: ${j.model}` : "✕ " + j.detail; }
    catch (e) { tr.textContent = "✕ Сервер іске қосылмаған — қосымшаны START файлы арқылы ашыңыз."; }
    tb.disabled = false;
  }; }
  document.getElementById("settings-modal").classList.remove("hidden");
}

function closeSettingsModal() {
  playSound("click");
  document.getElementById("settings-modal").classList.add("hidden");
}

function openConfirmModal(title, msg, actionTxt, onConfirm) {
  playSound("click");
  document.getElementById("confirm-title").textContent = title;
  document.getElementById("confirm-message").textContent = msg;
  const btn = document.getElementById("confirm-action-btn");
  btn.textContent = actionTxt;
  btn.onclick = onConfirm;
  document.getElementById("custom-confirm-modal").classList.remove("hidden");
}

function closeConfirmModal() {
  playSound("click");
  document.getElementById("custom-confirm-modal").classList.add("hidden");
}


// ---------- АККАУНТТАР: шыққанда прогресс атпен сақталады, қайта кіргенде қайтарылады ----------
const ACCOUNTS_KEY = "tildos_accounts";
const accKey = n => String(n || "").trim().toLowerCase();
function accountsLoad() { try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || {}; } catch (e) { return {}; } }
function accountSnapshot() {
  if (!appState.name) return;
  const all = accountsLoad();
  all[accKey(appState.name)] = JSON.parse(JSON.stringify(appState));
  try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(all)); } catch (e) {}
}
// Аты бойынша сақталған аккаунтты қайтарады (appState-ке жазады). Жоқ болса — null
function accountRestore(name) {
  const snap = accountsLoad()[accKey(name)];
  if (!snap) return null;
  appState = { ...JSON.parse(JSON.stringify(DEFAULT_STATE)), ...snap };
  return appState;
}
function logoutAccount() {
  accountSnapshot();
  const keep = { theme: appState.theme, soundEnabled: appState.soundEnabled };
  localStorage.removeItem(STORAGE_KEY);
  appState = { ...JSON.parse(JSON.stringify(DEFAULT_STATE)), ...keep };
  C = null; L = null;
  const log = document.getElementById("log"); if (log) log.innerHTML = "";
  saveState();
  applyTheme();
  if (typeof localizeAll === "function") localizeAll();
  switchTab("learn");
  if (typeof showOnboarding === "function") showOnboarding();
}
function openLogoutModal() {
  openConfirmModal(
    "Аккаунттан шығасыз ба?",
    "Прогресің осы құрылғыда сақталады. Қайта кіргенде атыңды жазсаң — бәрі қайтады.",
    "Иә, шығу",
    () => { closeConfirmModal(); logoutAccount(); }
  );
}

function openResetModal() {
  openConfirmModal(
    "Прогресті нөлдейсіз бе?",
    "Барлық XP, өтілген сабақтар, диалогтар және сақталған сөздік өшіріледі.",
    "Иә, қайта бастау",
    () => {
      localStorage.removeItem(STORAGE_KEY);
      appState = JSON.parse(JSON.stringify(DEFAULT_STATE));
      C = null; L = null;
      document.getElementById("log").innerHTML = "";
      saveState();
      applyTheme();
      closeConfirmModal();
      switchTab("learn");
      showToast("Бәрін басынан бастадық!");
      if (typeof showOnboarding === "function") showOnboarding();
    }
  );
}

