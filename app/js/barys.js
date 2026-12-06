// =========================================================================
// БАРЫС — реакциялар және анимациялар (TilDos)
//   salem   — сәлем (қарсы алу, айтылым)
//   oilanu  — ойлану (сұрақ, ИИ жауап дайындап жатыр)
//   mungaiu — мұңаю (қате жауап, жүрек азайды)
//   quanysh — қуаныш (дұрыс жауап)
//   tyndau  — тыңдау (аудио, диктант)
//   tanqalu — таңғалу (жаңа деңгей, 100%, марапат)
// =========================================================================
const BARYS_MOODS = ["salem", "oilanu", "mungaiu", "quanysh", "tyndau", "tanqalu"];
const BARYS_SRC = m => `img/barys/barys-${m}.png`;
const BARYS_HEAD = m => `img/barys/head-${m}.png`;

// Ескі көңіл-күй атауларын жаңа реакцияларға аудару
const BARYS_ALIAS = { happy: "salem", idle: "salem", excited: "quanysh", joy: "quanysh", sad: "mungaiu", care: "mungaiu", think: "oilanu", wow: "tanqalu", listen: "tyndau" };
const barysMood = m => BARYS_MOODS.includes(m) ? m : (BARYS_ALIAS[m] || "salem");

// Тапсырма түріне сай реакция
const BARYS_BY_TASK = {
  listen: "tyndau", dictation: "tyndau", speak: "salem",
  choice: "oilanu", build: "oilanu", grammar: "oilanu", fill: "oilanu", type: "oilanu", match: "oilanu",
  // Практикадағы жаттығулар
  mc: "oilanu", tile: "oilanu", pic: "oilanu", pron: "salem", flash: "tanqalu", pairs: "oilanu"
};

// Суреттерді алдын ала жүктеу — ауысқанда жыпылықтамайды
BARYS_MOODS.forEach(m => { const a = new Image(); a.src = BARYS_SRC(m); const b = new Image(); b.src = BARYS_HEAD(m); });

// HTML: толық денелі Барыс (head=true болса — дөңгелек бас суреті)
function barysImg(mood = "salem", cls = "", head = false) {
  const m = barysMood(mood);
  return `<img class="barys-img ${head ? "barys-head" : "barys-body"} bm-${m} ${cls}" data-mood="${m}" src="${head ? BARYS_HEAD(m) : BARYS_SRC(m)}" alt="Барыс" draggable="false">`;
}

// Реакцияны ауыстыру. el — <img> немесе оның контейнері. backAfterMs — кейін «сәлемге» қайту
function setBarys(mood, el, backAfterMs = 0) {
  const img = el && (el.tagName === "IMG" ? el : el.querySelector(".barys-img"));
  if (!img) return;
  const m = barysMood(mood), head = img.classList.contains("barys-head");
  clearTimeout(img.__back);
  if (img.dataset.mood !== m) {
    BARYS_MOODS.forEach(x => img.classList.remove("bm-" + x));
    img.classList.add("bm-" + m);
    img.dataset.mood = m;
    img.src = head ? BARYS_HEAD(m) : BARYS_SRC(m);
  }
  barysAnim(img, [{ scale: .82 }, { scale: 1.1 }, { scale: 1 }], 420);
  if (m === "quanysh" || m === "tanqalu") barysSparkle(img);
  if (backAfterMs) img.__back = setTimeout(() => setBarys("salem", img), backAfterMs);
}

// Web Animations API: CSS-тегі тұрақты қозғалыспен қатар жүреді (scale/translate бөлек қасиеттер)
function barysAnim(img, frames, ms) {
  if (!img.animate || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  try { img.animate(frames, { duration: ms, easing: "cubic-bezier(.34,1.56,.64,1)" }); } catch (e) {}
}

// Қуанғанда/таңғалғанда айналасына жұлдызшалар шашырайды
function barysSparkle(img) {
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = img.getBoundingClientRect();
  if (!r.width || r.width < 40) return;
  for (let i = 0; i < 7; i++) {
    const s = document.createElement("span");
    s.className = "barys-spark";
    const ang = (Math.PI * 2 * i) / 7 + Math.random() * .5, dist = r.width * (.45 + Math.random() * .25);
    s.style.left = (r.left + r.width / 2) + "px";
    s.style.top = (r.top + r.height * .4) + "px";
    s.style.setProperty("--dx", Math.cos(ang) * dist + "px");
    s.style.setProperty("--dy", Math.sin(ang) * dist + "px");
    s.style.animationDelay = (i * 35) + "ms";
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1000);
  }
}

// Барысты басқанда — секіреді және сөз айтады
const BARYS_TAPS = [
  "Сәлем, досым!", "Бірге үйренейік!", "Сен кереметсің!", "Қазақша сөйлейік!",
  "Мен сені күттім!", "Тағы бір сабақ өтейік пе?", "Жарайсың!", "Қатеден қорықпа!"
];
document.addEventListener("click", e => {
  const img = e.target.closest && e.target.closest(".barys-tap");
  if (!img) return;
  const moods = ["quanysh", "tanqalu", "salem"];
  setBarys(moods[Math.floor(Math.random() * moods.length)], img, 1800);
  barysAnim(img, [{ translate: "0 0" }, { translate: "0 -22px" }, { translate: "0 0" }, { translate: "0 -8px" }, { translate: "0 0" }], 650);
  const r = img.getBoundingClientRect();
  const b = document.createElement("div");
  b.className = "barys-bubble";
  b.textContent = BARYS_TAPS[Math.floor(Math.random() * BARYS_TAPS.length)];
  b.style.left = (r.left + r.width / 2) + "px";
  b.style.top = (r.top - 6) + "px";
  document.body.appendChild(b);
  setTimeout(() => b.remove(), 1700);
});

// Компьютерде үлкен Барыс тінтуірге қарай сәл бұрылады
document.addEventListener("mousemove", e => {
  document.querySelectorAll(".barys-follow").forEach(img => {
    const r = img.getBoundingClientRect();
    if (!r.width) return;
    const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 400));
    const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 400));
    img.style.setProperty("--lookX", (dx * 6).toFixed(1) + "deg");
    img.style.setProperty("--lookY", (dy * 3).toFixed(1) + "px");
  });
}, { passive: true });
