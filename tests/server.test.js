// Серверді тексеру: npm test
// Тест кезінде нақты кілт қолданылмайды — Claude API-ге сұраныс жіберілмейді.
process.env.CLAUDE_API_KEY = "";
const test = require("node:test");
const assert = require("node:assert");
const { createServer } = require("../server/server");

let server, base;
test.before(async () => {
  server = createServer();
  await new Promise(r => server.listen(0, r));
  base = "http://localhost:" + server.address().port;
});
test.after(() => server.close());

test("басты бет (app/index.html) ашылады", async () => {
  const r = await fetch(base + "/");
  assert.strictEqual(r.status, 200);
  const html = await r.text();
  assert.ok(html.includes("TilDos"));
  assert.ok(html.includes("js/barys-ai.js"));
});

test("стиль, скрипт және Барыс суреті табылады", async () => {
  for (const p of ["/css/style.css", "/js/app.js", "/js/data.js", "/js/barys-ai.js", "/img/barys/barys-salem.png", "/img/barys/head-salem.png", "/js/barys.js", "/css/barys.css"]) {
    const r = await fetch(base + p);
    assert.strictEqual(r.status, 200, p);
  }
});

test("/api/health кілтсіз демо режимді көрсетеді", async () => {
  const j = await (await fetch(base + "/api/health")).json();
  assert.strictEqual(j.ok, true);
  assert.strictEqual(j.ai, false);
});

test("/api/ai кілтсіз 503 қайтарады", async () => {
  const r = await fetch(base + "/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: "Сәлем" }) });
  assert.strictEqual(r.status, 503);
});

test("app/ қалтасынан тыс файлдарға (.env) кіруге болмайды", async () => {
  const r = await fetch(base + "/../.env");
  assert.notStrictEqual(r.status, 200);
  const r2 = await fetch(base + "/%2e%2e/.env");
  assert.notStrictEqual(r2.status, 200);
});

// Қазақша TTS: мәтін бөліктерге бөлінеді, әр бөлік шектен аспайды
test("tts chunk splits long text", () => {
  const { chunk } = require("../server/tts");
  const parts = chunk("Сәлем! " + "Бұл өте ұзын сөйлем болады ".repeat(20));
  assert.ok(parts.length > 1);
  assert.ok(parts.every(p => p.length <= 190));
});
