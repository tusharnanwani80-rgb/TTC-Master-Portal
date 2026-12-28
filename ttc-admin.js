/* PIN gate, message templates, homework-done list */
(function () {
  var realFetch = window.fetch.bind(window);
  window.fetch = async function (u, o) {
    if (String(u).indexOf(WEB_APP_URL) !== 0 || String(u).indexOf('push=status') !== -1) return realFetch(u, o);
    for (var t = 0; ; t++) {
      var pin = localStorage.getItem('ttc_pin') || '', url = u, opt = o;
      if (o && o.method === 'POST') { var b = JSON.parse(o.body); b[0].pin = pin; opt = Object.assign({}, o, { body: JSON.stringify(b) }); }
      else url = u + (u.indexOf('?') === -1 ? '?' : '&') + 'pin=' + encodeURIComponent(pin);
      var res = await realFetch(url, opt), j = await res.clone().json();
      if (j.msg === 'LOCKED') alert('Too many wrong PINs. Try again after 10 minutes.');
      if (j.msg !== 'PIN' || t >= 3) return res;
      var p = prompt(pin ? 'Wrong PIN. Enter Master Portal PIN' : 'Enter Master Portal PIN');
      if (!p) return res;
      localStorage.setItem('ttc_pin', p.trim());
    }
  };

  var DEF = [
    '{naam}, homework aapko yaad kar raha hai.',
    '{naam}, naya homework aaya hai. Chhupne ka koi fayda nahi.',
    '{naam}, school mein naya kya shuru hua? Syllabus update karo.',
    '{naam}, exam aa raha hai. Kaunse chapters aayenge, batao.',
    '{naam}, exam portion pakka. Ab bahana band.',
    '{naam}, test result aa gaya hai. Dekh lo.',
    '{naam}, Sir ka message aaya hai.',
    '{naam}, kal homework TTC lana mat bhoolna.',
    '{naam}, shabaash! Aaj ke hero tum.'
  ];
  var $ = function (i) { return document.getElementById(i); };
  var list = JSON.parse(localStorage.getItem('ttc_templates') || 'null') || DEF;
  function fill(i) {
    $('tplSel').innerHTML = '';
    list.forEach(function (x, n) { $('tplSel').add(new Option(x, n)); });
    $('tplSel').value = i; $('tplText').value = list[i] || '';
  }
  function store(i) { localStorage.setItem('ttc_templates', JSON.stringify(list)); fill(i); }
  fill(0);
  $('tplSel').onchange = function () { $('tplText').value = list[this.value]; };
  $('tplSave').onclick = function () { var v = $('tplText').value.trim(); if (v && list.indexOf(v) === -1) { list.push(v); store(list.length - 1); } };
  $('tplDel').onclick = function () { if (list.length > 1 && confirm('Delete this template?')) { list.splice(+$('tplSel').value, 1); store(0); } };
  $('tplSend').onclick = async function () {
    var text = $('tplText').value.trim(), ids = Array.from(selectedIds), btn = this;
    if (!ids.length || !text) return alert('Select students and write a message.');
    if (!confirm('Send to ' + ids.length + ' student(s)?\n\n' + text)) return;
    btn.disabled = true;
    showStatus('load', 'Sending...', 'Please wait');
    try {
      var j = await (await fetch(WEB_APP_URL, { method: 'POST', body: JSON.stringify([{ type: 'ADMIN_PUSH', studentIds: ids, text: text }]) })).json();
      showStatus(j.status === 'success' ? 'success' : 'error', j.status === 'success' ? 'Sent' : 'Not sent', j.status === 'success' ? j.sent + ' phone(s)' : j.msg);
    } catch (e) { showStatus('error', 'Not confirmed', 'Check PushLog before sending again'); }
    setTimeout(closeStatus, 2500);
    btn.disabled = false;
  };
  $('hwdLoad').onclick = async function () {
    var j = await (await fetch(WEB_APP_URL + '?hwdone=1')).json(), box = $('hwdList');
    box.textContent = '';
    (j.rows || []).forEach(function (r) {
      var d = document.createElement('div'); d.className = 'list-item';
      var s = ALL_STUDENTS[r[0]];
      d.textContent = (s ? s.name : r[0]) + ': ' + String(r[1]).replace('|||', ', ');
      box.appendChild(d);
    });
    if (!box.children.length) box.textContent = 'Nothing marked yet.';
  };
  // Save status as a toast card at the bottom. The clear layer behind it still blocks double taps.
  var css = document.createElement('style');
  css.textContent = '#statusOverlay{background:transparent;backdrop-filter:none;align-items:flex-end;padding-bottom:110px}#statusCard{display:grid;grid-template-columns:36px 1fr;column-gap:12px;align-items:center;text-align:left;padding:12px 44px 12px 14px}#statusCard .sc-icon{grid-row:span 2;margin:0}#statusCard .sc-icon svg{width:32px;height:32px}#statusCard .sc-title{font-size:14px;margin:0}';
  document.head.appendChild(css);

  async function act(item) {
    showStatus('load', 'Saving...', 'Please wait');
    try {
      var j = await (await fetch(WEB_APP_URL, { method: 'POST', body: JSON.stringify([item]) })).json();
      if (j.status !== 'success') throw new Error(j.msg || 'Not saved');
      showStatus('success', 'Saved', '');
      await init(); if ($('exList').textContent) showBoard();
    } catch (e) { showStatus('error', 'Not saved', e.message); }
    setTimeout(closeStatus, 2000);
  }
  function add(tab, html) { var d = document.createElement('div'); d.innerHTML = html; $(tab).appendChild(d); }
  function field(id, label) { return '<div class="fld"><label>' + label + '</label><input type="text" id="' + id + '"></div>'; }

  add('tab-admin', '<div class="op-divider"><span>School and section</span></div><p style="font-size:12px;margin-bottom:8px">Select students above, then save. Type the school name the same way every time.</p>' + field('grSchool', 'School') + field('grSection', 'Section') +
    '<button class="add-more-btn" id="grSave">Set for selected students</button><div class="op-divider"><span>Edit student</span></div><button class="add-more-btn" id="edLoad">Load the one selected student</button>' +
    field('edName', 'Name') + field('edClass', 'Class') + field('edBoard', 'Board') + field('edParent', 'Parent name') + '<button class="add-more-btn" id="edSave">Save changes</button>');
  var editing = '';
  $('grSave').onclick = function () {
    var ids = Array.from(selectedIds), school = $('grSchool').value.trim();
    if (!ids.length || !school) return alert('Select students and type the school.');
    if (confirm('Set ' + school + ' for ' + ids.length + ' student(s)?')) act({ type: 'SET_GROUP', studentIds: ids, school: school, section: $('grSection').value });
  };
  $('edLoad').onclick = function () {
    if (selectedIds.size !== 1) return alert('Select exactly one student.');
    editing = Array.from(selectedIds)[0];
    var s = ALL_STUDENTS[editing];
    $('edName').value = s.name; $('edClass').value = s.class; $('edBoard').value = s.board; $('edParent').value = s.parentName;
  };
  $('edSave').onclick = function () {
    if (!editing || !$('edName').value.trim()) return alert('Load a student first.');
    if (confirm('Save changes for ' + editing + '?')) act({ type: 'EDIT_STUDENT', studentId: editing, name: $('edName').value, className: $('edClass').value, boardName: $('edBoard').value, parentName: $('edParent').value });
  };

  add('tab-msg', '<div class="op-divider"><span>Class board</span></div><p style="font-size:12px;margin-bottom:8px">Chapters in the exam but not finished in tuition come first. Selected students, or everyone.</p><button class="add-more-btn" id="exShow">Show class board</button><button class="add-more-btn" id="exClear">New exam for selected students</button><div id="exList"></div>');
  var low = function (x) { return String(x || '').trim().toLowerCase(); };
  var ck = function (j, c) { return low(j) + '|' + (low(c).replace(/^(chapter|ch)\b[\s.:-]*\d+[\s.:-]*/, '') || low(c)); };
  var gid = function (s) { return [s.school, s.class, s.board].map(low).join('|'); };
  function showBoard() {
    var rows = {}, out = $('exList');
    (selectedIds.size ? Array.from(selectedIds) : Object.keys(ALL_STUDENTS)).forEach(function (id) {
      var s = ALL_STUDENTS[id], all = Object.assign({}, s.exam);
      Object.keys(s.confirmed || {}).forEach(function (k) { if (!all[k]) all[k] = ''; });
      Object.keys(all).forEach(function (k) {
        var pre = k.indexOf('S::') === 0, p = k.slice(pre ? 3 : 0).split('|||'), c = ck(p[0], p[1]);
        var r = rows[gid(s) + c] = rows[gid(s) + c] || { s: s, subj: p[0], chap: p[1], c: c, Yes: [], No: [], school: [], conf: '' };
        var first = s.name.split(' ')[0];
        if (pre) r.school.push(first + (s.section ? ' (' + s.section + ')' : '') + ' ' + all[k]);
        else if (all[k]) r[all[k]].push(first);
        r.conf = r.conf || (s.confirmed || {})[p[0] + '|||' + p[1]] || '';
      });
    });
    var list = Object.keys(rows).map(function (k) {
      var r = rows[k];
      r.ids = Object.keys(ALL_STUDENTS).filter(function (id) { return gid(ALL_STUDENTS[id]) === gid(r.s); });
      r.pending = r.ids.filter(function (id) {
        var y = ALL_STUDENTS[id].syllabus || {};
        return !Object.keys(y).some(function (j) { return (y[j].completed || []).some(function (c) { return ck(j, c) === r.c; }); });
      }).map(function (id) { return ALL_STUDENTS[id].name.split(' ')[0]; });
      r.urgent = r.pending.length && (r.conf === 'Yes' || (!r.conf && r.Yes.length)) ? 1 : 0;
      return r;
    }).sort(function (a, b) { return b.urgent - a.urgent; });
    out.textContent = '';
    list.forEach(function (r) {
      var d = document.createElement('div'); d.className = 'list-item'; d.style.whiteSpace = 'pre-line';
      d.textContent = (r.urgent ? 'TEACH FIRST\n' : '') + (r.s.school || 'School not set') + ', ' + r.s.class + ' ' + r.s.board + '\n' + r.subj + ': ' + r.chap +
        '\nExam Yes: ' + (r.Yes.join(', ') || 'none') + '\nExam No: ' + (r.No.join(', ') || 'none') + '\nSchool: ' + (r.school.join(', ') || 'no answer') +
        '\nTuition pending: ' + (r.pending.join(', ') || 'none') + (r.conf ? '\nConfirmed: ' + r.conf : '');
      if (r.s.school) ['Yes', 'No'].forEach(function (v) {
        var b = document.createElement('button'); b.className = 'add-more-btn'; b.style.margin = '0'; b.textContent = 'Confirm ' + v;
        b.onclick = function () { act({ type: 'EXAM_CONFIRM', studentIds: r.ids, subject: r.subj, chapter: r.chap, value: v }); };
        d.appendChild(b);
      });
      out.appendChild(d);
    });
    if (!list.length) out.textContent = 'No answers yet.';
  }
  $('exShow').onclick = showBoard;
  $('exClear').onclick = function () {
    var ids = Array.from(selectedIds);
    if (ids.length && confirm('Start a new exam for ' + ids.length + ' student(s)? Their exam answers and the confirmed portion of their class will be cleared, and they get a notification.')) act({ type: 'EXAM_CLEAR', studentIds: ids });
  };

  var sw = window.switchTab;
  window.switchTab = function (t) { sw(t); $('actionBar').style.display = t === 'msg' ? 'none' : ''; };
})();
