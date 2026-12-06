// Claude API-мен байланыс. Кілт тек серверде (.env) сақталады, браузерге берілмейді.
const https = require("https");

const API_HOST = "api.anthropic.com";
const API_PATH = "/v1/messages";

function getKey() {
  const k = (process.env.CLAUDE_API_KEY || process.env.ANTHROPIC_API_KEY || "").trim().replace(/^["']|["']$/g, "");
  // .env.example-дегі үлгі мәтін қалып қойса — кілт жоқ деп есептейміз
  return k && !k.includes("сіздің") && !k.includes("your") ? k : "";
}
const hasKey = () => !!getKey();

// Модельдер тізімі: .env-дегі модель, ол табылмаса — келесілері ретімен байқалады
const FALLBACK_MODELS = ["claude-sonnet-5-5", "claude-haiku-5-5", "claude-sonnet-4-5"];
let workingModel = "";
const getModel = () => workingModel || (process.env.CLAUDE_MODEL || FALLBACK_MODELS[0]).trim();
const modelList = () => [...new Set([(process.env.CLAUDE_MODEL || "").trim(), ...FALLBACK_MODELS].filter(Boolean))];

const SYSTEM = "You are Barys, the friendly snow-leopard tutor inside TilDos, an app for learning Kazakh. Follow the user's instructions exactly and reply with a single valid JSON object only — no markdown, no extra text.";

// Еркін чат жауаптары (JSON емес, қарапайым мәтін)
const SYSTEM_PLAIN = "You are Barys, a friendly snow-leopard cub and a capable AI assistant inside TilDos, an app for learning Kazakh. Answer the user's request completely and accurately, exactly following the instructions in the message. Reply with plain text only (no JSON).";
let searchBroken = false; // веб-іздеу құралы қосылмаса — келесі сұраныстарда қолданбаймыз

// fetch бар болса (Node 18+) — fetch, жоқ болса — https модулі (ескі Node үшін)
function postJson(headers, bodyObj, timeoutMs = 45000) {
  const body = JSON.stringify(bodyObj);
  return new Promise((resolve, reject) => {
    const req = https.request({ host: API_HOST, path: API_PATH, method: "POST", headers: { ...headers, "content-length": Buffer.byteLength(body) } }, res => {
      const chunks = [];
      res.on("data", c => chunks.push(c));
      res.on("end", () => resolve({ status: res.statusCode, text: Buffer.concat(chunks).toString("utf8") }));
    });
    req.setTimeout(timeoutMs, () => req.destroy(Object.assign(new Error("Claude 45 секунд ішінде жауап бермеді (timeout)"), { code: "timeout" })));
    req.on("error", reject);
    req.end(body);
  });
}

// Қатені түсінікті қазақша сипаттамаға айналдыру (кілттің өзін ешқашан көрсетпейміз)
function explain(status, raw) {
  let type = "", msg = "";
  try { const j = JSON.parse(raw); type = j?.error?.type || ""; msg = j?.error?.message || ""; } catch (e) { msg = String(raw || "").slice(0, 200); }
  const low = (msg + " " + type).toLowerCase();
  if (status === 401 || type === "authentication_error") return "API кілті қате немесе өшірілген (401). .env ішіндегі CLAUDE_API_KEY-ді тексеріңіз — бос орын, тырнақша болмауы керек.";
  if (status === 403 || type === "permission_error") return "Бұл кілтке рұқсат жоқ (403): " + msg;
  if (low.includes("credit") || low.includes("balance") || low.includes("billing")) return "Claude аккаунтында баланс жоқ. console.anthropic.com → Billing бөлімінде баланс толтырыңыз.";
  if (status === 404 || type === "not_found_error") return "Модель табылмады (404): " + msg;
  if (status === 429 || type === "rate_limit_error") return "Сұраныс тым көп (429) — бірнеше секунд күтіңіз.";
  if (status === 529 || type === "overloaded_error") return "Claude қазір бос емес (529) — сәл кейін қайталаңыз.";
  if (status === 400) return "Сұраныс қате (400): " + msg;
  return `Claude қатесі ${status}: ${msg}`;
}

async function callOnce(model, prompt, maxTokens, opts = {}) {
  const body = { model, max_tokens: maxTokens, system: opts.plain ? SYSTEM_PLAIN : SYSTEM, messages: [{ role: "user", content: String(prompt).slice(0, 20000) }] };
  if (opts.search) body.tools = [{ type: "web_search_20250305", name: "web_search", max_uses: 3 }];
  return postJson(
    { "content-type": "application/json", "x-api-key": getKey(), "anthropic-version": "2023-06-01" },
    body,
    opts.search ? 90000 : 45000
  );
}

async function askClaude(prompt, maxTokens = Number(process.env.CLAUDE_MAX_TOKENS) || 2048, opts = {}) {
  if (!hasKey()) throw Object.assign(new Error("CLAUDE_API_KEY .env файлында орнатылмаған"), { status: 503 });
  const models = workingModel ? [workingModel] : modelList();
  let last = null;
  for (const model of models) {
    let r;
    const useSearch = !!opts.search && !searchBroken && process.env.CLAUDE_WEB_SEARCH !== "0";
    try { r = await callOnce(model, prompt, maxTokens, { ...opts, search: useSearch }); }
    catch (e) {
      const m = e.code === "timeout" ? e.message
        : (e.code === "ENOTFOUND" || e.code === "EAI_AGAIN") ? "Интернетке қосылу жоқ: api.anthropic.com табылмады."
        : "Claude-қа қосылу мүмкін болмады: " + (e.code || e.message);
      throw Object.assign(new Error(m), { status: 502 });
    }
    // Веб-іздеу қосылмаған аккаунтта 400/403 — құралсыз қайталаймыз
    if (useSearch && (r.status === 400 || r.status === 403) && /search|tool/i.test(r.text)) {
      searchBroken = true; console.warn("  [Claude] веб-іздеу құралы қосылмаған — құралсыз жалғасамын");
      try { r = await callOnce(model, prompt, maxTokens, { ...opts, search: false }); } catch (e) { throw Object.assign(new Error("Claude-қа қосылу мүмкін болмады: " + (e.code || e.message)), { status: 502 }); }
    }
    if (r.status >= 200 && r.status < 300) {
      if (workingModel !== model) { workingModel = model; console.log("  Барыс ИИ моделі: " + model); }
      const data = JSON.parse(r.text);
      return (data.content || []).filter(b => b.type === "text").map(b => b.text).join("");
    }
    last = { status: r.status, msg: explain(r.status, r.text) };
    // Модель табылмаса — келесі модельді байқаймыз, басқа қатеде бірден тоқтаймыз
    if (!(r.status === 404 || /model/i.test(r.text) && r.status === 400)) break;
    console.warn(`  [Claude] ${model} — ${last.msg}. Келесі модельді байқап көрем...`);
  }
  throw Object.assign(new Error(last.msg), { status: last.status === 429 || last.status === 529 ? 429 : 502 });
}

module.exports = { askClaude, hasKey, getModel };
