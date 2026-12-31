/* hb-credit: זכויות וקישורים בכל ייצוא והדפסה */
window.HB_CREDIT_CFG={"name": "טהרת כהנים", "store": "https://otzaria.org/plugins/6af5c07506096e8fb9b1aaa1", "github": "https://github.com/Hadabadra/gvulot-eruv"};
/* טהרת כהנים — הגדרות התוסף לממשק המשותף (2.2.0).
   הממשק עצמו (index.html, app.js, app.css, המציג, המפה) מגיע מ-gvulot-eruv/ דרך tools/sync-ui.sh — לא עורכים אותו כאן.
   כאן: השם, הטקסטים, הארגונים, שכבות המפה (אזורים אסורים), ותצוגות שאין בעירוב (טיסות). התוכן ב-data.js / docs.js / extra.js / eruv-lines.js
   נבנה ע"י kohanim-build/build.py מחומרי התאחדות טהרת הכהנים, באישורם. */
(function () {
  'use strict';
  const D = window.ERUV_DATA || {}, X = window.ERUV_EXTRA || {}, LINES = window.ERUV_LINES || {};
  const PHONE = '08-3132020', EMAIL = 'a083132020@gmail.com', ID = 'com.hadabadra.tahorat-kohanim';
  const LV = { 'א': ['רמה א', 'var(--color-error, #c62828)'], 'ב': ['רמה ב', 'var(--color-tertiary, #ef6c00)'], 'ג': ['רמה ג', 'var(--color-secondary, #6d4c41)'] };
  const GROUPS = [['guide', 'מדריכים ומידע'], ['maps', 'מפות, הדרכות ומצגות הדרכה'], ['marot', 'מראות כהונה — חוברות הלכתיות'], ['emor', 'אמור ואמרת — עלונים הלכתיים'], ['pres', 'מצגות הלכתיות']];
  const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  // מפות בית חולים לפי מזהה בית החולים (רשימת בתי החולים ורבניהם — מהממשק המשותף)
  const HOSP_MAPS = { hadassah: ['hadassah'], ichilov: ['ichilov', 'ichilov-orient'], sheba: ['tel-hashomer'], assaf: ['assaf'] };
  let C = null;   // ההקשר האחרון מ-app.js (לאירועים של לוח הטיסות)
  const fl = { day: new Date().getDay(), mode: 'land', time: '' };

  const levelCount = l => Object.values(LINES).filter(x => x.level === l).length;
  const cityHas = (c, ctx) => { const n = ctx.byCity.get(c); return n ? n.maps.length + n.areas.filter(a => a.group === 'areas').length : 0; };

  // ── טיסות: הלוח הקבוע (משוער) מתוך flights.hakohanim.org ──
  const F = X.flights || { days: {}, windows: { red: 20, orange: 80 } };
  const toMin = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const fmt = m => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  function dayList(d) { return (F.days[String(d)] || []).map(x => ({ ...x, m: toMin(x.t) })).filter(x => x.m != null).sort((a, b) => a.m - b.m); }
  function checkHTML(ctx) {
    const t = toMin(fl.time); if (t == null) return '';
    const esc = ctx.esc, land = fl.mode === 'land';
    // לפי ההסבר באתר הטיסות: נוחתים — טיסה טמאה שנוחתת עד שעה אחריכם; ממריאים — טיסה טמאה שנוחתת בשלוש השעות שלפני ההמראה
    const from = land ? t : t - 180, to = land ? t + 60 : t;
    const all = [...dayList((fl.day + 6) % 7).map(x => ({ ...x, m: x.m - 1440 })), ...dayList(fl.day), ...dayList((fl.day + 1) % 7).map(x => ({ ...x, m: x.m + 1440 }))];
    const hit = all.filter(x => x.m >= from && x.m <= to);
    if (!hit.length) return `<div class="fl-res">לפי הלוח הקבוע לא נמצאה נחיתה של טיסה טמאה ${land ? 'בשעה שאחרי הנחיתה שלכם' : 'בשלוש השעות שלפני ההמראה'}. הלוח משוער — ביום הטיסה יש לבדוק שוב באתר או בקו המידע.</div>`;
    return `<div class="fl-res warn"><b>לפי הלוח הקבוע נוחתות ${land ? 'בשעה שאחרי הנחיתה שלכם' : 'בשלוש השעות שלפני ההמראה'}:</b> ${hit.map(x => `${esc(x.f)} (${esc(x.o)}) ב-${fmt(x.m)}`).join(' · ')}.
      ${land ? 'לפי אתר הטיסות: מומלץ להזדרז לצאת מהטרמינל ולבדוק שוב.' : 'לפי אתר הטיסות יש הוראות מתאימות (המתנה מחוץ לטרמינל או בחדר טיפול בחיות) — לבדוק באתר או בקו המידע.'}
      הלוח משוער ועלול להשתנות; בכל ספק — לשאול רב או להתקשר ${ctx.telChip(PHONE)}</div>`;
  }
  function flightsView(ctx) {
    C = ctx; const esc = ctx.esc, ICON = ctx.ICON;
    const L = dayList(fl.day), w = F.windows || { red: 20, orange: 80 };
    const bars = L.map(x => `<i class="o" style="right:${(x.m / 1440 * 100).toFixed(2)}%;width:${(w.orange / 1440 * 100).toFixed(2)}%"></i><i class="r" style="right:${(x.m / 1440 * 100).toFixed(2)}%;width:${(w.red / 1440 * 100).toFixed(2)}%"></i>`).join('');
    return `<div class="wrap">
      <div class="hero"><div class="grow"><h2>טיסות — נחיתות טמאות בנתב"ג טרמינל 3</h2>
      <p>הלוח הקבוע לפי ימי השבוע, מתוך אתר הטיסות של התאחדות טהרת הכהנים (נאסף ${esc(F.built || '')}). משוער בלבד: איחורים והקדמות מופיעים רק באתר עצמו, בזמן אמת.</p></div>
      <button class="btn tonal ext-only" data-url="${esc(F.src || 'https://flights.hakohanim.org/')}">${ICON.ext} בדיקה בזמן אמת</button></div>
      <div class="tabs">${DAYS.map((d, i) => `<button class="tab${i === fl.day ? ' on' : ''}" data-fl-day="${i}">${d}<span class="badge">${dayList(i).length}</span></button>`).join('')}</div>
      <div class="section-title">בדיקת טיסה שלי — יום ${DAYS[fl.day]}</div>
      <div class="fl-check"><select id="flMode"><option value="land"${fl.mode === 'land' ? ' selected' : ''}>נוחתים בנתב"ג בשעה</option><option value="dep"${fl.mode === 'dep' ? ' selected' : ''}>ממריאים מנתב"ג בשעה</option></select>
        <input id="flTime" type="time" value="${esc(fl.time)}"></div>
      <div id="flRes">${checkHTML(ctx)}</div>
      <div class="section-title">לוח הטומאה — יום ${DAYS[fl.day]} (${L.length} נחיתות)</div>
      <div class="fl-tl" title="אדום: ${w.red} הדקות הראשונות מהנחיתה · כתום: השעה שאחריהן">${bars}</div>
      <div class="fl-ticks">${[0, 3, 6, 9, 12, 15, 18, 21, 24].map(h => `<span>${String(h).padStart(2, '0')}</span>`).join('')}</div>
      <div class="fl-list">${L.map(x => `<div class="fl-item"><b>${esc(x.t)}</b><span>${esc(x.f)}</span><small>מ-${esc(x.o)}</small></div>`).join('') || '<p class="fine">אין נחיתות טמאות בלוח הקבוע ליום זה.</p>'}</div>
      <p class="fine">אדום — ${w.red} הדקות הראשונות מהנחיתה; כתום — השעה שאחריהן. הצבעים להתמצאות בלבד, למי שמגיע לטרמינל או לתחנת הרכבת (כמו באתר).
      ${(F.notices || []).map(esc).join(' · ')}</p>
      ${docCards(ctx, ['mk-flights', 'pres-flights', 'madrich'])}
      <p class="fine">מקור: flights.hakohanim.org — התאחדות טהרת הכהנים (הנתונים שם מ-aviationstack). שכבת המידע לכהנים מבוססת על כללים של המערכת ואינה פסק הלכה. בכל ספק יש להיוועץ ברב.</p>
      ${ctx.sourceCard()}</div>`;
  }
  const docCards = (ctx, ids) => { const ds = ids.map(i => ctx.docById.get(i)).filter(Boolean); return ds.length ? `<div class="doc-grid">${ds.map(d => ctx.docCardHTML(d)).join('')}</div>` : ''; };
  const mapCards = (ctx, ids) => { const ms = ids.map(i => ctx.mapById.get(i)).filter(Boolean); return ms.length ? `<div class="map-grid">${ms.map(ctx.mapCardHTML).join('')}</div>` : ''; };
  // אירועים של לוח הטיסות (app.js לא מכיר אותם)
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-fl-day]'); if (!b || !C) return; fl.day = +b.dataset.flDay; C.render(); });
  document.addEventListener('input', e => {
    if (!C || !(e.target.id === 'flTime' || e.target.id === 'flMode')) return;
    if (e.target.id === 'flTime') fl.time = e.target.value; else fl.mode = e.target.value;
    const r = document.getElementById('flRes'); if (r) r.innerHTML = checkHTML(C);
  });

  // ── תצוגות ──
  function cityCard(ctx, c) {
    const n = ctx.byCity.get(c), m = n.maps[0], esc = ctx.esc, ar = n.areas.filter(a => a.group === 'areas').length, ds = ctx.docsOfCity(c).length;
    return `<button class="city-card" data-city="${esc(c)}">${m ? `<div class="city-thumb" style="background-image:url('${esc(ctx.srcOf(m, true))}')"></div>` : `<div class="city-thumb empty">${ctx.ICON.pin}</div>`}
      <div class="city-meta"><strong>${esc(c)}</strong><span>${[n.maps.length ? n.maps.length + ' מפות' : '', ar ? ar + ' אזורים' : '', ds ? ds + ' חוברות' : ''].filter(Boolean).join(' · ') || 'נקודות הפצה'}</span></div></button>`;
  }
  function homeView(ctx) {
    const esc = ctx.esc, ICON = ctx.ICON, nAreas = D.areas.filter(a => a.group === 'areas').length;
    const main = D.cities.filter(c => cityHas(c, ctx));
    return `<div class="wrap">
      <div class="hero"><div class="grow"><h2>טהרת כהנים — מידע מעודכן לחודש כסליו תשפ"ז</h2>
      <p>${D.maps.length} מפות, ${ctx.DOCS.length} חוברות ומצגות, ${nAreas} אזורים אסורים על המפה ולוח טיסות — מאת התאחדות טהרת הכהנים, באישורם, בלי צורך באינטרנט.</p></div>
      <button class="btn tonal" data-mapdev="">${ICON.map} מפת האזורים</button></div>
      <div class="section-title">המדריך והמידע העיקרי</div>${docCards(ctx, ['madrich', 'medical', 'bein-hazmanim', 'updates'])}
      <div class="row-links"><button class="btn text" data-view="docs">${ICON.book} כל החוברות, העלונים והמצגות</button>
        <button class="btn text" data-view="abroad">${ICON.globe} טיסות</button>
        <button class="btn text" data-view="hosps">${ICON.hospital} בתי חולים</button></div>
      <div class="section-title">ערים ואתרים</div>
      <div class="city-grid">${main.map(c => cityCard(ctx, c)).join('')}</div>
      <p class="fine">בעוד ${D.cities.length - main.length} ערים יש נקודות להשגת המדריך והמפות — בחיפוש או ברשימת הערים בצד.</p>
      ${ctx.sourceCard()}</div>`;
  }
  function docsView(ctx) {
    const esc = ctx.esc, ICON = ctx.ICON, groups = [...new Set((X.library || []).map(b => b.g))];
    return `<div class="wrap">
      <div class="hero"><div class="grow"><h2>חוברות, עלונים ומצגות</h2>
      <p>כל החוברות של התאחדות טהרת הכהנים בתוך התוסף ובלי אינטרנט: דפדוף, הגדלה, הדפסה ושמירה של עמוד. (התמונות דחוסות כדי שהכל ייכנס לתוסף.)</p></div></div>
      ${GROUPS.map(([g, t]) => { const ds = ctx.DOCS.filter(d => d.group === g); return ds.length ? `<div class="section-title">${esc(t)}</div><div class="doc-grid">${ds.map(d => ctx.docCardHTML(d)).join('')}</div>` : ''; }).join('')}
      ${groups.map(g => `<div class="section-title">${esc(g)}</div><div class="lib">${X.library.filter(b => b.g === g).map(b => `<button class="chip" data-url="${esc(b.u)}" title="פתיחה בדפדפן">${ICON.link}${esc(b.t)}</button>`).join('')}</div>`).join('')}
      <p class="fine">הסרטונים (כ-1.2GB) גדולים מדי לתוסף, ולכן הם קישורים לתיקיית ההתאחדות ב-Google Drive — נפתחים בדפדפן כשיש אינטרנט.</p>
      ${ctx.sourceCard()}</div>`;
  }
  function hospsView(ctx) {
    const esc = ctx.esc, ICON = ctx.ICON;
    return `<div class="wrap">
      <div class="hero"><div class="grow"><h2>בתי חולים ומרכזים רפואיים</h2><p>חוברת המרכזים הרפואיים והלכות פיקוח נפש, מפות לכהנים של בתי החולים, ורב בית החולים — רק ממקורות רשמיים.</p></div></div>
      ${docCards(ctx, ['medical', 'mk-pikuach', 'mk-hospitals', 'pres-buildings'])}
      <div class="section-title">מפות בתי חולים לכהנים</div>${mapCards(ctx, ['hadassah', 'ichilov', 'ichilov-orient', 'tel-hashomer', 'assaf'])}
      <div class="section-title">רב בית החולים ושירותי הדת</div>
      <div class="row-links">${ctx.HOSPITALS.filter(h => !h.abroad && h.contacts && h.contacts.length).map(h => `<button class="btn tonal" data-hosp="${h.id}">${ICON.hospital} ${esc(h.name)} · ${esc(h.city)}</button>`).join('')}</div>
      <p class="fine">מספרי רבני בתי החולים מעמודי שירותי הדת הרשמיים (כמו בתוסף גבולות עירוב). שאלות טהרה לכהנים — קו המידע של ההתאחדות ${ctx.telChip(PHONE)}</p></div>`;
  }
  function hospView(ctx, h) {
    const esc = ctx.esc;
    return `<div class="wrap">
      <div class="hero"><div class="grow"><h2>${esc(h.name)}</h2><p>${esc(h.city)}</p></div></div>
      ${mapCards(ctx, HOSP_MAPS[h.id] || [])}
      <div class="section-title">רב בית החולים ושירותי הדת</div>
      ${h.contacts && h.contacts.length ? `<div class="contacts">${h.contacts.map(ctx.contactHTML).join('')}</div>` : '<p class="fine">לא נמצאו טלפונים ממקור רשמי של בית החולים.</p>'}
      ${docCards(ctx, ['medical', 'mk-pikuach'])}
      ${h.src ? `<p class="fine">מקור הטלפונים: <button class="btn text" data-url="${esc(h.src)}">${esc(h.srcName)}</button></p>` : ''}
      <p class="fine">התוסף אינו פוסק הלכה. לשאלות טהרה: קו המידע של התאחדות טהרת הכהנים ${ctx.telChip(PHONE)}</p></div>`;
  }
  function railAbroad(ctx) {
    return { title: 'טיסות — ימי השבוע', count: 7, html: DAYS.map((d, i) => `<button class="rail-item${ctx.state.view === 'abroad' && fl.day === i ? ' on' : ''}" data-fl-day="${i}" data-view="abroad"><span class="name">יום ${d}</span><span class="badge">${dayList(i).length}</span></button>`).join('') };
  }
  function railHosp(ctx) {
    const H = ctx.HOSPITALS.filter(h => !h.abroad);
    return { title: 'בתי חולים', count: H.length, html: H.map(h => `<button class="rail-item${ctx.state.view === 'hosp' && ctx.state.hosp === h.id ? ' on' : ''}" data-hosp="${h.id}"><span class="name">${ctx.esc(h.name)}</span><span class="badge">${(HOSP_MAPS[h.id] || []).length ? '🗺' : ''}</span></button>`).join('') };
  }

  // ── מפה: שכבות האזורים האסורים לפי רמה, ובדיקת כתובת ──
  const center = L => [L.coords.reduce((s, p) => s + p[0], 0) / L.coords.length, L.coords.reduce((s, p) => s + p[1], 0) / L.coords.length];
  function layers() {
    const mk = (lvl, name, color, glyph) => {
      const ids = Object.keys(LINES).filter(i => LINES[i].level === lvl); if (!ids.length) return null;
      return { id: 'kh-' + ({ 'א': 'a1', 'ב': 'b2', 'ג': 'c3', A: 'oslo' })[lvl], name, glyph, sub: ids.length + ' אזורים',
        points: lvl === 'A' ? [] : ids.map(i => { const c = center(LINES[i]); return { lat: c[0], lon: c[1], id: '__line-' + i, label: LINES[i].name }; }),
        lines: ids.map(i => ({ coords: LINES[i].coords, closed: true, solid: true, color, label: `${lvl === 'A' ? 'שטח A' : 'אזור אסור לכהנים — ' + LV[lvl][0]} · ${LINES[i].city ? LINES[i].city + ' · ' : ''}${LINES[i].name}${LINES[i].resp ? ' — ' + LINES[i].resp : ''} · מקור: תוכנת הניווט של התאחדות טהרת הכהנים` })) };
    };
    return [mk('א', 'אזורים אסורים — רמה א', LV['א'][1], 'א'), mk('ב', 'אזורים אסורים — רמה ב', LV['ב'][1], 'ב'), mk('ג', 'אזורים אסורים — רמה ג', LV['ג'][1], 'ג'),
      mk('A', 'שטחי A (מתוכנת הניווט)', 'var(--color-outline, #757575)', 'A')].filter(Boolean);
  }
  function insideMsg(lat, lon) {
    const MC = window.MapCore; let near = null;
    for (const L of Object.values(LINES)) {
      const d = MC.distToRing([lat, lon], L.coords), inn = MC.inPoly([lat, lon], L.coords);
      const what = L.level === 'A' ? 'שטח A' : 'אזור אסור לכהנים (' + LV[L.level][0] + ')';
      if (inn) return `בתוך ${what}: ${L.city ? L.city + ' · ' : ''}${L.name}${L.resp ? ' — ' + L.resp : ''}. לפי תוכנת הניווט של ההתאחדות; לבירור: ${PHONE}`;
      if (d < 150 && (!near || d < near.d)) near = { d, L, what };
    }
    return near ? `כ-${Math.round(near.d)} מ' מ${near.what}: ${near.L.name}${near.L.city ? ' (' + near.L.city + ')' : ''}. לבירור: ${PHONE}` : 'לא נמצא אזור אסור במאגר בנקודה זו (המאגר אינו מלא — בכל ספק לשאול).';
  }

  window.SITE = {
    id: ID, title: 'טהרת כהנים', version: '3.4.3', lineZoom: 4, dataDate: 'כסליו תשפ"ז',
    store: 'https://otzaria.org/plugins/6af5c07506096e8fb9b1aaa1',   // דף התוסף בחנות (נוצר 12.11.2026, ממתין לאישור מנהל)
    splash: { img: 'web/img/242e0097f3.webp', text: 'פיתוח: Hadabadra<br>התוסף והחומר מוגשים על ידי התאחדות טהרת הכהנים' },
    planPath: 'kohanim-docs/STATUS.md', forumUrl: '', fieldActionId: 'find-kohanim', email: EMAIL, contactUrl: 'https://hakohanim.org/',
    bookRegex: /אהלות|טומאת מת|טומאת כהנים|הלכות אבל|שסט|שע|אמור/,
    cityPos: D.cityPos || {}, cityAka: {},
    text: {
      name: 'טהרת כהנים', home: 'כל הארץ', mapsWord: 'מפות', mapsWordCity: 'מפות לכהנים', areasWord: 'אזורים ונקודות', areasOnly: 'נקודות הפצה',
      noMapCity: 'אין מפה לעיר זו במאגר', areasCityWord: 'אזורים ונקודות הפצה', areasTitle: 'אזורים', areasSearch: 'אזורים ונקודות הפצה', areaCount: 'אזורים',
      areaWhole: 'אזור', areaNoNames: '', docsTitle: 'חוברות ומצגות', docsAll: 'כל החוברות', abroadBtn: 'טיסות', abroadCrumb: 'טיסות', hospsBtn: 'בתי חולים',
      docTag: 'חוברת', docTagTitle: 'יש חוברת או מצגת לעיר זו', railCities: 'ערים', railAbroad: 'טיסות', railHosp: 'בתי חולים',
      techumTitle: 'חוברות ומצגות לעיר', techumEmptyHTML: 'אין חוברת מיוחדת לעיר זו. המדריך הכללי — בכפתור "חוברות". לשאלות: קו המידע של ההתאחדות',
      techumFine: 'חוברות התאחדות טהרת הכהנים. אינן פסק הלכה — בכל ספק יש לשאול רב או להתקשר לקו המידע.',
      searchEmpty: 'אפשר לחפש עיר, רחוב, אתר, בית חולים או חוברת. למקום שאינו במאגר: קו המידע של התאחדות טהרת הכהנים, 08-3132020.',
      libTitle: 'קישורים וסרטונים', sourceSite: 'לאתר המדריך לכהנים', sourceContact: '', sourcePhone: 'קו המידע',
      noNear: 'אין מידע במאגר בקרבת המיקום', lineLayer: 'אזורים אסורים לכהנים', addMap: 'הוספת מפה משלי',
      fbPlaceholder: 'הערה, תיקון או מקום חסר — נשלח דרך אוצריא למפתחת (תיקון במידע עצמו — לקו המידע של ההתאחדות)',
      guideNote: 'להתמצאות בלבד ואינו פסק הלכה.',
      readmeNote: 'להתמצאות בלבד ואינו פסק הלכה — בכל ספק לשאול רב או את קו המידע 08-3132020.',
      mapFine: 'מיקומי הערים בקירוב. האזורים האסורים — מתוך תוכנת הניווט של התאחדות טהרת הכהנים (רמה א אדום, ב כתום, ג חום; שטחי A אפור). המאגר אינו מלא והמצב בשטח משתנה — אין לסמוך עליו להלכה; בכל ספק לשאול. המפות עצמן — בלשונית "רשימה".'
    },
    dom: {
      '.topbar-title': { text: 'טהרת כהנים' }, '#crumb': { text: 'כל הארץ' },
      '#q': { placeholder: 'עיר, רחוב, אתר, בית חולים או חוברת' },
      '#notice > span:nth-of-type(2)': { text: 'המידע להתמצאות בלבד ואינו פסק הלכה. המצב בשטח משתנה — בכל ספק יש לשאול רב או להתקשר לקו המידע.' },
      '#notice .notice-call': { text: 'קו המידע לכהנים · 08-313-2020', data: { phone: PHONE } },
      '#notice .notice-logo': { hidden: true },
      '#btnDocs': { title: 'חוברות, עלונים ומצגות' }, '#btnDocs .lbl': { text: 'חוברות' },
      '#btnLoc': { title: 'המיקום שלי — פתיחת העיר הקרובה' },
      '[data-sec="abroad"]': { text: 'טיסות' }, '#btnLang': { hidden: true }
    },
    areaGroups: [['areas', 'אזורים אסורים לכהנים (מתוכנת הניווט של ההתאחדות)'], ['dist', 'נקודות להשגת המדריך לכהנים והמפות']],
    orgs: [
      { name: 'התאחדות טהרת הכהנים — קו המידע', what: 'מידע אוטומטי ומענה אנושי (שלוחה * מענה אנושי, שלוחה 9 עדכונים) · ' + EMAIL, phone: PHONE, url: 'https://hakohanim.org/', src: 'חתימת ההתאחדות ואתר hakohanim.org' },
      { name: 'קו השיעורים — קורס טלפוני בטומאת כהנים', what: 'קורס מקיף: התפשטות הטומאה, חיבור אהלים, בדיקת בתי חולים, פיקוח נפש', phone: '08-3024364', url: '', src: 'אתר hakohanim.org' },
      { name: 'שירות לקוחות — תוכנת הניווט לכהנים', what: 'במייל בלבד: M083132020@gmail.com', phone: 'M083132020@gmail.com', url: 'https://gps.hakohanim.org/', src: 'מייל ההתאחדות' }],
    hospitalsExtra: [{ id: 'assaf', name: 'אסף הרופא (שמיר)', city: 'באר יעקב', contacts: [] }],
    sources: [
      ['ויקרא כא — "אמור אל הכהנים"', 'ויקרא', 'כא א'],
      ['רמב"ם — הלכות אבל, פרק ג', 'הלכות אבל|משנה תורה אבל', 'ג'],
      ['רמב"ם — הלכות טומאת מת', 'הלכות טומאת מת|משנה תורה טומאת מת', 'א'],
      ['שולחן ערוך יורה דעה — הלכות טומאת כהן (שסט)', 'שולחן ערוך יורה דעה', 'שסט']],
    openTasks: [
      'הסרטונים של ההתאחדות (כ-1.2GB) — כרגע קישורים בלבד; גדולים מדי לתוסף (מגבלת 50MB)',
      'ניווט במסלול שעוקף אזורים אסורים — כרגע באתר gps.hakohanim.org בלבד (דורש שרת ניתוב)',
      'לוח טיסות בזמן אמת — כרגע הלוח הקבוע; זמן אמת רק באתר flights.hakohanim.org',
      'עדכון אוטומטי של האזורים והלוח מהאתרים של ההתאחדות (כמו העדכון השבועי בגבולות עירוב)',
      'קישור כל עיר לעמודים הרלוונטיים בתוך המדריך לכהנים'],
    changelog: [['3.4.3', ['הורחב התרגום לאנגלית בממשק, כולל המפה וההדרכה שלה.', 'תוקן באנגלית: העיר רחובות מוצגת כ-Rehovot, וכפתור הרחובות במפה כ-Streets.']],
    ['3.4.2', ['גרסה משותפת עם גבולות עירוב (עדכון אוטומטי של מקורות העירוב) — בלי שינוי בתוכן של טהרת כהנים.']], ['3.4.1', ["הורחב התרגום לאנגלית בממשק."]],
    ['3.4.0', ["ממשק באנגלית ובורר שפה (לפי אוצריא / עברית / אנגלית)."]],
    ['3.3.5', ["בעמוד הכניסה מצוין שם המפתח: Hadabadra ([#50](https://github.com/Hadabadra/gvulot-eruv/issues/50)).", "הגדרות: מתגי גלולה במקום תיבות סימון — במסך הבחירה, באודות ובשורת ההמלצות ([#51](https://github.com/Hadabadra/gvulot-eruv/issues/51))."]],
    ['3.3.4', ["אין שינוי בטהרת כהנים: גרסה משותפת עם גבולות עירוב."]],
    ['3.3.3', ["סמל התוסף: הסמל של התאחדות טהרת הכהנים."]],
    ['3.3.2', ["עמוד הכניסה: התוסף והחומר מוגשים על ידי התאחדות טהרת הכהנים."]],
      ['3.3.1', ["דיווח מתוך התוסף נושא שוב את מספר הגרסה הנכון (במקום 3.1.4), וחלון \"מה חדש\" מופיע שוב אחרי עדכון ומראה את כל השינויים מאז הגרסה הקודמת ([#45](https://github.com/Hadabadra/gvulot-eruv/issues/45))", "מספר הטלפון לדיווח הוסר גם מיומן השינויים שבתוך התוסף, עד שהשלוחה תיבדק ([#40](https://github.com/Hadabadra/gvulot-eruv/issues/40))"]],
    ['3.3.0', ["בחלון אודות, בתחתית: \"כל הזכויות שמורות\" — בנוסף לייצוא ולהדפסה שכבר נושאים אותו ([#43](https://github.com/Hadabadra/gvulot-eruv/issues/43))", "\"הפניות ששלחתי\": ליד כל פנייה רואים אם נשלחה מאוצריא או מחכה לשליחה, ואת מספר הפנייה בגיט — מתעדכן לבד כשיש רשת, ו\"טופלה\" כשהיא נסגרת ([#37](https://github.com/Hadabadra/gvulot-eruv/issues/37))", "טהרת כהנים: יומן השינויים שבתוך התוסף מראה שוב את כל הגרסאות מ-3.2.0, כולל שורת הברכה ([#37](https://github.com/Hadabadra/gvulot-eruv/issues/37))"]],
    ['3.2.3', ["תוקנה קריסה בהעתקת קישור כשחלון התוסף אינו בפוקוס (הקוד המשותף ממקוואות) ([#66](https://github.com/Hadabadra/Mikvaot/issues/66))"]],
    ['3.2.2', ["🎉 **ברכות לחיים אליעזר שלמה** לרגל הצטרפותו להמשך הפיתוח, אחרי שחד בדרא, המפתח הראשי, השהה את עבודתו — ורוב תודות לו! רוצים לפרגן? [תנו לו כוכב בגיטהאב](https://github.com/shlomyeisenberg-LANG). מי שעוד רוצה לעזור בפיתוח — מוזמן.", "ההודעה בהגדרות: חד בדרא השהה את עבודתו, והפיתוח ממשיך; קישור לתת כוכב לחיים אליעזר שלמה ([#37](https://github.com/Hadabadra/gvulot-eruv/issues/37))"]],
    ['3.2.1', ["הוסר זמנית מספר הדיווח בטלפון, עד שהשלוחה תיבדק ותעבוד ([#40](https://github.com/Hadabadra/gvulot-eruv/issues/40))"]],
    ['3.2.0', ["טהרת כהנים: מציג ה-PDF לא קרס עוד כשהטעינה שלו מתעכבת — נטען מחדש לבד, ואם לא — הודעה ברורה ([#36](https://github.com/Hadabadra/gvulot-eruv/issues/36))","היסטוריית הפניות: ״📜 הפניות ששלחתי״ — כל פנייה במלואה, מצבה וקישור לגיט; דיווח בטלפון (הוסר זמנית ב-3.2.1) ([#37](https://github.com/Hadabadra/gvulot-eruv/issues/37))"]], ['3.1.5', ["מפה: הנקודות הן נעצים קטנים שהחוד שלהם במקום עצמו, במקום עיגולים גדולים שהסתירו את המפה ([#33](https://github.com/Hadabadra/gvulot-eruv/issues/33)).", "קובץ מפות: קובץ ה-MBTiles הגדול של מפת ישראל נטען עכשיו ([Prayer-pointA#67](https://github.com/Hadabadra/Prayer-pointA/issues/67)).", "יומן השינויים באודות נפתח בכפתור, וסגור כברירת מחדל ([#34](https://github.com/Hadabadra/gvulot-eruv/issues/34)).", "מסך פתיחה לשתי שניות עם סמל התאחדות טהרת הכהנים: ״מוגש על ידי התאחדות טהרת הכהנים״ ([#34](https://github.com/Hadabadra/gvulot-eruv/issues/34))."]], ['3.1.4', ['גרסה משותפת עם גבולות עירוב (עדכון אוטומטי של מקורות העירוב) — בלי שינוי בתוכן של טהרת כהנים.']], ['3.1.3', ["מפה: כפתור \"הורדת מפת ישראל איכותית\" ליד \"טעינת קובץ מפות…\" — קובץ PMTiles/MBTiles של ישראל מ-OpenStreetMap עם שמות בעברית, נבנה ומתעדכן אוטומטית ([Hadabadra/madaei-hatanach#536](https://github.com/Hadabadra/madaei-hatanach/issues/536))"]], ['3.1.2', ["כל ייצוא והדפסה (קבצים, PDF, הדפסה) נושאים \"כל הזכויות שמורות\" וקישור להורדת התוסף בחנות ובגיטהאב."]], ['3.1.1', ["גרסה משותפת עם גבולות עירוב: עדכון כיתובים במסך המפה, בלי שינוי בתוכן."]], ['3.1.0', ["עדכון מהתאחדות טהרת הכהנים (כ\"ט בכסלו): נוסף המדריך לכהנים באנגלית (Handbook For Kohanim); האזורים האסורים ולוח הטיסות עודכנו מתוכנת הניווט ומאתר הטיסות; מפת ההתמצאות באיכילוב הוסרה, כמו בתיקיית ההתאחדות."]], ['3.0.1', ["תיקון לחנות: גופני עמודי האתר עוברים דרך משתני העיצוב, כדי שהגרסה תתפרסם בחנות."]], ['3.0.0', ["חוברות: צופה חוברת נוח — גלילה רציפה או שני עמודים זה לצד זה, זום, מעבר לעמוד ודפדוף במקלדת (PageUp/PageDown, חצים). לחיצה על עמוד פותחת אותו בהגדלה.", "מפה: נקודות שנופלות זו על זו מתאחדות לעיגול עם מספר (לחיצה מקרבת), ושטחים קטנים מצוירים בקו דק — בלי כתמים. קובץ מפות: גם שטחים וכל JSON עם קו רוחב ואורך.", "הפיתוח מושהה. מחכים למי שרוצה להמשיך בפיתוח: https://github.com/Hadabadra/gvulot-eruv", "חדש וחשוב: בוחרים אילו כפתורים יופיעו באוצריא — באודות יש כרטיס עם מתג גלולה לכל כפתור. אפשר לאשר את ההרשאות ולהשאיר רק חלק מהכפתורים.", "ממשק האתר זהה לאתר: העמודים מוצגים עם העיצוב המקורי של האתר (צבעים, גופנים, פריסה).", "מפות: טעינת קובץ מפות מכל סוג — MBTiles, PMTiles, sqlitedb, ZIP של אריחים, GeoJSON, KML/KMZ, GPX, CSV. מפת רקע מקובץ נשמרת לפתיחה הבאה; קבצים גדולים נקראים בחלקים. מפות Windows מוצפנות ואי אפשר להציג אותן."]], ['2.4.0', ['חדש: חלון "מה חדש" אחרי עדכון, ו"כפתורים באוצריא" באודות — הסתרת כל כפתור בנפרד בלי לבטל הרשאה.']], ['2.3.0', ['ממשק האתר: בכניסה אפשר לבחור בין ממשק התוסף לבין עמוד האתר של ההתאחדות (hakohanim.org), בלי אינטרנט. הבחירה נשמרת, ואפשר להחליף בכל רגע בכפתור הגלובוס למעלה או באודות.',
      'קישורי האתר לחוברות נפתחים במציג של התוסף, ולטיסות, לתוכנת הניווט ולתיקיית החומרים — בכלים שבתוך התוסף.']], ['2.2.0', ['תוסף חדש, באותו ממשק של "גבולות עירוב": כל החומר של התאחדות טהרת הכהנים, באישורם — המדריך לכהנים, חוברת המרכזים הרפואיים, מידע לבין הזמנים, מראות כהונה, אמור ואמרת והמצגות, בלי אינטרנט מלבד ההורדה.',
      'מפות לכהנים: מירון, צפת, טבריה, חיפה, הר הזיתים, הר הרצל, קבר דוד והר ציון, קבר שמואל הנביא, הדסה, איכילוב, תל השומר, אסף הרופא, כביש 444, נחל השופט ואומן — עם הגדלה, סיבוב, ייצוא והדפסה.',
      'מפת האזורים האסורים מתוכנת הניווט של ההתאחדות (רמות א/ב/ג, ושטחי A), וחיפוש כתובת שמראה אם היא בתוך אזור אסור.',
      'טיסות: לוח הנחיתות הטמאות בטרמינל 3 לפי ימי השבוע, ובדיקת "נוחתים / ממריאים בשעה…" (משוער — זמן אמת באתר).',
      'נקודות להשגת המדריך והמפות בכל עיר, רבני בתי החולים, ומקורות ללימוד בספריית אוצריא.',
      'דיווח קריסה (מתג באודות), קישורי הורדה מ-GitHub ומהחנות בכל ייצוא, כפתור בשדה החיפוש של אוצריא.']]],
    views: { home: homeView, docs: docsView, abroad: flightsView, hosps: hospsView, hosp: hospView },
    rail: { abroad: railAbroad, hosp: railHosp },
    layers, insideMsg,
    map: () => ({ layerId: 'kohanim', glyph: 'כ', layerName: 'ערים עם מידע לכהנים', self: ID, forumUrl: '', issueUrl: 'https://github.com/Hadabadra/gvulot-eruv/issues',
      pickLabel: 'פתיחת העיר', nearbyLabel: 'ערים קרובות', future: ['ניווט שעוקף אזורים אסורים (כרגע באתר ההתאחדות)', 'עדכון אוטומטי של האזורים מתוכנת הניווט'],
      guide: [{ t: 'אזורים אסורים לכהנים', d: `${levelCount('א')} אזורים ברמה א, ${levelCount('ב')} ברמה ב ו-${levelCount('ג')} ברמה ג, מתוך תוכנת הניווט של התאחדות טהרת הכהנים. חיפוש כתובת עם מספר בית מראה אם היא בתוך אזור. להתמצאות בלבד — המאגר אינו מלא.` },
        { t: 'ערים', d: 'כל נקודה היא עיר עם מפות או אזורים. "פתיחת העיר" מציגה את המפות, החוברות, האזורים ונקודות ההפצה.' }] }),
    halachaHTML: ctx => `<p>החומר בתוסף הוא של <b>התאחדות טהרת הכהנים</b> (בראשות הגר"ד מונק, הגר"א בייפוס והגר"י לומברד), באישורם.
      התוסף אינו פוסק הלכה ואינו קובע אם מקום מותר או אסור — הוא מרכז את המידע כדי להקל על הבירור.</p>
      <p>המצב בשטח משתנה (קברים שנמצאו, מנופים, נפטרים בבתי חולים ובטיסות). בכל ספק: קו המידע ${ctx.telChip(PHONE)} (מידע אוטומטי ומענה אנושי) או רב.</p>
      ${docCards(ctx, ['madrich', 'mk-summary', 'chevra-kadisha'])}`,
    aboutHTML: ctx => `<p>טהרת כהנים ${ctx.VERSION} · מאת לזש"ק לרמב"ר ומבק"י. כל החומר — המדריך, החוברות, המפות, האזורים ולוח הטיסות — מאת <b>התאחדות טהרת הכהנים</b> (hakohanim.org), באישורם, בתוך התוסף ובלי צורך באינטרנט.</p>
      <p>הממשק משותף עם התוסף "גבולות עירוב" (אותו קוד, באותו מאגר): כל שיפור בממשק מגיע לשניהם, ושניהם יוצאים באותה גרסה.
      <button class="btn text" data-plugin="com.hadabadra.gvulot-eruv">פתיחת גבולות עירוב</button></p>
      <div class="levels">
        <div class="level done"><span class="dot">1</span><div><b>החומר בתוך התוסף</b>${ctx.DOCS.length} חוברות ומצגות ו-${D.maps.length} מפות; הסרטונים — קישורים בלבד (גדולים מדי).</div></div>
        <div class="level done"><span class="dot">2</span><div><b>אזורים על המפה</b>${Object.keys(LINES).length} מצולעים מתוכנת הניווט, ובדיקת כתובת.</div></div>
        <div class="level part"><span class="dot">3</span><div><b>טיסות</b>לוח קבוע ובדיקת שעה; זמן אמת — באתר ההתאחדות.</div></div>
        <div class="level"><span class="dot">4</span><div><b>ניווט שעוקף אזורים</b>כרגע רק באתר gps.hakohanim.org.</div></div>
      </div><p>הנתונים נאספו ב-${ctx.esc(D.built)}.</p>`
  };

  // ── ממשק באנגלית (טהרת כהנים) ────────────────────────────────────────────
  // אותה שיטה כמו בממשק המשותף (i18n.js): מילון החלפת טקסט מדויק + MutationObserver
  // אחרי כל ציור, ובחירת שפה לפי אוצריא / עברית / English (הבורר ב-i18n.js).
  // site.js נטען לפני i18n.js, ולכן המילון נכנס ל-MapUI.EN וה-i18n המשותף ממזג אותו.
  // תוכן — כותרות חוברות, טקסטים הלכתיים, מקורות, שמות חיבורים ויומן השינויים — נשאר בעברית.
  // כאן רק מחרוזות ממשק של טהרת כהנים (מסכים, כותרות, כפתורים, מונים, הודעות).
  const DAY_EN = { 'ראשון': 'Sunday', 'שני': 'Monday', 'שלישי': 'Tuesday', 'רביעי': 'Wednesday', 'חמישי': 'Thursday', 'שישי': 'Friday', 'שבת': 'Shabbat' };
  const LEVEL_EN = { 'א': 'A', 'ב': 'B', 'ג': 'C' };
  const EN = {
    // ── שם, כותרת, הודעת הפתיח ──
    'טהרת כהנים': 'Taharat Kohanim',
    'טהרת כהנים — מידע מעודכן לחודש כסליו תשפ"ז': 'Taharat Kohanim — updated for Kislev 5787',
    'המידע להתמצאות בלבד ואינו פסק הלכה. המצב בשטח משתנה — בכל ספק יש לשאול רב או להתקשר לקו המידע.':
      'For orientation only; this is not a halachic ruling. Conditions change — when in doubt, ask a rabbi or call the information line.',
    'קו המידע לכהנים · 08-313-2020': 'Kohanim information line · 08-313-2020',
    'המידע להתמצאות בלבד ואינו פסק הלכה. בכל ספק — קו המידע של ההתאחדות או רב.': 'For orientation only; not a halachic ruling. When in doubt — the Union information line or a rabbi.',
    'פיתוח: Hadabadra': 'Developed by Hadabadra',
    'התוסף והחומר מוגשים על ידי התאחדות טהרת הכהנים': 'The plugin and material are presented by the Union for Taharat HaKohanim',
    // ── סרגל עליון וחיפוש ──
    'חוברות, עלונים ומצגות': 'Booklets, bulletins and presentations',
    'יש חוברת או מצגת לעיר זו': 'This city has a booklet or presentation',
    'עיר, רחוב, אתר, בית חולים או חוברת': 'City, street, site, hospital or booklet',
    'אפשר לחפש עיר, רחוב, אתר, בית חולים או חוברת. למקום שאינו במאגר: קו המידע של התאחדות טהרת הכהנים, 08-3132020.':
      'You can search a city, street, site, hospital or booklet. For a place not in the database: the Union information line, 08-3132020.',
    'הוספת מפה משלי': 'Add my own map',
    'קו המידע': 'Information line',
    'מידע': 'Information',
    // ── דף הבית ──
    'מפת האזורים': 'Areas map',
    'המדריך והמידע העיקרי': 'The guide and main information',
    'כל החוברות, העלונים והמצגות': 'All booklets, bulletins and presentations',
    'ערים ואתרים': 'Cities and sites',
    'נקודות הפצה': 'Distribution points',
    'מפות לכהנים': 'Kohanim maps',
    'אזורים ונקודות הפצה': 'areas and distribution points',
    'אזורים ונקודות': 'Areas and points',
    'אזורים': 'Areas',
    'חוברות ומצגות': 'Booklets and presentations',
    'חוברות ומצגות לעיר': 'Booklets and presentations for the city',
    'חוברות התאחדות טהרת הכהנים. אינן פסק הלכה — בכל ספק יש לשאול רב או להתקשר לקו המידע.':
      'Booklets of the Union for Taharat HaKohanim. They are not halachic rulings — when in doubt, ask a rabbi or call the information line.',
    'אין חוברת מיוחדת לעיר זו. המדריך הכללי — בכפתור "חוברות". לשאלות: קו המידע של ההתאחדות':
      'There is no special booklet for this city. The general guide is in the "Booklets" button. Questions: the Union information line',
    'אין מפה לעיר זו במאגר': 'No map for this city in the database',
    'אין מידע במאגר בקרבת המיקום': 'No information in the database near this location',
    'אזורים אסורים לכהנים': 'Areas forbidden to kohanim',
    'אזורים אסורים לכהנים (מתוכנת הניווט של ההתאחדות)': 'Areas forbidden to kohanim (Union navigation app)',
    'נקודות להשגת המדריך לכהנים והמפות': 'Points for getting the kohanim guide and the maps',
    'רמה א': 'Level A', 'רמה ב': 'Level B', 'רמה ג': 'Level C',
    'כולו': 'whole',
    'אזור': 'Area',
    'אזור אסור לכהנים': 'Area forbidden to kohanim',
    'שטח A': 'Area A',
    'שטחי A (מתוכנת הניווט)': 'Area A (navigation app)',
    'אזורים אסורים — רמה א': 'Forbidden areas — level A',
    'אזורים אסורים — רמה ב': 'Forbidden areas — level B',
    'אזורים אסורים — רמה ג': 'Forbidden areas — level C',
    'לא נמצא אזור אסור במאגר בנקודה זו (המאגר אינו מלא — בכל ספק לשאול).':
      'No forbidden area found in the database at this point (the database is incomplete — when in doubt, ask).',
    'מיקומי הערים בקירוב. האזורים האסורים — מתוך תוכנת הניווט של התאחדות טהרת הכהנים (רמה א אדום, ב כתום, ג חום; שטחי A אפור). המאגר אינו מלא והמצב בשטח משתנה — אין לסמוך עליו להלכה; בכל ספק לשאול. המפות עצמן — בלשונית "רשימה".':
      'City locations are approximate. The forbidden areas come from the Union navigation app (level A red, B orange, C brown; Area A gray). The database is incomplete and conditions change — do not rely on it for halacha; when in doubt, ask. The maps themselves are in the "List" tab.',
    'להתמצאות בלבד ואינו פסק הלכה.': 'For orientation only; not a halachic ruling.',
    'להתמצאות בלבד ואינו פסק הלכה — בכל ספק לשאול רב או את קו המידע 08-3132020.': 'For orientation only; not a halachic ruling — when in doubt, ask a rabbi or call the information line 08-3132020.',
    // ── חוברות, עלונים ומצגות ──
    'כל החוברות של התאחדות טהרת הכהנים בתוך התוסף ובלי אינטרנט: דפדוף, הגדלה, הדפסה ושמירה של עמוד. (התמונות דחוסות כדי שהכל ייכנס לתוסף.)':
      'All the booklets of the Union for Taharat HaKohanim, inside the plugin and with no internet: paging, zoom, print and save a page. (The images are compressed so everything fits in the plugin.)',
    'מדריכים ומידע': 'Guides and information',
    'מפות, הדרכות ומצגות הדרכה': 'Maps, tours and training presentations',
    'מראות כהונה — חוברות הלכתיות': 'Marot Kehuna — halachic booklets',
    'אמור ואמרת — עלונים הלכתיים': 'Emor VeAmarta — halachic bulletins',
    'מצגות הלכתיות': 'Halachic presentations',
    'סרטוני הדרכה והלכה (Google Drive — כשיש אינטרנט)': 'Instruction and halacha videos (Google Drive — with internet)',
    'קבצים נוספים': 'More files',
    'אתרים ויישומים של ההתאחדות': 'Union websites and apps',
    'אתר המדריך לכהנים': 'Kohanim guide website',
    'ניווט לכהנים — באתר (מסלול שעוקף אזורים אסורים)': 'Kohanim navigation — website (route that avoids forbidden areas)',
    'ניווט לכהנים — אפליקציה לאנדרואיד': 'Kohanim navigation — Android app',
    'מידע טיסות לכהנים — זמן אמת': 'Kohanim flight information — real time',
    'כל החומרים בתיקיית Google Drive של ההתאחדות': 'All the material in the Union Google Drive folder',
    'קישורים וסרטונים': 'Links and videos',
    'הסרטונים (כ-1.2GB) גדולים מדי לתוסף, ולכן הם קישורים לתיקיית ההתאחדות ב-Google Drive — נפתחים בדפדפן כשיש אינטרנט.':
      'The videos (about 1.2GB) are too big for the plugin, so they are links to the Union Google Drive folder — they open in a browser when there is internet.',
    // ── טיסות ──
    'טיסות': 'Flights',
    'טיסות — נחיתות טמאות בנתב"ג טרמינל 3': 'Flights — tumah landings at Ben Gurion, Terminal 3',
    'אדום: 20 הדקות הראשונות מהנחיתה · כתום: השעה שאחריהן': 'Red: the first 20 minutes after landing · orange: the hour after',
    'לפי הלוח הקבוע נוחתות בשעה שאחרי הנחיתה שלכם:': 'On the fixed board these land in the hour after your landing:',
    'לפי הלוח הקבוע נוחתות בשלוש השעות שלפני ההמראה:': 'On the fixed board these land in the three hours before your departure:',
    'לפי אתר הטיסות: מומלץ להזדרז לצאת מהטרמינל ולבדוק שוב.': 'According to the flight site: it is best to leave the terminal quickly and check again.',
    'לפי אתר הטיסות יש הוראות מתאימות (המתנה מחוץ לטרמינל או בחדר טיפול בחיות) — לבדוק באתר או בקו המידע.': 'According to the flight site there are specific instructions (waiting outside the terminal or in the animal-care room) — check the site or the information line.',
    'הלוח משוער ועלול להשתנות; בכל ספק — לשאול רב או להתקשר': 'The board is approximate and may change; when in doubt, ask a rabbi or call',
    'בדיקה בזמן אמת': 'Real-time check',
    'בדיקת טיסה שלי': 'My flight check',
    'נוחתים בנתב"ג בשעה': 'Landing at Ben Gurion at',
    'ממריאים מנתב"ג בשעה': 'Departing from Ben Gurion at',
    'אין נחיתות טומאות בלוח הקבוע ליום זה.': 'No tumah landings on the fixed board for this day.',
    'מקור: flights.hakohanim.org — התאחדות טהרת הכהנים (הנתונים שם מ-aviationstack). שכבת המידע לכהנים מבוססת על כללים של המערכת ואינה פסק הלכה. בכל ספק יש להיוועץ ברב.':
      'Source: flights.hakohanim.org — the Union for Taharat HaKohanim (their data comes from aviationstack). The kohanim information layer is based on the system rules and is not a halachic ruling. When in doubt, ask a rabbi.',
    'אדום — הדקות הראשונות מהנחיתה · כתום: השעה שאחריהן': 'Red: the first minutes after landing · orange: the hour after',
    'טיסות — ימי השבוע': 'Flights — weekdays',
    // ── בתי חולים ──
    'בתי חולים': 'Hospitals',
    'בתי חולים ומרכזים רפואיים': 'Hospitals and medical centers',
    'חוברת המרכזים הרפואיים והלכות פיקוח נפש, מפות לכהנים של בתי החולים, ורב בית החולים — רק ממקורות רשמיים.':
      'The medical centers and pikuach nefesh booklet, kohanim maps of the hospitals, and the hospital rabbi — from official sources only.',
    'מפות בתי חולים לכהנים': 'Hospital maps for kohanim',
    'רב בית החולים ושירותי הדת': 'Hospital rabbi and religious services',
    'מספרי רבני בתי החולים מעמודי שירותי הדת הרשמיים (כמו בתוסף גבולות עירוב). שאלות טהרה לכהנים — קו המידע של ההתאחדות':
      'The hospital rabbi numbers come from the official religious-services pages (as in the Eruv Borders plugin). Tahara questions for kohanim — the Union information line',
    'לא נמצאו טלפונים ממקור רשמי של בית החולים.': 'No phone numbers were found in an official source of the hospital.',
    'מקור הטלפונים:': 'Source of the phone numbers:',
    'התוסף אינו פוסק הלכה. לשאלות טהרה: קו המידע של התאחדות טהרת הכהנים': 'The plugin does not rule on halacha. For tahara questions: the Union for Taharat HaKohanim information line',
    // ── אודות ומידע הלכתי ──
    'החומר בתוך התוסף': 'The material inside the plugin',
    'אזורים על המפה': 'Areas on the map',
    'ניווט שעוקף אזורים': 'Navigation that avoids areas',
    'ללימוד: מקורות בספריית אוצריא': 'For study: sources in the Otzaria library',
    'המדריך לכהנים — התאחדות טהרת הכהנים': 'Kohanim Guide — Union for Taharat HaKohanim',
    'אסף הרופא (שמיר)': 'Assaf HaRofeh (Shamir)',
    'שערי צדק': 'Shaare Zedek', 'הדסה עין כרם': 'Hadassah Ein Kerem', 'מעיני הישועה': "Ma'ayanei HaYeshua", 'לניאדו': 'Laniado',
    'בילינסון (רבין)': 'Beilinson (Rabin)', 'שניידר': 'Schneider', 'איכילוב': 'Ichilov', 'הדסה הר הצופים': 'Hadassah Mount Scopus',
    'פתיחת גבולות עירוב': 'Open Eruv Borders',
    'גלילה': 'Scroll', 'שני עמודים': 'Two pages', 'חזרה': 'Back', 'מעבר לעמוד': 'Go to page',
    'הקודם (PageUp)': 'Previous (PageUp)', 'הבא (PageDown)': 'Next (PageDown)',
    'החוברת כולה': 'The whole booklet', 'שמירה': 'Save',
    '© כל הזכויות שמורות — טהרת כהנים, תוסף לאוצריא מאת Hadabadra (חד בדרא).': '© All rights reserved — Taharat Kohanim, an Otzaria plugin by Hadabadra (Chad Bedera).',
    'מעבר לממשק האתר': 'Go to the website interface',
    'מסך בחירה בכניסה הבאה': 'Show the choice screen next time',
    // ── ערים (תוויות מקום של המאגר) ──
    'ירושלים': 'Jerusalem', 'טבריה': 'Tiberias', 'צפת': 'Tzfat', 'מירון': 'Meron', 'חיפה': 'Haifa', 'תל אביב': 'Tel Aviv',
    'רמת גן': 'Ramat Gan', 'באר יעקב': "Be'er Ya'akov", 'באר שבע': "Be'er Sheva", 'עכו': 'Akko', 'אומן (אוקראינה)': 'Uman (Ukraine)',
    'אופקים': 'Ofakim', 'אכזיב': 'Achziv', 'אלעד': 'Elad', 'ארבל': 'Arbel', 'אשדוד': 'Ashdod', 'אשקלון': 'Ashkelon',
    'בין גזית לעפולה': 'Between Gazit and Afula', 'בין יקנעם להזורע': 'Between Yokneam and HaZorea', 'בית לחם': 'Beit Lehem',
    'בית שמש': 'Beit Shemesh', 'ביתר A': 'Beitar A', 'ביתר B': 'Beitar B', 'בני ברק': 'Bnei Brak', 'ברעם': 'Baram',
    'גבעת זאב': "Giv'at Ze'ev", 'גבעתיים': "Giv'atayim", 'גוש חלב': 'Gush Halav', 'דימונה': 'Dimona', 'דפנה': 'Dafna',
    'הר יונה': 'Har Yona', 'הרצליה': 'Herzliya', 'זכרון יעקב': "Zichron Ya'akov", 'חברון': 'Hebron', 'חדרה': 'Hadera',
    'חצור': 'Hatzor', 'טירת הכרמל': 'Tirat Carmel', 'יגור': 'Yagur', 'יער ביריה': 'Biriya Forest', 'כביש 5': 'Road 5',
    'כביש 65': 'Road 65', 'כביש 70': 'Road 70', 'כביש 90': 'Road 90', 'כבישים בין-עירוניים': 'Intercity roads',
    'כבישים ושטחים פתוחים': 'Roads and open areas', 'כפר סבא': 'Kfar Saba', 'כרמיאל': "Karmi'el", 'לוד': 'Lod',
    'ליד צומת ישע': 'Near Yishai junction', 'מודיעין עילית': "Modi'in Illit", 'מזכרת בתיה': 'Mazkeret Batya', 'מטולה': 'Metula',
    'נחל השופט': 'Nahal HaShofet', 'נחשונים': 'Nachshonim', 'נתיבות': 'Netivot', 'נתניה': 'Netanya', 'עוספיא': 'Isfiya',
    'עילבון': 'Eilabun', 'עמוקה': 'Amuka', 'עמנואל': 'Emmanuel', 'עמק הירדן': 'Jordan Valley', 'עפולה': 'Afula', 'ערד': 'Arad',
    'פרדס חנה': 'Pardes Hanna', 'פרוד': 'Parod', 'פתח תקוה': 'Petah Tikva', 'פתח תקווה': 'Petah Tikva', 'ציפורי': 'Tzippori',
    'קדש': 'Kedesh', 'קרית ארבע': 'Kiryat Arba', 'קרית גת': 'Kiryat Gat', 'קרית יערים': "Kiryat Ye'arim",
    'קרית מלאכי': 'Kiryat Malachi', 'קרית שמונה': 'Kiryat Shmona', 'ראש העין': "Rosh Ha'Ayin", 'ראש פינה': 'Rosh Pina',
    'רחובות': 'Rehovot', 'רכסים': 'Rechasim', 'רמות נפתלי': 'Ramot Naftali', 'רמלה': 'Ramla', 'רמת השרון': 'Ramat HaSharon',
    'שדה נחמיה': 'Sde Nehemia', 'שילה': 'Shilo', 'שפיים': 'Shefayim', 'תל ציון': 'Tel Zion', 'תל רגב': 'Tel Regev', 'תפרח': 'Tifrach',
    'לפי הלוח הקבוע לא נמצאה נחיתה של טיסה טמאה בשעה שאחרי הנחיתה שלכם. הלוח משוער — ביום הטיסה יש לבדוק שוב באתר או בקו המידע.':
      'On the fixed board no tumah flight was found landing in the hour after your landing. The board is approximate — on the day of the flight, check again on the site or the information line.',
    'לפי הלוח הקבוע לא נמצאה נחיתה של טיסה טמאה בשלוש השעות שלפני ההמראה. הלוח משוער — ביום הטיסה יש לבדוק שוב באתר או בקו המידע.':
      'On the fixed board no tumah flight was found landing in the three hours before your departure. The board is approximate — on the day of the flight, check again on the site or the information line.'
  };
  Object.assign(EN, Object.fromEntries(Object.entries(DAY_EN).map(([k, v]) => [k, v])));
  Object.assign(EN, Object.fromEntries(Object.entries(DAY_EN).map(([k, v]) => ['יום ' + k, v])));
  // מחרוזות עם מספרים, שמות משתנים או שבירת שורה — לא מתאימות להחלפה מדויקת
  const EN_P = [
    [/^(\d+) מפות, (\d+) חוברות ומצגות, (\d+) אזורים אסורים על המפה ולוח טיסות — מאת התאחדות טהרת הכהנים, באישורם, בלי צורך באינטרנט\.$/,
      '$1 maps, $2 booklets and presentations, $3 forbidden areas on the map and a flights board — from the Union for Taharat HaKohanim, with their approval, with no internet needed.'],
    [/^בעוד (\d+) ערים יש נקודות להשגת המדריך והמפות — בחיפוש או ברשימת הערים בצד\.$/, 'In $1 more cities there are points for getting the guide and the maps — in search or in the city list at the side.'],
    [/^(\d+) מפות לכהנים · (\d+) אזורים ונקודות הפצה$/, '$1 kohanim maps · $2 areas and distribution points'],
    [/^בדיקת טיסה שלי — יום (.+)$/, (m, d) => 'My flight check — ' + (DAY_EN[d] || d)],
    [/^לוח הטומאה — יום (.+) \((\d+) נחיתות\)$/, (m, d, n) => 'Tumah board — ' + (DAY_EN[d] || d) + ' (' + n + ' landings)'],
    [/^הלוח הקבוע לפי ימי השבוע, מתוך אתר הטיסות של התאחדות טהרת הכהנים \(נאסף (.+)\)\. משוער בלבד: איחורים והקדמות מופיעים רק באתר עצמו, בזמן אמת\.$/,
      'The fixed board by weekday, from the Union flight site (collected $1). Approximate only: delays and early arrivals show only on the site itself, in real time.'],
    [/^אדום — (\d+) הדקות הראשונות מהנחיתה; כתום — השעה שאחריהן\. הצבעים להתמצאות בלבד, למי שמגיע לטרמינל או לתחנת הרכבת \(כמו באתר\)\./, 'Red — the first $1 minutes after landing; orange — the hour after. The colors are for orientation only, for anyone reaching the terminal or the train station (as on the website).'],
    [/^מ-([A-Z]{3})$/, 'from $1'],
    [/^עודכן (\d{4}-\d{2}-\d{2})\.$/, 'Updated $1.'],
    [/^התאחדות טהרת הכהנים, באישורם\. ([\s\S]+?)\s+עודכן (\d{4}-\d{2}-\d{2})\.$/, (m, note, d) => 'Union for Taharat HaKohanim, with their approval. ' + (EN[note.trim()] || note.trim()) + '\n      Updated ' + d + '.'],
    [/^יום (.+)$/, (m, d) => 'Day ' + (DAY_EN[d] || d)],
    [/^רמה ([אבג])$/, (m, l) => 'Level ' + (LEVEL_EN[l] || l)],
    [/^אזור אסור לכהנים — (רמה [אבג]) ·/, (m, l) => 'Area forbidden to kohanim — ' + (EN[l] || l) + ' ·'],
    [/^שטחי A \(מתוכנת הניווט\)$/, 'Area A (navigation app)'],
    [/^(\d+) אזורים$/, '$1 areas'],
    [/^עותק של (\d+) עמודים מ-(.+?) בתוך התוסף \(נאסף (.+)\)\.$/, (m, n, from, d) => 'A copy of ' + (n === '1' ? 'one page' : n + ' pages') + ' from ' + from + ' inside the plugin (collected ' + d + ').'],
    [/^עותק של עמוד אחד מ-(.+?) בתוך התוסף \(נאסף (.+)\)\.$/, 'A copy of one page from $1 inside the plugin (collected $2).'],
    // "בית חולים · עיר" — מתרגם רק כאשר שני החלקים במילון (תוויות של המאגר)
    [/^(.+?) · (.+)$/, (m, a, b) => (EN[a] && EN[b]) ? EN[a] + ' · ' + EN[b] : m]
  ];
  // תוצאת "בדיקת טיסה שלי" כשנמצאה טיסה: רשימת הטיסות והמשפטים שאחריה הם צומת טקסט אחד
  EN_P.push([/^([\s\S]*?\) ב-\d\d:\d\d)\.\s+(לפי אתר הטיסות[^\n]*)\s+(הלוח משוער ועלול להשתנות; בכל ספק — לשאול רב או להתקשר)$/,
    (m, list, rec, board) => list.replace(/\) ב-(\d\d:\d\d)/g, ') at $1') + '. ' + (EN[rec.trim()] || rec.trim()) + ' ' + EN[board]]);
  // כפתורי מציג החוברות (סמל + מילה) ושורות ההסבר הקצרות באודות
  EN_P.push(
    [/^([▤▥✕]) (גלילה|שני עמודים|חזרה)$/, (m, icon, w) => icon + ' ' + EN[w]],
    [/^(\d+) חוברות ומצגות ו-(\d+) מפות; הסרטונים — קישורים בלבד \(גדולים מדי\)\.$/, '$1 booklets and presentations and $2 maps; the videos are links only (too big).'],
    [/^(\d+) מצולעים מתוכנת הניווט, ובדיקת כתובת\.$/, '$1 polygons from the navigation app, and an address check.'],
    [/^לוח קבוע ובדיקת שעה; זמן אמת — באתר ההתאחדות\.$/, 'A fixed board and a time check; real time — on the Union website.'],
    [/^כרגע רק באתר gps\.hakohanim\.org\.$/, 'For now only on the gps.hakohanim.org website.'],
    [/^הנתונים נאספו ב-(\d{4}-\d{2}-\d{2})\.$/, 'Data collected $1.']);
  // המילון נכנס למילון המשותף לפני ש-i18n.js מעתיק אותו
  if (window.MapUI) window.MapUI.EN = Object.assign({}, window.MapUI.EN || {}, EN);
  // מחרוזות דינמיות (מונה, שם יום) — שלב נוסף באותה שיטה, פעיל רק כשהממשק באנגלית
  (function () {
    const ATTRS = ['title', 'placeholder', 'aria-label', 'alt'];
    const tr = s => {
      const t = String(s == null ? '' : s).trim(); if (!t || !/[א-ת]/.test(t)) return null;
      for (const [re, to] of EN_P) if (re.test(t)) return String(s).replace(t, t.replace(re, to));
      return null;
    };
    function apply(root) {
      if (root.nodeType === 3) { const r = tr(root.nodeValue); if (r !== null && r !== root.nodeValue) root.nodeValue = r; return; }
      if (!root.querySelectorAll) return;
      const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const nodes = [];
      while (tw.nextNode()) nodes.push(tw.currentNode);
      for (const n of nodes) {
        if (n.parentElement && n.parentElement.closest('textarea,script,style,pre,.no-i18n')) continue;
        const r = tr(n.nodeValue); if (r !== null && r !== n.nodeValue) n.nodeValue = r;
      }
      const els = [root, ...root.querySelectorAll('[title],[placeholder],[aria-label],[alt]')];
      for (const el of els) for (const a of ATTRS) { const v = el.getAttribute && el.getAttribute(a); if (v) { const r = tr(v); if (r !== null && r !== v) el.setAttribute(a, r); } }
    }
    let observer = null;
    const english = () => !!(window.ERUV_I18N && window.ERUV_I18N.lang === 'en');
    function start() {
      if (observer || typeof MutationObserver === 'undefined' || !document.body) return;
      observer = new MutationObserver(ms => {
        if (!english()) return;
        for (const m of ms) {
          if (m.type === 'attributes') apply(m.target);
          else if (m.type === 'characterData') apply(m.target);
          else for (const n of m.addedNodes) n.nodeType === 1 ? apply(n) : n.nodeType === 3 && apply(n);
        }
      });
      observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    }
    function sync() {
      if (!english()) { if (observer) { observer.disconnect(); observer = null; } return; }
      try { apply(document.body); } catch (e) { /* תקלה בתרגום לא שוברת את התוסף */ }
      start();
    }
    if (typeof MutationObserver !== 'undefined') new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync); else sync();
    window.addEventListener('load', sync);
    setTimeout(sync, 0);
  })();
})();
