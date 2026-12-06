// .env файлын оқиды (қосымша пакетсіз). Жоба түбірінде .env болмаса — ештеңе істемейді.
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");

function loadEnv(file = path.join(ROOT, ".env")) {
  if (!fs.existsSync(file)) return false;
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const i = line.indexOf("=");
    if (i < 1) continue;
    const key = line.slice(0, i).trim();
    let val = line.slice(i + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
    if (process.env[key] === undefined) process.env[key] = val;
  }
  return true;
}

module.exports = { loadEnv, ROOT };
