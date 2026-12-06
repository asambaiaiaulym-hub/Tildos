// =========================================================================
// ИНТЕРФЕЙС ТІЛІ (i18n) — TilDos
// Сайттың барлық мәтіні appState.uiLang (сәлемдесу экранында таңдалған тіл) бойынша аударылады.
// Түпнұсқа мәтін — қазақша. Аудармалар: js/i18n-data.js (I18N_ROWS, I18N_PAT).
// Қалай жұмыс істейді: беттегі мәтін түйіндері мен атрибуттар (title, placeholder, aria-label, alt)
// кесте бойынша ауыстырылады; MutationObserver жаңадан салынған мәтінді де автоматты аударады.
// Тапсырмалар (жаттығу сұрақтары, жауаптар, чаттағы қазақша репликалар) аударылмайды.
// =========================================================================
(function () {
  const LANGS = ["ru", "en", "tr", "uz", "ky", "zh"];
  const FALLBACK = { ru: "en", en: "ru", tr: "en", zh: "en", uz: "ru", ky: "ru" };
  const ATTRS = ["title", "placeholder", "aria-label", "alt"];
  // Аударылмайтын орындар: чаттағы репликалар және жаттығу тапсырмалары
  const SKIP = ".bub, [data-i18n-skip], #q-prompt-text, #q-interactive-area, #feedback-explanation, #q-sub-hint, #lesson .q, .exw";

  const T = new Map();
  I18N_ROWS.forEach(r => { if (!T.has(r[0])) T.set(r[0], r.slice(1)); });
  const PAT = I18N_PAT;

  const cur = () => { const l = (typeof appState !== "undefined" && appState.uiLang) || ""; return LANGS.includes(l) ? l : ""; };
  const pickLang = (arr, lang) => arr[LANGS.indexOf(lang)] || arr[LANGS.indexOf(FALLBACK[lang])] || arr[0];

  function trCore(key, lang) {
    const row = T.get(key);
    if (row) return pickLang(row, lang);
    for (const [re, tpl] of PAT) {
      const m = key.match(re);
      if (m) return pickLang(tpl, lang).replace(/\$(\d)/g, (_, i) => { const g = m[+i] || ""; return trCore(g, lang) || g; });
    }
    // Құрама мәтін: сөйлемдерге бөліп, әрқайсысын жеке аударамыз
    const parts = key.split(/(?<=[.!?])\s+/);
    if (parts.length > 1) {
      let hit = 0;
      const out = parts.map(x => { const r = trCore(x, lang); if (r != null) hit++; return r != null ? r : x; });
      if (hit) return out.join(" ");
    }
    return null;
  }
  // Мәтінді таңдалған тілге аударады (бос орындарын сақтайды). Табылмаса — өзін қайтарады.
  function tUI(str, lang) {
    lang = lang === undefined ? cur() : lang;
    if (!lang || typeof str !== "string") return str;
    const t = str.trim(); if (!t) return str;
    const r = trCore(t.replace(/\s+/g, " "), lang);
    if (r == null) return str;
    return str.slice(0, str.indexOf(t)) + r + str.slice(str.indexOf(t) + t.length);
  }
  window.tUI = tUI;

  const orig = new WeakMap(), last = new WeakMap(), attrOrig = new WeakMap();
  const skipped = n => { const e = n.nodeType === 1 ? n : n.parentElement; return !e || /^(SCRIPT|STYLE|TEXTAREA)$/.test(e.tagName) || !!e.closest(SKIP); };

  function xText(n) {
    if (skipped(n)) return;
    const lang = cur(), now = n.data;
    let o = orig.get(n);
    if (o === undefined || last.get(n) !== now) { o = now; orig.set(n, o); } // қосымша мәтінді өзгертсе — жаңа түпнұсқа
    const out = lang ? tUI(o, lang) : o;
    if (out !== now) n.data = out;
    last.set(n, out);
  }
  function xAttr(el, a) {
    if (!el.hasAttribute(a) || el.closest(SKIP)) return;
    const lang = cur(), now = el.getAttribute(a);
    let m = attrOrig.get(el); if (!m) { m = {}; attrOrig.set(el, m); }
    const rec = m[a];
    if (!rec || rec.last !== now) m[a] = { o: now, last: now };
    const o = m[a].o, out = lang ? tUI(o, lang) : o;
    if (out !== now) el.setAttribute(a, out);
    m[a].last = out;
  }
  function localize(root) {
    if (!root) return;
    if (root.nodeType === 3) return xText(root);
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) if (n.data.trim()) xText(n);
    const els = root.querySelectorAll("[title],[placeholder],[aria-label],[alt]");
    els.forEach(e => ATTRS.forEach(a => xAttr(e, a)));
    ATTRS.forEach(a => xAttr(root, a));
  }

  let mo = null;
  const OPTS = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS };
  function onMut(muts) {
    mo.disconnect();
    try {
      for (const m of muts) {
        if (m.type === "childList") m.addedNodes.forEach(n => localize(n));
        else if (m.type === "characterData") { if (last.get(m.target) !== m.target.data) xText(m.target); }
        else if (m.type === "attributes") { const rec = attrOrig.get(m.target); const v = m.target.getAttribute(m.attributeName); if (!rec || !rec[m.attributeName] || rec[m.attributeName].last !== v) xAttr(m.target, m.attributeName); }
      }
    } finally { mo.observe(document.body, OPTS); }
  }

  const TITLE = ["TilDos — Барыспен бірге қазақша үйренейік", "TilDos — учим казахский вместе с Барысом", "TilDos — learn Kazakh together with Barys", "TilDos — Barıs ile birlikte Kazakça öğrenelim", "TilDos — Baris bilan birga qozoqcha o'rganamiz", "TilDos — Барыс менен бирге казакча үйрөнөлү", "TilDos — 和巴雷斯一起学哈萨克语"];
  function localizeAll() {
    const lang = cur();
    document.documentElement.lang = lang || "kk";
    document.title = lang ? TITLE[LANGS.indexOf(lang) + 1] : TITLE[0];
    if (mo) mo.disconnect();
    localize(document.body);
    if (mo) mo.observe(document.body, OPTS);
  }
  window.localizeAll = localizeAll;

  // Тілді ауыстыру: сақтайды, барлық мәтінді қайта аударады, ашық бетті қайта салады
  window.setUiLang = function (l) {
    appState.uiLang = l; if (typeof saveState === "function") saveState();
    // Чаттағы ескі тілдегі аудармалар жойылады (жаңа жауаптар жаңа тілде келеді)
    if (appState.freeChat && Array.isArray(appState.freeChat.log)) appState.freeChat.log.forEach(e => { delete e.tr; if (e.res) e.res.better_tr = ""; });
    if (typeof C !== "undefined" && C && Array.isArray(C.log)) C.log.forEach(e => { delete e.tr; if (e.res) e.res.better_tr = ""; });
    document.querySelectorAll("#log .btr").forEach(b => b.remove());
    document.querySelectorAll("#log .tr").forEach(b => b.classList.add("hide"));
    localizeAll();
    if (typeof refreshCurrent === "function") refreshCurrent();
    if (typeof applyModeLine === "function") applyModeLine();
    if (typeof renderLearningPath === "function") { try { renderLearningPath(); } catch (e) {} }
    if (typeof vcRefresh === "function") vcRefresh();
  };

  window.addEventListener("DOMContentLoaded", () => {
    mo = new MutationObserver(onMut);
    localizeAll();
    mo.observe(document.body, OPTS);
  });
})();
