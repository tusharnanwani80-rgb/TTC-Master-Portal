// ===== ttc-kit.js =====
try {
/* Island toast, bottom-sheet confirm, sliding segments, auto login */
(function () {
  var st = document.createElement('style');
  st.textContent = `#isl{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:20000;display:flex;align-items:center;gap:10px;height:48px;width:48px;padding:0 14px;overflow:hidden;white-space:nowrap;background:#0B0B0F;color:#fff;border-radius:30px;font:700 13px 'DM Sans',sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.28);transform:translate(-50%,-90px);opacity:0;transition:transform .55s cubic-bezier(.34,1.4,.64,1),width .5s cubic-bezier(.34,1.3,.64,1),opacity .3s}
#isl.on{transform:translate(-50%,0);opacity:1}#isl svg{width:20px;height:20px;flex:none;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round}#isl.spin svg{animation:isR .8s linear infinite}#isl.ok svg{stroke:#34D399}#isl.bad svg{stroke:#FB7185}#isl.ok path,#isl.bad path{stroke-dasharray:60;animation:isD .5s ease-out}
#isl button{margin-left:6px;border:0;border-radius:20px;background:#2A2A32;color:#fff;font:700 12px 'DM Sans',sans-serif;padding:8px 12px}@keyframes isR{to{transform:rotate(360deg)}}@keyframes isD{from{stroke-dashoffset:60}}
.veil{position:fixed;inset:0;z-index:15000;background:rgba(15,23,42,.55);backdrop-filter:blur(8px);display:flex;align-items:flex-end;justify-content:center;animation:vF .25s}.sheet{width:100%;max-width:440px;background:#fff;color:#0F172A;border-radius:28px 28px 0 0;padding:24px 22px calc(22px + env(safe-area-inset-bottom,0px));font-family:'DM Sans',sans-serif;text-align:center;animation:vU .45s cubic-bezier(.34,1.3,.64,1)}.sheet h3{font-size:19px;margin:0 0 8px}.sheet p{font-size:14px;color:#64748B;white-space:pre-line;margin:0 0 18px}.sheet .row{display:flex;gap:10px}
.kb{flex:1;min-height:50px;border:0;border-radius:16px;background:#F1F5F9;color:#0F172A;font:800 14px 'DM Sans',sans-serif;cursor:pointer;transition:transform .2s}.kb:active{transform:scale(.96)}.kb.go{background:#0F172A;color:#fff}@keyframes vF{from{opacity:0}}@keyframes vU{from{transform:translateY(100%)}}
.sg-l{display:flex;justify-content:space-between;font-size:12px;font-weight:800;color:#334155;margin:12px 0 6px}.sg-l small{font-weight:600;color:#94A3B8}.sg{position:relative;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;background:#F1F5F9;border-radius:18px;padding:4px}.sg i{position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 8px)/var(--n));transform:translateX(calc(var(--i)*100%));border-radius:14px;background:var(--c);box-shadow:0 8px 18px -4px var(--c);transition:transform .45s cubic-bezier(.34,1.56,.64,1),background .3s,box-shadow .3s}.sg.none i{opacity:0}.sg button{position:relative;min-height:44px;border:0;background:none;color:#64748B;font:700 13px 'DM Sans',sans-serif;transition:color .3s}.sg button.on{color:#fff}.sg button:disabled{cursor:default}`;
  document.head.appendChild(st);
  var isl = document.createElement('div'); isl.id = 'isl'; isl.setAttribute('role', 'status'); document.body.appendChild(isl);
  var ICON = { spin: 'M12 3a9 9 0 1 1-9 9', ok: 'M4 12.5l5 5L20 6.5', bad: 'M12 5v9M12 19h.01' }, timer;
  window.ttcIsland = function (msg, kind, retry) {
    clearTimeout(timer);
    isl.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + ICON[kind] + '"/></svg><span></span>';
    isl.querySelector('span').textContent = msg;
    if (retry) { var b = document.createElement('button'); b.textContent = 'Retry'; b.onclick = retry; isl.appendChild(b); }
    isl.className = 'on ' + kind;
    isl.style.width = 'auto'; var w = Math.min(isl.scrollWidth + 2, innerWidth - 24); isl.style.width = '48px'; void isl.offsetWidth; isl.style.width = w + 'px';
    if (kind !== 'spin') timer = setTimeout(window.ttcIslandHide, kind === 'ok' ? 1800 : 5000);
  };
  window.ttcIslandHide = function () { isl.className = ''; };
  var queue = Promise.resolve(), seq = 0;
  window.ttcToast = function (task) {
    var n = ++seq; window.ttcIsland('Saving...', 'spin');
    return queue = queue.then(task).then(function () { if (n === seq) window.ttcIsland('Saved', 'ok'); return true; }, function (e) {
      window.ttcIsland((e && e.msg) || 'Not saved. Check internet.', 'bad', e && e.final ? null : function () { window.ttcToast(task); }); return false;
    });
  };
  window.alert = function (m) {
    m = String(m);
    if (m.length < 60 && m.indexOf('\n') === -1) return window.ttcIsland(m, /not|wrong|select|could|error|first|fail/i.test(m) ? 'bad' : 'ok');
    window.ttcAsk('Please note', m, true);
  };
  window.ttcAsk = function (title, text, one) {
    return new Promise(function (res) {
      var v = document.createElement('div'); v.className = 'veil';
      v.innerHTML = '<div class="sheet"><h3></h3><p></p><div class="row"><button class="kb">Cancel</button><button class="kb go">Yes, continue</button></div></div>';
      v.querySelector('h3').textContent = title; v.querySelector('p').textContent = text || '';
      v.querySelectorAll('button').forEach(function (b, i) { b.onclick = function () { v.remove(); res(i === 1); }; });
      if (one) { v.querySelector('.kb').remove(); v.querySelector('.go').textContent = 'OK'; v.querySelector('.go').onclick = function () { v.remove(); res(true); }; }
      document.body.appendChild(v);
    });
  };
  // Parent app: remember the TTC ID until Logout is pressed
  if (document.getElementById('studentIdInput')) window.addEventListener('load', function () {
    var login = window.loginStudent, out = window.logout;
    window.loginStudent = async function () { await login.apply(this, arguments); if (currentStudentId) localStorage.setItem('ttc_id', currentStudentId); };
    window.logout = function () { localStorage.removeItem('ttc_id'); out(); };
    var id = localStorage.getItem('ttc_id');
    if (id) { document.getElementById('studentIdInput').value = id; window.loginStudent().then(function () { if (currentStudentId) window.openDashboard(); }); }
  });
})();

} catch (e) { console.error(e); }

// ===== ttc-admin.js =====
try {
/* PIN gate, message templates, homework-done list */
(function () {
  var realFetch = window.fetch.bind(window), asking = null;
  var LOCK = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
  function gate(wrong) {   // one shared screen, even if several requests need the PIN
    return asking || (asking = new Promise(function (res) {
      var v = document.createElement('div'); v.className = 'veil'; v.style.alignItems = 'center'; v.style.padding = '20px';
      v.innerHTML = '<form class="sheet" style="border-radius:28px;max-width:340px"><div style="width:64px;height:64px;margin:0 auto 14px;border-radius:22px;background:#0F172A;display:flex;align-items:center;justify-content:center">' + LOCK + '</div><h3>Command Center</h3><p>' + (wrong ? 'Wrong PIN. Try again.' : 'Enter your PIN. This device will remember it.') +
        '</p><input type="password" inputmode="numeric" autocomplete="current-password" aria-label="PIN" style="width:100%;height:58px;text-align:center;font-size:26px;letter-spacing:10px;border:2px solid #E2E8F0;border-radius:18px;margin-bottom:12px"><div class="row"><button class="kb go">Unlock</button></div></form>';
      document.body.appendChild(v);
      var i = v.querySelector('input'); i.focus();
      v.querySelector('form').onsubmit = function (e) { e.preventDefault(); if (!i.value.trim()) return; localStorage.setItem('ttc_pin', i.value.trim()); v.remove(); asking = null; res(); };
    }));
  }
  window.fetch = async function (u, o) {
    if (String(u).indexOf(WEB_APP_URL) !== 0 || String(u).indexOf('push=status') !== -1) return realFetch(u, o);
    for (;;) {
      var pin = localStorage.getItem('ttc_pin') || '', url = u, opt = o;
      if (o && o.method === 'POST') { var b = JSON.parse(o.body); b[0].pin = pin; opt = Object.assign({}, o, { body: JSON.stringify(b) }); }
      else url = u + (u.indexOf('?') === -1 ? '?' : '&') + 'pin=' + encodeURIComponent(pin);
      var res = await realFetch(url, opt), j = await res.clone().json();
      if (j.msg === 'LOCKED') window.ttcIsland('Too many wrong PINs. Wait 10 minutes.', 'bad');
      if (j.msg !== 'PIN') return res;
      await gate(!!pin);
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
  $('tplDel').onclick = async function () { if (list.length > 1 && await window.ttcAsk('Please confirm', 'Delete this template?')) { list.splice(+$('tplSel').value, 1); store(0); } };
  $('tplSend').onclick = async function () {
    var text = $('tplText').value.trim(), ids = Array.from(selectedIds), btn = this;
    if (!ids.length || !text) return alert('Select students and write a message.');
    if (!await window.ttcAsk('Please confirm', 'Send to ' + ids.length + ' student(s)?\n\n' + text)) return;
    btn.disabled = true;
    showStatus('load', 'Sending...', 'Please wait');
    try {
      var j = await (await fetch(WEB_APP_URL, { method: 'POST', body: JSON.stringify([{ type: 'ADMIN_PUSH', studentIds: ids, text: text }]) })).json();
      showStatus(j.status === 'success' ? 'success' : 'error', j.status === 'success' ? 'Sent' : 'Not sent', j.status === 'success' ? j.sent + ' phone(s)' : j.msg);
    } catch (e) { showStatus('error', 'Not confirmed', 'Check PushLog before sending again'); }
    setTimeout(closeStatus, 2500);
    btn.disabled = false;
  };
  var done = [], cls = 'All';
  function paintDone() {
    var q = $('hwdQ').value.toLowerCase(), box = $('hwdList'), classes = ['All'];
    box.textContent = '';
    done.forEach(function (r) { var c = (ALL_STUDENTS[r[0]] || {}).class; if (c && classes.indexOf(String(c)) === -1) classes.push(String(c)); });
    $('hwdF').textContent = '';
    classes.forEach(function (c) { var b = document.createElement('button'); b.className = 'hf' + (c === cls ? ' on' : ''); b.textContent = c === 'All' ? c : 'Class ' + c; b.onclick = function () { cls = c; paintDone(); }; $('hwdF').appendChild(b); });
    done.forEach(function (r) {
      var s = ALL_STUDENTS[r[0]] || { name: r[0] }, task = String(r[1]).replace('|||', ': ');
      if ((cls !== 'All' && String(s.class) !== cls) || (s.name + ' ' + task).toLowerCase().indexOf(q) === -1) return;
      var d = document.createElement('div'); d.className = 'list-item';
      d.innerHTML = '<div class="item-subj"></div><div class="item-task"></div>';
      d.firstChild.textContent = s.name + ' · ' + r[2]; d.lastChild.textContent = task;
      box.appendChild(d);
    });
    if (!box.children.length) box.textContent = 'Nothing to show.';
  }
  $('hwdLoad').onclick = async function () {
    done = (await (await fetch(WEB_APP_URL + '?hwdone=1')).json()).rows;
    if (!done) { done = []; return window.ttcIsland('Old backend. Deploy the new Code.gs', 'bad'); }
    $('hwdTools').hidden = false; paintDone();
  };
  $('hwdQ').oninput = paintDone;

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
  $('grSave').onclick = async function () {
    var ids = Array.from(selectedIds), school = $('grSchool').value.trim();
    if (!ids.length || !school) return alert('Select students and type the school.');
    if (await window.ttcAsk('Please confirm', 'Set ' + school + ' for ' + ids.length + ' student(s)?')) act({ type: 'SET_GROUP', studentIds: ids, school: school, section: $('grSection').value });
  };
  $('edLoad').onclick = function () {
    if (selectedIds.size !== 1) return alert('Select exactly one student.');
    editing = Array.from(selectedIds)[0];
    var s = ALL_STUDENTS[editing];
    $('edName').value = s.name; $('edClass').value = s.class; $('edBoard').value = s.board; $('edParent').value = s.parentName;
  };
  $('edSave').onclick = async function () {
    if (!editing || !$('edName').value.trim()) return alert('Load a student first.');
    if (await window.ttcAsk('Please confirm', 'Save changes for ' + editing + '?')) act({ type: 'EDIT_STUDENT', studentId: editing, name: $('edName').value, className: $('edClass').value, boardName: $('edBoard').value, parentName: $('edParent').value });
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
  $('exClear').onclick = async function () {
    var ids = Array.from(selectedIds);
    if (ids.length && await window.ttcAsk('Please confirm', 'Start a new exam for ' + ids.length + ' student(s)? Their exam answers and the confirmed portion of their class will be cleared, and they get a notification.')) act({ type: 'EXAM_CLEAR', studentIds: ids });
  };

  var theme = document.createElement('style');
  theme.textContent = '.hf{flex:none;min-height:44px;padding:0 18px;border:0;border-radius:30px;background:#fff;font:700 13px "DM Sans",sans-serif;box-shadow:0 2px 10px rgba(15,23,42,.08)}.hf.on{background:#0F172A;color:#fff}.tabs{border-radius:22px;padding:6px;gap:4px;background:#fff;box-shadow:0 6px 24px rgba(15,23,42,.08);position:sticky;top:76px;z-index:90}.tab-btn{display:flex;flex-direction:column;align-items:center;gap:4px;border-radius:16px;font-size:11px;min-height:56px;transition:all .3s cubic-bezier(.34,1.4,.64,1)}.tab-btn.active{background:#0F172A;color:#fff}.tab-btn svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.add-more-btn{border:0!important;border-radius:16px;background:#fff!important;color:#0F172A!important;box-shadow:0 4px 16px rgba(15,23,42,.08);min-height:50px;margin-bottom:10px!important;transition:transform .2s}.add-more-btn:active{transform:scale(.97)}.submit-btn{border-radius:16px}.list-item,.kc{border:0;border-radius:20px;box-shadow:0 4px 18px rgba(15,23,42,.07)}.kc{background:#fff;padding:14px 16px;margin-bottom:10px}.kc summary{font-weight:800;cursor:pointer;min-height:30px}.bar{height:8px;border-radius:8px;background:#F1F5F9;overflow:hidden;margin:4px 0 10px}.bar b{display:block;height:100%;border-radius:8px;transition:width .6s}';
  document.head.appendChild(theme);

  // Syllabus progress and editable notification messages
  var tabs = document.querySelector('.tabs');
  function newTab(id, label, html) {
    var b = document.createElement('button'); b.className = 'tab-btn'; b.textContent = label; b.setAttribute('onclick', "switchTab('" + id + "')"); tabs.appendChild(b);
    var d = document.createElement('div'); d.id = 'tab-' + id; d.className = 'tab-content'; d.innerHTML = html; $('tab-msg').parentNode.appendChild(d);
  }
  newTab('prog', 'Progress', '<div id="pgList"></div>');
  function progress() {
    var out = $('pgList'); out.textContent = '';
    (selectedIds.size ? Array.from(selectedIds) : Object.keys(ALL_STUDENTS)).forEach(function (id) {
      var s = ALL_STUDENTS[id], d = document.createElement('details'), h = document.createElement('summary');
      d.className = 'kc'; h.textContent = s.name + ' · Class ' + s.class; d.appendChild(h);
      Object.keys(s.syllabus || {}).forEach(function (j) {
        var y = s.syllabus[j], all = y.completed.concat(y.ongoing, y.pending);
        var school = all.filter(function (c) { return (s.exam || {})['S::' + j + '|||' + c] === 'Completed'; }).length;
        [['Tuition', y.completed.length, '#10B981'], ['School', school, '#2563EB']].forEach(function (r) {
          var x = document.createElement('div');
          x.innerHTML = '<div style="font-size:12px;font-weight:700;margin-top:6px"></div><div class="bar"><b style="width:' + (all.length ? r[1] / all.length * 100 : 0) + '%;background:' + r[2] + '"></b></div>';
          x.firstChild.textContent = j + ' · ' + r[0] + ' ' + r[1] + '/' + all.length; d.appendChild(x);
        });
      });
      out.appendChild(d);
    });
  }
  var NAMES = { hw: 'New homework', test: 'Test result', msg: 'Teacher message', afternoon: '3:00 PM reminder', night: '8:30 PM reminder', sunday: 'Sunday syllabus', exam: 'New exam' };
  var am = document.createElement('div');
  am.innerHTML = '<div class="op-divider"><span>Automatic messages</span></div><button class="add-more-btn" id="amLoad">Edit automatic messages</button><div id="amList"></div>';
  $('tab-msg').appendChild(am);
  $('amLoad').onclick = async function () {
    var msgs = (await (await fetch(WEB_APP_URL + '?msgs=1')).json()).msgs, box = $('amList');
    if (!msgs) return window.ttcIsland('Old backend. Deploy the new Code.gs', 'bad');
    box.textContent = '';
    Object.keys(NAMES).forEach(function (k) {
      var d = document.createElement('div'); d.className = 'fld';
      d.innerHTML = '<label>' + NAMES[k] + '</label><textarea maxlength="240" data-k="' + k + '" style="height:70px"></textarea>';
      d.lastChild.value = msgs[k]; box.appendChild(d);
    });
    var b = document.createElement('button'); b.className = 'submit-btn'; b.style.width = '100%'; b.textContent = 'Save messages';
    b.onclick = function () {
      var out = {}; box.querySelectorAll('textarea').forEach(function (t) { out[t.dataset.k] = t.value; });
      act({ type: 'SAVE_MSGS', msgs: out });
    };
    box.appendChild(b);
  };

  // Icons on the tabs
  var IC = { hw: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM9 9h6', syl: 'M4 12l5 5L20 6', admin: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z', json: 'M8 8l-4 4 4 4M16 8l4 4-4 4', msg: 'M4 5h16v11H9l-5 4z', prog: 'M5 20v-7M12 20V5M19 20v-10' };
  tabs.querySelectorAll('.tab-btn').forEach(function (b) {
    var id = b.getAttribute('onclick').split("'")[1];
    b.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + IC[id] + '"/></svg>' + b.textContent.trim();
  });

  // Save status in the island. The clear layer still blocks double taps.
  var block = document.createElement('div'); block.style.cssText = 'position:fixed;inset:0;z-index:14000;display:none'; document.body.appendChild(block);
  window.showStatus = function (type, title, sub) {
    block.style.display = type === 'load' ? 'block' : 'none';
    window.ttcIsland(sub && type === 'error' ? title + ': ' + sub : title, type === 'load' ? 'spin' : (type === 'success' ? 'ok' : 'bad'));
  };
  window.closeStatus = function () { block.style.display = 'none'; };

  var sw = window.switchTab;
  window.switchTab = function (t) { sw(t); $('actionBar').style.display = t === 'msg' || t === 'prog' ? 'none' : ''; if (t === 'prog') progress(); };
})();

} catch (e) { console.error(e); }

// ===== ttc-chips.js =====
try {
/* Suggestion chips: shows names that already exist while typing (used by PD and Master Portal) */
(function () {
  var portal = !!document.getElementById('main-ui');
  var st = document.createElement('style');
  st.textContent = '.tchips{display:flex;flex-wrap:wrap;gap:6px;flex-basis:100%;width:100%;margin-top:8px}.tchips button{min-height:44px;padding:6px 14px;border:1px solid #CBD5E1;border-radius:30px;background:#fff;color:#0F172A;font:700 13px "DM Sans",sans-serif}';
  document.head.appendChild(st);
  var low = function (x) { return String(x || '').toLowerCase(); };
  var key = function (x) { return low(x).replace(/[\s.,:_-]/g, ''); };
  var box = document.createElement('div'); box.className = 'tchips';

  function students() {
    if (portal) return Object.keys(ALL_STUDENTS).map(function (i) { return ALL_STUDENTS[i]; });
    return currentStudent ? [currentStudent] : [];
  }
  function subjects() {
    var out = [];
    students().forEach(function (s) { out = out.concat(Object.keys(s.syllabus || {}), Object.keys(s.lib || {})); });
    return out;
  }
  function chapters(subj) {
    var out = [];
    students().forEach(function (s) {
      [s.syllabus, s.lib].forEach(function (map) {
        Object.keys(map || {}).forEach(function (k) {
          if (subj && key(k) !== key(subj)) return;
          var v = map[k];
          out = out.concat(Array.isArray(v) ? v : [].concat(v.completed || [], v.ongoing || [], v.pending || []));
        });
      });
    });
    return out;
  }
  function field(name) { return students().map(function (s) { return s[name]; }); }
  function source(el) {
    var id = el.id, c = el.classList;
    if (id === 'grSchool' || id === 'newStuSchool') return field('school');
    if (id === 'grSection' || id === 'newStuSection') return field('section');
    if (id === 'edClass' || id === 'newStuClass') return field('class');
    if (id === 'edBoard' || id === 'newStuBoard') return field('board');
    if (id === 'newSylSubj' || id === 'sxSubj' || c.contains('newHwSubj')) return subjects();
    if (id === 'newSylChap') return chapters(document.getElementById('newSylSubj').value);
    if (c.contains('syl-in')) return chapters(el.getAttribute('data-s'));
    if (c.contains('sx-cin')) return chapters(document.getElementById('sxSubj').value);
    return null;
  }
  function unique(list) {
    var seen = {};
    return list.filter(function (v) { var k = key(v); if (!k || seen[k]) return false; seen[k] = 1; return true; }).map(String).sort();
  }
  function show(e) {
    var el = e.target;
    if (!el || el.tagName !== 'INPUT') return;
    var list = source(el);
    if (!list) return;
    var typed = key(el.value);
    var found = unique(list).filter(function (v) { return key(v).indexOf(typed) !== -1 && v !== el.value; }).slice(0, 8);
    box.textContent = '';
    found.forEach(function (v) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = v;
      b.onpointerdown = function (ev) { ev.preventDefault(); };
      b.onclick = function (ev) { ev.preventDefault(); ev.stopPropagation(); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
      box.appendChild(b);
    });
    el.parentNode.style.flexWrap = 'wrap';
    el.parentNode.appendChild(box);
  }
  document.addEventListener('focusin', show);
  document.addEventListener('input', show);
  // Same name typed with different capitals, spaces or dots becomes the existing spelling
  document.addEventListener('focusout', function (e) {
    var el = e.target;
    var list = el && el.tagName === 'INPUT' && source(el);
    if (!list) return;
    var same = unique(list).filter(function (v) { return key(v) === key(el.value); })[0];
    if (same) el.value = same;
  });

  // School and section on the admission form
  var parent = portal && document.getElementById('newStuParent');
  if (parent) {
    var row = document.createElement('div');
    row.innerHTML = '<div class="fld"><label>School</label><input type="text" id="newStuSchool" autocomplete="off"></div><div class="fld"><label>Section</label><input type="text" id="newStuSection" autocomplete="off"></div>';
    parent.parentNode.parentNode.insertBefore(row, parent.parentNode);
    var fire = window.fireWebhook;
    window.fireWebhook = function (payload) {
      if (payload[0] && payload[0].type === 'ADD_STUDENT') {
        ['School', 'Section'].forEach(function (f) { var i = document.getElementById('newStu' + f); payload[0][f.toLowerCase()] = i.value.trim(); i.value = ''; });
      }
      return fire(payload);
    };
  }
})();

} catch (e) { console.error(e); }

// ===== ttc-push-admin.js =====
try {
/* ═══════════════════════════════════════════════════════════
   TTC Command Center — Push coverage + health add-on
   Loaded with ONE line in the Command Center index.html.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var coverage = null, health = null;

  function norm(x) { return String(x || '').trim().toUpperCase(); }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function buildPanel() {
    if (document.getElementById('ttcPushPanel')) return;
    var anchor = document.querySelector('#main-ui .roster-header');
    if (!anchor) return;
    var p = document.createElement('div');
    p.id = 'ttcPushPanel';
    p.style.cssText = 'margin:0 0 10px';
    p.innerHTML =
      '<div id="ttcPushWarn" style="display:none;background:#FEE2E2;border:1px solid #FCA5A5;color:#991B1B;border-radius:12px;padding:10px 12px;font-size:12px;font-weight:700;line-height:1.4;margin-bottom:8px"></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--white);border:1px solid var(--border);border-radius:12px;padding:8px 12px">' +
        '<span id="ttcPushCount" style="font-size:12px;font-weight:700;color:var(--dark)">Checking alerts…</span>' +
        '<button id="ttcPushCopy" type="button" style="border:1px solid var(--border);background:var(--light);border-radius:50px;padding:5px 11px;font-size:11px;font-weight:800;color:var(--dark);cursor:pointer;white-space:nowrap;display:none">Copy missing</button>' +
      '</div>';
    anchor.parentNode.insertBefore(p, anchor);
    document.getElementById('ttcPushCopy').onclick = copyMissing;
  }

  function visibleRows() {
    var out = [];
    document.querySelectorAll('#studentGrid .stu-check input').forEach(function (inp) {
      var id = inp.value;
      out.push({ id: id, on: (coverage && coverage[norm(id)]) > 0 });
    });
    return out;
  }

  function decorate() {
    if (!coverage) return;
    document.querySelectorAll('#studentGrid .stu-check').forEach(function (l) {
      var inp = l.querySelector('input'); if (!inp) return;
      var n = coverage[norm(inp.value)] || 0;
      var b = l.querySelector('.ttc-bell');
      if (!b) {
        b = document.createElement('span'); b.className = 'ttc-bell';
        b.style.cssText = 'position:absolute;top:3px;right:5px;font-size:10px;line-height:1';
        l.style.position = 'relative'; l.appendChild(b);
      }
      b.textContent = n ? 'ON' : 'OFF';
      b.style.opacity = n ? '1' : '0.35';
      b.title = n ? (n + ' device(s) with alerts ON') : 'Alerts not enabled yet';
    });
    summary();
  }

  function summary() {
    buildPanel();
    var el = document.getElementById('ttcPushCount'), btn = document.getElementById('ttcPushCopy');
    if (!el || !coverage) return;
    var rows = visibleRows();
    if (!rows.length) { el.textContent = 'Alerts: —'; if (btn) btn.style.display = 'none'; return; }
    var on = rows.filter(function (r) { return r.on; }).length;
    el.textContent = 'Alerts ON: ' + on + ' of ' + rows.length + ' in view';
    if (btn) btn.style.display = (rows.length - on) > 0 ? 'inline-block' : 'none';
  }

  function banner() {
    buildPanel();
    var w = document.getElementById('ttcPushWarn'); if (!w) return;
    if (health && health.failed > 0) {
      w.style.display = 'block';
      w.innerHTML = 'Push alerts had a problem (' + esc(health.ts || '') + '). Parents may NOT be getting notifications.<br><span style="font-weight:600">' +
        esc(health.err || 'Unknown error') + '</span><br><span style="font-weight:600">Check the Firebase key (FCM_SA) or GAS → Executions → doPost log.</span>';
    } else { w.style.display = 'none'; }
  }

  function copyMissing() {
    var missing = visibleRows().filter(function (r) { return !r.on; }).map(function (r) {
      var s = (typeof ALL_STUDENTS !== 'undefined' && ALL_STUDENTS[r.id]) || {};
      return (s.name || r.id) + ' (' + r.id + ')' + (s.class ? ' – ' + s.class : '');
    });
    var text = 'Alerts not enabled yet:\n' + missing.join('\n');
    var btn = document.getElementById('ttcPushCopy'), old = btn.textContent;
    function done() { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = old; }, 1500); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {} document.body.removeChild(ta);
    }
  }

  async function load() {
    try {
      var r = await fetch(WEB_APP_URL + '?push=status');
      var j = await r.json();
      if (j.status === 'ok') { coverage = j.coverage || {}; health = j.health || null; decorate(); banner(); }
    } catch (e) { /* silent: the Command Center must never break because of this add-on */ }
  }

  function start() {
    buildPanel();
    var grid = document.getElementById('studentGrid');
    if (grid) new MutationObserver(decorate).observe(grid, { childList: true });   // re-badge after filters/search/refresh
    load();
    setInterval(load, 60000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();


/* ═══════════════════════════════════════════════════════════
   Syllabus (added with the "students can edit syllabus" update)
   1) "by parent" tag on chapters a parent / student changed
   2) one short update notice for you & the teachers — at most 5 times per device, and never again once used
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var NOTE_KEY = 'ttc_cc_syl_notice_n', NOTE_MAX = 5;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function plain(k) { return String(k).replace(/[^\x00-\x7F]/g, '').trim(); }   // same clean-up the syllabus list uses for subject names

  // ── 1) tags ──
  function tagParentEdits() {
    var box = document.getElementById('sylHistoryList');
    if (!box || typeof ALL_STUDENTS === 'undefined' || typeof selectedIds === 'undefined') return;
    var ids = Array.from(selectedIds);
    Array.prototype.forEach.call(box.querySelectorAll('.list-item'), function (it) {
      if (it.querySelector('.sx-by')) return;
      var sEl = it.querySelector('.item-subj'), cEl = it.querySelector('.item-task');
      if (!sEl || !cEl) return;
      var subj = sEl.textContent.trim(), chap = cEl.textContent.trim();
      var names = [];
      ids.forEach(function (id) {
        var s = ALL_STUDENTS[id]; if (!s || !s.sylMeta) return;
        for (var k in s.sylMeta) {
          if (plain(k) !== subj) continue;
          var m = s.sylMeta[k][chap];
          if (m && m.p) { names.push(String(s.name).split(' ')[0]); break; }
        }
      });
      if (!names.length) return;
      var tag = document.createElement('span');
      tag.className = 'sx-by';
      tag.style.cssText = 'display:inline-block;margin-left:8px;font-size:10px;font-weight:800;text-transform:none;letter-spacing:0;color:#4361EE;background:#EEF2FF;border:1px solid #C7D2FE;border-radius:50px;padding:2px 8px;vertical-align:middle';
      tag.textContent = ids.length > 1 ? 'by parent: ' + names.join(', ') : 'by parent';
      sEl.appendChild(tag);
    });
  }

  // ── 2) notice ──
  function noteCount() { return parseInt(lsGet(NOTE_KEY) || '0', 10) || 0; }
  var shown = false;
  function showNotice() {
    var m = document.createElement('div');
    m.className = 'modal'; m.id = 'sylNotice'; m.style.display = 'flex';
    m.innerHTML =
      '<div class="modal-box" style="text-align:center">' +
        '<div style="width:56px;height:56px;border-radius:18px;background:#EEF2FF;display:flex;align-items:center;justify-content:center;font-size:28px;margin:0 auto 12px"></div>' +
        '<div class="modal-title" style="margin-bottom:8px">TTC PD update</div>' +
        '<p style="font-size:14px;font-weight:600;color:var(--grey);line-height:1.5;margin-bottom:18px">Students and parents can now add subjects &amp; chapters and mark their own syllabus progress. Their changes show a “by parent” tag, and chapters you mark Completed stay locked for them.</p>' +
        '<div style="display:flex;gap:10px"><button type="button" class="modal-btn secondary" data-n="ok">Got it</button>' +
        '<button type="button" class="modal-btn" data-n="go" style="background:var(--rust);color:#fff">Open Syllabus</button></div>' +
      '</div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-n]') : null;
      if (b && b.getAttribute('data-n') === 'go') { lsSet(NOTE_KEY, String(NOTE_MAX)); m.parentNode.removeChild(m); if (typeof switchTab === 'function') switchTab('syl'); }
      else if ((b && b.getAttribute('data-n') === 'ok') || e.target === m) m.parentNode.removeChild(m);
    });
  }
  function maybeNotice() {
    if (shown || noteCount() >= NOTE_MAX) return;
    shown = true;                                            // once per app opening…
    lsSet(NOTE_KEY, String(noteCount() + 1));                // …and 5 openings in total
    showNotice();
  }
  function waitForLogin() {
    var tries = 0;
    var iv = setInterval(function () {
      var ui = document.getElementById('main-ui');
      if (ui && ui.style.display !== 'none' && ui.style.display !== '') { clearInterval(iv); setTimeout(maybeNotice, 1500); }
      else if (++tries > 240) clearInterval(iv);             // give up after ~3 minutes
    }, 750);
  }

  function start() {
    var box = document.getElementById('sylHistoryList');
    if (box) new MutationObserver(tagParentEdits).observe(box, { childList: true });
    if (noteCount() < NOTE_MAX) waitForLogin();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

} catch (e) { console.error(e); }

// ===== layout, icons and clear errors =====
try { (function () {
  var svg = function (d, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var BELL = 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4';
  var st = document.createElement('style');
  st.textContent = '.tabs{display:grid!important;grid-template-columns:repeat(3,1fr);position:static!important;overflow:visible}.tab-btn{min-width:0}' +
    '.acc{background:#fff;border-radius:22px;box-shadow:0 4px 18px rgba(15,23,42,.07);margin-bottom:12px;overflow:hidden}.acc>summary{list-style:none;display:flex;align-items:center;gap:12px;min-height:62px;padding:0 16px;font-weight:800;font-size:15px;cursor:pointer}.acc>summary::-webkit-details-marker{display:none}.acc>summary i{width:38px;height:38px;border-radius:13px;background:#EEF2FF;color:#4361EE;display:flex;align-items:center;justify-content:center}.acc>summary:after{content:"";margin-left:auto;width:8px;height:8px;border:solid #94A3B8;border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .3s}.acc[open]>summary:after{transform:rotate(225deg)}.acc>div{padding:4px 16px 16px;animation:accIn .35s cubic-bezier(.22,1,.36,1)}@keyframes accIn{from{opacity:0;transform:translateY(-8px)}}' +
    '.acc .add-more-btn{background:#F1F5F9!important;box-shadow:none}.acc textarea{height:90px}.stu-check .ttc-bell svg{display:block}';
  document.head.appendChild(st);
  var $ = function (i) { return document.getElementById(i); };

  function fold(title, icon, nodes, tab) {
    var d = document.createElement('details'); d.className = 'acc';
    d.innerHTML = '<summary><i>' + svg(icon) + '</i>' + title + '</summary><div></div>';
    nodes.forEach(function (n) { d.lastChild.appendChild(n); });
    tab.appendChild(d); return d;
  }
  // Group the existing controls into cards. The controls themselves are moved, not rebuilt.
  function group(tabId, defs) {
    var tab = $(tabId), nodes = [], buckets = [];
    (function walk(el) { Array.prototype.slice.call(el.children).forEach(function (c) { if (c.tagName === 'DIV' && !c.id && !c.className) walk(c); else nodes.push(c); }); })(tab);
    var cur = null;
    nodes.forEach(function (n) {
      if (n.classList.contains('op-divider') || !cur) { cur = { nodes: [] }; buckets.push(cur); }
      if (!n.classList.contains('op-divider')) cur.nodes.push(n);
    });
    tab.textContent = '';
    buckets.forEach(function (b, i) { var x = defs[i] || ['More', 'M5 12h14']; fold(x[0], x[1], b.nodes, tab); });
    return tab.querySelectorAll('.acc');
  }
  var msg = group('tab-msg', [['Send a message', 'M4 5h16v11H9l-5 4z'], ['Homework marked done', 'M4 12l5 5L20 6'], ['Class board', 'M4 4h16v16H4zM4 10h16M10 10v10'], ['Automatic messages', BELL]]);
  group('tab-admin', [['New admission', 'M12 5v14M5 12h14'], ['Delete student', 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13'], ['Clean old data', 'M13 3L4 14h7l-1 7 9-11h-7z'], ['School and section', 'M3 10l9-6 9 6M6 10v9h12v-9'], ['Edit student', 'M16 4l4 4L9 19H5v-4z']]);
  if (msg[0]) msg[0].open = true;
  if (msg[1]) msg[1].addEventListener('toggle', function () { if (this.open) $('hwdLoad').click(); });
  if (msg[3]) msg[3].addEventListener('toggle', function () { if (this.open && !$('amList').children.length) $('amLoad').click(); });

  // Icons
  var gear = document.querySelector('.hdr button');
  if (gear) { gear.innerHTML = svg('M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6', 20); gear.setAttribute('aria-label', 'Settings'); }
  var json = document.querySelector('.tab-btn[onclick*="json"]'); if (json) json.lastChild.textContent = 'JSON';
  function bells() {
    document.querySelectorAll('.ttc-bell').forEach(function (b) {
      var t = b.textContent; if (t !== 'ON' && t !== 'OFF') return;
      b.innerHTML = svg(t === 'ON' ? BELL : BELL + 'M3 3l18 18', 13);
    });
  }
  new MutationObserver(bells).observe($('studentGrid'), { childList: true, subtree: true });
  // Progress follows the selection
  var update = window.updateUIState;
  var busy = false;
  window.updateUIState = function () { update(); var t = $('tab-prog'); if (!busy && t && t.classList.contains('active')) { busy = true; try { window.switchTab('prog'); } finally { busy = false; } } };

  window.addEventListener('unhandledrejection', function () { window.ttcIsland('Server did not answer. Try again.', 'bad'); });
})(); } catch (e) { console.error(e); }

// ===== gender, labour steps, student marks beside homework and chapters =====
try { (function () {
  var $ = function (i) { return document.getElementById(i); };
  var P = { book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z', school: 'M3 10l9-6 9 6M6 10v9h12v-9M10 19v-5h4v5', exam: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', done: 'M4 12.5l5 5L20 6.5', now: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', next: 'M5 12h14M13 6l6 6-6 6', no: 'M6 6l12 12M18 6L6 18', unknown: 'M6 12h.01M12 12h.01M18 12h.01' };
  var icon = function (k) { return '<svg viewBox="0 0 24 24"><path d="' + P[k] + '"/></svg>'; };
  var LOOK = { Completed: ['done', '#047857', '#D1FAE5'], Ongoing: ['now', '#1D4ED8', '#DBEAFE'], Upcoming: ['next', '#B45309', '#FEF3C7'], Yes: ['done', '#047857', '#D1FAE5'], No: ['no', '#BE123C', '#FFE4E6'], '?': ['unknown', '#64748B', '#F1F5F9'] };
  var st = document.createElement('style');
  st.textContent = '.mk{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0 2px}.mk b{font-size:12px;min-width:56px}.chip{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:20px;font-size:11px;font-weight:800}.chip svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.gsel{display:flex;gap:8px;margin-bottom:14px}.gsel button{flex:1;min-height:48px;border:2px solid #E2E8F0;border-radius:16px;background:#fff;font:800 14px "DM Sans",sans-serif}.gsel button.on{border-color:#0F172A;background:#0F172A;color:#fff}';
  document.head.appendChild(st);
  function chip(src, label, value) {
    var l = LOOK[value] || LOOK['?'];
    return '<span class="chip" style="color:' + l[1] + ';background:' + l[2] + '" title="' + label + '">' + icon(src) + label + icon(l[0]) + (value === '?' ? 'No answer' : value) + '</span>';
  }
  function row(seg, cls, html) {
    var old = seg.parentElement.querySelector('.' + cls); if (old) old.remove();
    var d = document.createElement('div'); d.className = 'mk ' + cls; d.innerHTML = html; seg.before(d);
  }
  function first(id) { return String(ALL_STUDENTS[id].name).split(' ')[0].replace(/[<>&]/g, ''); }
  function paintHw() {
    document.querySelectorAll('#hwHistoryList .exc-hw-seg').forEach(function (seg) {
      var key = seg.dataset.subj + '|||' + String(seg.dataset.task).trim(), yes = [], no = [];
      selectedIds.forEach(function (id) { ((ALL_STUDENTS[id].hwDone || []).indexOf(key) !== -1 ? yes : no).push(first(id)); });
      var tag = function (v, t) { var l = LOOK[v]; return '<span class="chip" style="color:' + l[1] + ';background:' + l[2] + '">' + icon(l[0]) + t + '</span>'; };
      row(seg, 'mkh', (yes.length ? tag('Completed', 'Marked done in PD' + (selectedIds.size > 1 ? ': ' + yes.join(', ') : '')) : '') +
        (no.length ? tag('?', 'Not marked' + (selectedIds.size > 1 ? ': ' + no.join(', ') : ' in PD')) : ''));
    });
  }
  var clean = function (s) { return s.replace(/[^\x00-\x7F]/g, '').trim(); };
  function paintSyl() {
    document.querySelectorAll('#sylHistoryList .exc-syl-seg').forEach(function (seg) {
      var html = '', chap = seg.dataset.chap;
      selectedIds.forEach(function (id) {
        var s = ALL_STUDENTS[id], subj = Object.keys(s.syllabus || {}).filter(function (k) { return clean(k) === seg.dataset.subj; })[0];
        var y = subj ? s.syllabus[subj] : null, key = subj + '|||' + chap;
        var tuition = !y ? '?' : (y.completed || []).indexOf(chap) !== -1 ? 'Completed' : (y.ongoing || []).indexOf(chap) !== -1 ? 'Ongoing' : (y.pending || []).indexOf(chap) !== -1 ? 'Upcoming' : '?';
        var school = (s.exam || {})['S::' + key], exam = (s.confirmed || {})[key] || (s.exam || {})[key];
        html += '<div class="mk" style="margin:0;width:100%">' + (selectedIds.size > 1 ? '<b>' + first(id) + '</b>' : '') + chip('book', 'Tuition', tuition) + chip('school', 'School', school === 'Not started' ? 'Upcoming' : school || '?') + chip('exam', 'Exam', exam || '?') + '</div>';
      });
      row(seg, 'mks', html);
    });
  }
  new MutationObserver(paintHw).observe($('hwHistoryList'), { childList: true });
  new MutationObserver(paintSyl).observe($('sylHistoryList'), { childList: true });
  paintHw(); paintSyl();
  // Fresh ticks every 30s without rebuilding the lists, so unsaved choices are never wiped
  setInterval(async function () {
    if (document.hidden || !selectedIds.size || !localStorage.getItem('ttc_pin')) return;
    try {
      var j = await (await fetch(WEB_APP_URL)).json(); if (j.status !== 'ok') return;
      Object.keys(j.data).forEach(function (id) { var s = ALL_STUDENTS[id]; if (s) { s.hwDone = j.data[id].hwDone; s.exam = j.data[id].exam; s.confirmed = j.data[id].confirmed; } });
      paintHw(); paintSyl();
    } catch (e) {}
  }, 30000);

  // Gender decides which hero the student sees
  function picker(id, before) {
    var d = document.createElement('div');
    d.innerHTML = '<label>Gender</label><input type="hidden" id="' + id + '"><div class="gsel"><button type="button" data-g="Boy">Boy</button><button type="button" data-g="Girl">Girl</button></div>';
    before.before(d);
    d.querySelectorAll('button').forEach(function (b) { b.onclick = function () { $(id).value = b.dataset.g; mark(id); }; });
  }
  function mark(id) { var i = $(id); i.nextElementSibling.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.g === i.value); }); }
  picker('edGender', $('edSave')); picker('newStuGender', $('newStuParent').parentNode);
  $('edLoad').addEventListener('click', function () { if (selectedIds.size !== 1) return; var id = Array.from(selectedIds)[0]; $('edGender').value = ALL_STUDENTS[id].gender || ''; mark('edGender'); });
  var fire = window.fireWebhook;
  window.fireWebhook = function (p) {
    if (p[0] && p[0].type === 'ADD_STUDENT') { p[0].gender = $('newStuGender').value; $('newStuGender').value = ''; mark('newStuGender'); }
    return fire(p);
  };
  ['Boy', 'Girl'].forEach(function (g) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'add-more-btn'; b.textContent = 'Set all selected students as ' + g;
    b.onclick = async function () {
      var ids = Array.from(selectedIds);
      if (!ids.length) return window.ttcIsland('Select students first', 'bad');
      if (!(await window.ttcAsk('Set as ' + g + '?', ids.length + ' student(s)'))) return;
      window.showStatus('load', 'Saving');
      try {
        var j = await (await fetch(WEB_APP_URL, { method: 'POST', body: JSON.stringify([{ type: 'SET_GENDER', studentIds: ids, gender: g }]) })).json();
        if (j.status !== 'success') throw 0;
        window.showStatus('success', 'Saved'); await init();
      } catch (e) { window.showStatus('error', 'Not saved'); }
      window.closeStatus();
    };
    $('edSave').parentNode.appendChild(b);
  });

  // Named steps while the Master Portal saves
  var show = window.showStatus, hide = window.closeStatus, walk, wait, began = 0;
  window.showStatus = function (type, title, sub) {
    clearInterval(walk); clearTimeout(wait);
    if (type === 'load') {
      var steps = ['Checking details', 'Writing to the sheet', 'Confirming'], i = 0; began = Date.now();
      show('load', steps[0]); walk = setInterval(function () { if (i < 2) show('load', steps[++i]); }, 600);
    } else wait = setTimeout(function () { began = 0; hide(); show(type, title, sub); }, began ? Math.max(0, 1800 - (Date.now() - began)) : 0);
  };
  window.closeStatus = function () { if (!began) hide(); };
})(); } catch (e) { console.error(e); }
