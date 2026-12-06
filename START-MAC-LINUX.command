#!/bin/bash
# TilDos — macOS / Linux үшін іске қосу
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo ""
  echo "  Node.js табылмады. https://nodejs.org сайтынан LTS нұсқасын орнатыңыз."
  read -r -p "  Enter басыңыз..." _
  exit 1
fi

if [ ! -f .env ]; then
  cp .env.example .env
  echo ""
  echo "  .env файлы жасалды. CLAUDE_API_KEY= жолына кілтіңізді жазып, сақтаңыз."
  (open -e .env 2>/dev/null || xdg-open .env 2>/dev/null) &
fi

PORT_NUM=$(grep -E '^PORT=' .env 2>/dev/null | cut -d= -f2 | tr -d '[:space:]')
URL="http://localhost:${PORT_NUM:-3000}"
(sleep 2; open "$URL" 2>/dev/null || xdg-open "$URL" 2>/dev/null) &
node server/server.js
