// Қазақша дауыс беру (TTS). Барлық құрылғыда (ноутбук, телефон, кез келген браузер) бірдей жағымды дауыс шығуы үшін
// мәтін серверде дыбысқа айналады да, браузерге MP3 болып беріледі. Кілт қажет емес.
// Ескерту: Google Translate-тің ресми емес TTS-эндпойнты қолданылады — сервер интернетке қосулы болуы керек.
const https = require("https");

const MAX_CHUNK = 190;           // бір сұранысқа сыятын ең көп таңба
const CACHE_MAX = 200;           // жадта сақталатын жауап саны
const cache = new Map();

const enabled = () => process.env.TTS_SERVER !== "0";

// Мәтінді сөйлем/үтір бойынша бөліктерге бөлу
function chunk(text) {
  const clean = String(text).replace(/[*_`#>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 900);
  const parts = clean.match(/[^.!?…;:\n]+[.!?…;:]*/g) || [clean];
  const out = [];
  let cur = "";
  const push = s => { s = s.trim(); if (s) out.push(s); };
  for (const p of parts) {
    if ((cur + " " + p).trim().length <= MAX_CHUNK) { cur = (cur + " " + p).trim(); continue; }
    push(cur); cur = "";
    if (p.length <= MAX_CHUNK) { cur = p.trim(); continue; }
    // тым ұзын сөйлем — сөздер бойынша бөлеміз
    let buf = "";
    for (const w of p.split(" ")) {
      if ((buf + " " + w).trim().length > MAX_CHUNK) { push(buf); buf = w; } else buf = (buf + " " + w).trim();
    }
    cur = buf;
  }
  push(cur);
  return out;
}

function fetchPart(q, slow, lang) {
  const url = "/translate_tts?ie=UTF-8&client=tw-ob&tl=" + encodeURIComponent(lang) + "&ttsspeed=" + (slow ? "0.3" : "0.85") + "&q=" + encodeURIComponent(q);
  return new Promise((resolve, reject) => {
    const req = https.get({ host: "translate.google.com", path: url, headers: { "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36", Referer: "https://translate.google.com/" } }, res => {
      if (res.statusCode !== 200) { res.resume(); return reject(Object.assign(new Error("TTS " + res.statusCode), { status: 502 })); }
      const bufs = [];
      res.on("data", c => bufs.push(c));
      res.on("end", () => resolve(Buffer.concat(bufs)));
    });
    req.setTimeout(12000, () => req.destroy(Object.assign(new Error("TTS timeout"), { status: 504 })));
    req.on("error", reject);
  });
}

// Қайтарады: MP3 Buffer
async function speak(text, { slow = false, lang = "kk" } = {}) {
  const t = String(text || "").trim();
  if (!t) throw Object.assign(new Error("text керек"), { status: 400 });
  const key = (slow ? "s|" : "n|") + lang + "|" + t;
  if (cache.has(key)) { const v = cache.get(key); cache.delete(key); cache.set(key, v); return v; }
  const bufs = [];
  for (const part of chunk(t)) bufs.push(await fetchPart(part, slow, lang));
  const mp3 = Buffer.concat(bufs);
  cache.set(key, mp3);
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value);
  return mp3;
}

module.exports = { speak, chunk, enabled };
