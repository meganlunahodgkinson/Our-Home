/* Our Home: sign in, keep both phones in step, then start the app. */
(function () {
  var C = window.HOME_CONFIG || {};
  var LS = window.localStorage;
  var META = '__meta', DIRTY = '__dirty', LAST = '__lastpull';
  var configured = !!(C.url && C.key && C.url.indexOf('PASTE') < 0 && C.key.indexOf('PASTE') < 0);
  var sb = null, timers = {}, flushing = false, flushAgain = false, pendingApply = false;

  function jget(k, d) { try { var v = LS.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function jset(k, v) { try { LS.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function skip(k) { return k.indexOf('sb-') === 0 || k.indexOf('__') === 0; }
  function dot(s) {
    var d = document.getElementById('sync-dot'); if (!d) return;
    d.className = 'sync-dot ' + s;
    d.title = s === 'ok' ? 'Synced' : s === 'busy' ? 'Syncing' : 'Offline, changes will sync later';
  }

  // ---- sending changes ----
  function push(key) {
    if (!configured || !sb || skip(key)) return;
    var d = jget(DIRTY, {}); d[key] = 1; jset(DIRTY, d);
    clearTimeout(timers[key]); timers[key] = setTimeout(flush, 700);
    dot('busy');
  }
  async function flush() {
    if (!configured || !sb) return;
    if (flushing) { flushAgain = true; return; }
    flushing = true;
    try {
      var d = jget(DIRTY, {}), keys = Object.keys(d);
      if (!keys.length) { dot('ok'); return; }
      var raws = {};
      var rows = keys.map(function (k) { var raw = LS.getItem(k); raws[k] = raw; return { key: k, value: raw === null ? null : JSON.parse(raw) }; });
      var r = await sb.from('kv').upsert(rows, { onConflict: 'key' }).select('key,updated_at');
      if (r.error) throw r.error;
      var meta = jget(META, {}), dd = jget(DIRTY, {});
      (r.data || []).forEach(function (x) {
        meta[x.key] = x.updated_at;
        if (LS.getItem(x.key) === raws[x.key]) delete dd[x.key];
      });
      jset(META, meta); jset(DIRTY, dd);
      dot(Object.keys(dd).length ? 'busy' : 'ok');
    } catch (e) { dot('off'); }
    finally { flushing = false; if (flushAgain) { flushAgain = false; setTimeout(flush, 300); } }
  }

  // ---- receiving changes ----
  async function pull(full) {
    var meta = jget(META, {}), dirty = jget(DIRTY, {}), last = jget(LAST, '');
    var q = sb.from('kv').select('key,value,updated_at');
    if (last && !full) q = q.gte('updated_at', new Date(new Date(last).getTime() - 5000).toISOString());
    var r = await q;
    if (r.error) throw r.error;
    var changed = [], max = last;
    (r.data || []).forEach(function (row) {
      if (skip(row.key)) return;
      if (!max || row.updated_at > max) max = row.updated_at;
      if (dirty[row.key]) return;
      var lt = meta[row.key];
      if (!lt || row.updated_at > lt) {
        try { LS.setItem(row.key, JSON.stringify(row.value)); } catch (e) {}
        meta[row.key] = row.updated_at; changed.push(row.key);
      }
    });
    jset(META, meta); if (max) jset(LAST, max);
    return changed;
  }
  function busyUi() {
    var a = document.activeElement, sheet = document.getElementById('sheet-bg');
    return (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) || (sheet && sheet.classList.contains('open'));
  }
  function applyChanges() {
    if (busyUi()) { pendingApply = true; return; }
    pendingApply = false;
    if (window.__applyRemote) window.__applyRemote();
  }
  async function poll() {
    if (!configured || !sb || document.hidden) return;
    try {
      await flush();
      var ch = await pull(false);
      dot(Object.keys(jget(DIRTY, {})).length ? 'busy' : 'ok');
      if (ch.length || pendingApply) applyChanges();
    } catch (e) { dot('off'); }
  }

  // ---- sign in ----
  function showLogin(done) {
    var o = document.getElementById('login'); o.style.display = 'flex';
    var f = document.getElementById('login-form'), err = document.getElementById('login-err'), btn = document.getElementById('login-btn');
    f.onsubmit = async function (ev) {
      ev.preventDefault(); err.textContent = ''; btn.disabled = true;
      try {
        var r = await sb.auth.signInWithPassword({ email: document.getElementById('login-email').value.trim(), password: document.getElementById('login-pass').value });
        if (r.error) { err.textContent = /fetch|network/i.test(r.error.message) ? 'No connection. Try again online.' : 'Wrong email or password.'; btn.disabled = false; return; }
        o.style.display = 'none'; done();
      } catch (e) { err.textContent = 'No connection. Try again online.'; btn.disabled = false; }
    };
  }
  function hasStoredSession() { for (var i = 0; i < LS.length; i++) { if (LS.key(i).indexOf('sb-') === 0) return true; } return false; }
  async function ensureSession() {
    try { var r = await sb.auth.getSession(); if (r && r.data && r.data.session) return; } catch (e) {}
    if (hasStoredSession() && !navigator.onLine) return;
    await new Promise(function (resolve) { showLogin(resolve); });
  }

  function loadApp() {
    var s = document.createElement('script'); s.src = 'app.js';
    s.onload = function () {
      if (!configured) return;
      setInterval(poll, 15000);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) poll(); });
      window.addEventListener('online', poll);
      window.addEventListener('focus', poll);
      flush();
    };
    document.body.appendChild(s);
  }
  window.HomeSync = { push: push, flush: flush, poll: poll };

  async function boot() {
    if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register('sw.js'); } catch (e) {} }
    if (!configured || !window.supabase) { loadApp(); return; }
    sb = window.supabase.createClient(C.url, C.key);
    try {
      await ensureSession();
      await Promise.race([pull(true), new Promise(function (_, rej) { setTimeout(function () { rej(new Error('slow')); }, 6000); })]);
      dot('ok');
    } catch (e) { dot('off'); }
    loadApp();
  }
  boot();
})();
