/* הפניות ששלחתי — מצב השליחה ומספר ה-Issue (#37, כמו resolveReportIssues בעינים למקרא).
   נטען אחרי shared/report/report-history.js ומוסיף לו: (1) מצב לכל פנייה — נשלחה מאוצריא או מחכה לשליחה
   בתור של אוצריא (נשלחת כשיש רשת או נאספת ע״י תוכנת הגמ״ח); (2) מספר ה-Issue שנפתח בגיט, שנמצא בחיפוש
   ב-api.github.com (עד 8 פניות בכל פתיחה, רק כשיש רשת), ו״טופל״ כשה-Issue נסגר. */
(function () {
  'use strict';
  var H = window.HB_REPORTS; if (!H || H.__issues) return;
  var KEY = 'hb_report_history_v1', API = 'https://api.github.com/search/issues?per_page=1&q=';
  function save(l) {
    try { localStorage.setItem(KEY, JSON.stringify(l.slice(-300))); } catch (e) {}
    try { window.Otzaria && Otzaria.call('storage.set', { key: KEY, value: l.slice(-300) }).catch(function () {}); } catch (e) {}
  }
  // מצב השליחה: תשובת feedback.report ‏'queued' = נשמר בתור, אחרת נשלח
  function wrap() {
    if (!window.Otzaria || !Otzaria.call || Otzaria.call.__hbIssues) return;
    var prev = Otzaria.call;
    var w = function (m, a) {
      var p = prev.apply(this, arguments);
      if (m === 'feedback.report' && p && p.then) p.then(function (r) {
        var d = r && (r.data !== undefined ? r.data : r);
        if (!r || r.success === false || d === 'cancelled') return;
        var l = H.list(), x = l[l.length - 1];
        if (x && !x.sent && Date.now() - new Date(x.at).getTime() < 60000) { x.sent = d === 'queued' ? 'queued' : 'sent'; save(l); }
      }).catch(function () {});
      return p;
    };
    w.__hbWrapped = prev.__hbWrapped; w.__hbIssues = true; Otzaria.call = w;
  }
  wrap(); setTimeout(wrap, 2000);

  async function fetchJSON(url) {
    var O = window.Otzaria, isIt = function (x) { return x && typeof x[Symbol.asyncIterator] === 'function'; };
    if (!O) { var r = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } }); if (!r.ok) throw new Error('http'); return r.json(); }
    var it = O.call('network.fetchStream', { url: url, method: 'GET', headers: { Accept: 'application/vnd.github+json' }, timeoutMs: 12000 });
    if (!isIt(it) && it && it.then) it = await it;
    if (!isIt(it) && it && isIt(it.data)) it = it.data;
    if (!isIt(it)) throw new Error('network');
    var t = ''; for await (var c of it) { if (c && typeof c.body === 'string' && c.type !== 'response') t += c.body; }
    return JSON.parse(t);
  }
  function label(r) {
    var s = r.sent === 'queued' ? '⏳ מחכה לשליחה' : r.sent === 'sent' ? '✓ נשלחה מאוצריא' : '';
    if (r.issue) s += (s ? ' · ' : '') + '#' + r.issue + (r.issueState === 'closed' ? ' — טופלה' : '');
    return s;
  }
  function mark(ov, l) {
    ov.querySelectorAll('[data-i]').forEach(function (el) {
      var r = l[+el.dataset.i], s = r && label(r), old = el.querySelector('.hbri');
      if (!s) return; if (old) old.textContent = s; else { var sp = document.createElement('span'); sp.className = 'hbrh-st hbri'; sp.textContent = s; el.appendChild(document.createTextNode(' ')); el.appendChild(sp); }
    });
  }
  async function resolve(ov, l) {
    if (navigator.onLine === false) return;
    var repo = window.HB_REPORTS_REPO || '', all = H.list(), changed = false, tries = 0;
    if (repo.indexOf('/') < 0) return;
    for (var i = 0; i < l.length && tries < 8; i++) {
      var r = l[i]; if (!r || !r.title || r.issueState === 'closed') continue;
      tries++;
      try {
        var q = 'repo:' + repo + ' is:issue in:title "' + String(r.title).replace(/^\[[^\]]*\]\s*/, '').replace(/"/g, '').slice(0, 70) + '"';
        var it = (await fetchJSON(API + encodeURIComponent(q))).items; it = it && it[0];
        if (it && it.number && (it.number !== r.issue || it.state !== r.issueState)) {
          r.issue = it.number; r.issueState = it.state; changed = true;
          all.forEach(function (x) { if (x.at === r.at && x.title === r.title) { x.issue = it.number; x.issueState = it.state; } });
          mark(ov, l);
        }
      } catch (e) { break; }
    }
    if (changed) save(all);
  }
  var open = H.open;
  H.open = function () {
    open.apply(H, arguments);
    var ovs = document.querySelectorAll('.hbrh-ov'), ov = ovs[ovs.length - 1]; if (!ov) return;
    var l = H.list().slice().reverse(); mark(ov, l); resolve(ov, l);
    var n = document.createElement('p'); n.className = 'hbrh-note';
    n.textContent = 'מספר הפנייה בגיט מתעדכן לבד כשיש רשת. פנייה שמחכה לשליחה נשלחת מאוצריא כשתתחבר לרשת, או נאספת ע״י תוכנת הגמ״ח.';
    var box = ov.querySelector('.hbrh-box h2'); if (box) box.insertAdjacentElement('afterend', n);
  };
  H.__issues = true;
})();
