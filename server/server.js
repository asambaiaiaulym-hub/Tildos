// TilDos сервері: app/ қалтасын көрсетеді және Барыс ИИ үшін Claude API-ге көпір болады.
// Іске қосу: npm start  (немесе START-WINDOWS.bat / START-MAC-LINUX.command)
const http = require("http");
const fs = require("fs");
const path = require("path");
const { loadEnv, ROOT } = require("./env");
loadEnv();
const { askClaude, hasKey, getModel } = require("./claude");
const ttsMod = require("./tts");
let ttsFailStreak = 0; // қатар сәтсіздіктер: интернет жоқ болса, клиентке tts:false айтамыз

const APP_DIR = path.join(ROOT, "app");
const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".webp": "image/webp", ".mp3": "audio/mpeg"
};

function sendJson(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}

function readBody(req, limit = 100 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on("data", c => { size += c.length; if (size > limit) { reject(Object.assign(new Error("Сұраныс тым үлкен"), { status: 413 })); req.destroy(); } else chunks.push(c); });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function serveStatic(req, res) {
  let rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (rel.endsWith("/")) rel += "index.html";
  const file = path.normalize(path.join(APP_DIR, rel));
  if (!file.startsWith(APP_DIR)) { res.writeHead(403); return res.end("Forbidden"); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); return res.end("Табылмады"); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream" });
    res.end(data);
  });
}

function createServer() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://x");
      if (url.pathname === "/api/health" && req.method === "GET") {
        // ai: кілт бар ма; tts: серверлік дауыс жоқ (браузер дауысы қолданылады)
        return sendJson(res, 200, { ok: true, ai: hasKey(), model: hasKey() ? getModel() : "", tts: ttsMod.enabled() && ttsFailStreak < 3 });
      }
      if (url.pathname === "/api/tts") {
        if (req.method !== "POST") return sendJson(res, 405, { error: "POST керек" });
        if (!ttsMod.enabled()) return sendJson(res, 503, { error: "TTS өшірулі" });
        let b;
        try { b = JSON.parse(await readBody(req)); } catch (e) { return sendJson(res, e.status || 400, { error: "JSON қате" }); }
        if (!b || typeof b.text !== "string" || !b.text.trim()) return sendJson(res, 400, { error: "text керек" });
        try {
          const mp3 = await ttsMod.speak(b.text, { slow: !!b.slow });
          ttsFailStreak = 0;
          res.writeHead(200, { "Content-Type": "audio/mpeg", "Content-Length": mp3.length, "Cache-Control": "private, max-age=86400" });
          return res.end(mp3);
        } catch (e) {
          ttsFailStreak++; console.error("  [TTS] " + e.message);
          return sendJson(res, e.status || 502, { error: "Дауыс жасалмады", detail: e.message });
        }
      }
      if (url.pathname === "/api/ai") {
        if (req.method !== "POST") return sendJson(res, 405, { error: "POST керек" });
        if (!hasKey()) return sendJson(res, 503, { error: "CLAUDE_API_KEY .env файлында орнатылмаған" });
        let prompt, plain = false, search = false;
        try { const b = JSON.parse(await readBody(req)); prompt = b.prompt; plain = !!b.plain; search = !!b.search; } catch (e) { return sendJson(res, e.status || 400, { error: "JSON қате" }); }
        if (!prompt || typeof prompt !== "string") return sendJson(res, 400, { error: "prompt керек" });
        try {
          const text = await askClaude(prompt, plain ? (Number(process.env.CLAUDE_MAX_TOKENS) || 4096) : undefined, { plain, search });
          return sendJson(res, 200, { text });
        } catch (e) {
          console.error("  [Claude] " + e.message);
          return sendJson(res, e.status || 502, { error: "Claude жауап бермеді", detail: e.message });
        }
      }
      // Кілтті тексеру: Claude-қа қысқа сұраныс жібереді
      if (url.pathname === "/api/test" && req.method === "GET") {
        if (!hasKey()) return sendJson(res, 200, { ok: false, detail: "CLAUDE_API_KEY .env файлында орнатылмаған" });
        try {
          const text = await askClaude('Reply with this JSON only: {"ok":true,"say":"Сәлем!"}', 50);
          return sendJson(res, 200, { ok: true, model: getModel(), sample: text.slice(0, 80) });
        } catch (e) {
          console.error("  [Claude] " + e.message);
          return sendJson(res, 200, { ok: false, detail: e.message });
        }
      }
      if (url.pathname.startsWith("/api/")) return sendJson(res, 404, { error: "Табылмады" });
      if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); return res.end(); }
      serveStatic(req, res);
    } catch (e) {
      console.error(e);
      if (!res.headersSent) sendJson(res, 500, { error: "Сервер қатесі" });
    }
  });
}

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3000;
  createServer().listen(PORT, () => {
    console.log("");
    console.log("  TilDos іске қосылды:  http://localhost:" + PORT);
    console.log(hasKey()
      ? "  Барыс ИИ: Claude қосулы (модель: " + getModel() + ")"
      : "  Барыс ИИ: демо режим — .env файлына CLAUDE_API_KEY жазыңыз");
    console.log("  Кілтті тексеру: http://localhost:" + PORT + "/api/test");
    console.log("  Тоқтату үшін: Ctrl + C");
    console.log("");
  });
}

module.exports = { createServer };
