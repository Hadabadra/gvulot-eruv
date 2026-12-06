#!/usr/bin/env bash
# מפה משותפת (Prayer-pointA#11): המקור הראשי של קוד המפה הוא shared/ במאגר Hadabadra/Mikvaot.
# מוריד את הקבצים המשותפים ל-shared/ ולתיקיית התוסף. רץ ב-CI לפני כל אריזה (eruv-release.yml) ואפשר גם ידנית.
# לא עורכים כאן את map-core.js / map-ui.js — מתקנים ב-Mikvaot/shared בלבד.
set -e
cd "$(dirname "$0")/.."
RAW="https://raw.githubusercontent.com/Hadabadra/Mikvaot/main/shared"
for f in map-core/map-core.js map-core/map-ui.js map-files/map-files.js map-core/README.md map-core/SHARED-MAP.md map-core/test.js streets/streets-cities.js streets/cities.json basemap/world-basemap.js report/crash-report.js report/report-history.js promo/achat-promo.js promo/achat-promo.css; do
  mkdir -p "shared/$(dirname "$f")"; curl -fsSL "$RAW/$f" -o "shared/$f.tmp" && mv "shared/$f.tmp" "shared/$f"
done
for f in map-core/map-core.js map-core/map-ui.js map-files/map-files.js streets/streets-cities.js basemap/world-basemap.js; do cp "shared/$f" "gvulot-eruv/$(basename "$f")"; done
mkdir -p gvulot-eruv/shared/report gvulot-eruv/shared/promo && cp shared/report/crash-report.js shared/report/report-history.js gvulot-eruv/shared/report/ && cp shared/promo/achat-promo.js shared/promo/achat-promo.css gvulot-eruv/shared/promo/
echo "סונכרן מ-Mikvaot/shared"
