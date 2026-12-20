#!/usr/bin/env python3
"""אריזה דטרמיניסטית של תוסף אוצריא: שמות ממוינים, תאריך קבוע, הרשאות קבועות.
שימוש: python3 pack.py <תיקיית-מקור> <קובץ-פלט.otzplugin>
אותם קבצים תמיד נותנים קובץ זהה בייט-לבייט."""
import os, sys, zipfile
src, out = sys.argv[1], sys.argv[2]
exclude = set(sys.argv[3:])  # נתיבים יחסיים שלא נכנסים לחבילה, למשל README.md
files = []
for root, dirs, names in os.walk(src):
    dirs[:] = sorted(d for d in dirs if not d.startswith("."))
    for n in names:
        if n.startswith(".") or n.endswith((".otzplugin", ".diff", ".orig")): continue
        if os.path.relpath(os.path.join(root, n), src).replace(os.sep, "/") in exclude: continue
        files.append(os.path.relpath(os.path.join(root, n), src).replace(os.sep, "/"))
# 1.9.0 (#12): קובץ ריק (למשל תמונת מפה שההורדה שלה נכשלה) עוצר את האריזה במקום לצאת לחנות שבור
empty = [f for f in files if os.path.getsize(os.path.join(src, f)) == 0]
if empty: sys.exit("קבצים ריקים, האריזה נעצרה: " + ", ".join(empty))
# 3.3.1 (#45): הגרסה שהתוסף מציג ושולח בדיווחים (site.js, ברירת המחדל ב-app.js) ויומן השינויים שבתוכו חייבים להתאים ל-manifest —
# בגרסאות 3.2.x–3.3.0 הם נשארו מאחור, והדיווחים יצאו עם "3.1.4" וחלון "מה חדש" לא הופיע
def check_versions(d):
    import json, re
    mf = os.path.join(d, "manifest.json")
    if not os.path.exists(mf): return
    v = json.load(open(mf, encoding="utf-8"))["version"]
    rd = lambda n: open(os.path.join(d, n), encoding="utf-8").read() if os.path.exists(os.path.join(d, n)) else ""
    site, app = rd("site.js"), rd("app.js")
    bad = []
    m = re.search(r"version: '([^']+)'", site)
    if site and (not m or m.group(1) != v): bad.append(f"site.js: {m and m.group(1)}")
    if app:
        m = re.search(r"const VERSION = pick\('version', '([^']+)'\)", app)
        if not m or m.group(1) != v: bad.append(f"app.js VERSION: {m and m.group(1)}")
        cl = site if re.search(r"^    changelog: \[", site, re.M) else app
        m = re.search(r"(?:changelog: \[|const CHANGELOG = S\.changelog \? S\.changelog : \[)\s*\[\s*'([^']+)'", cl)
        if not m or m.group(1) != v: bad.append(f"יומן השינויים בתוך התוסף מתחיל ב-{m and m.group(1)}")
    if bad: sys.exit(f"גרסה {v} ב-manifest, אבל: " + "; ".join(bad) + " — לעדכן לפני האריזה")
check_versions(src)
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for f in sorted(files):
        zi = zipfile.ZipInfo(f, (2026, 1, 1, 0, 0, 0)); zi.external_attr = 0o644 << 16; zi.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(zi, open(os.path.join(src, f), "rb").read(), compresslevel=9)
print(out, len(files), "files", os.path.getsize(out), "bytes")
