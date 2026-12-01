// Live data layer.
// - With FIREBASE_CONFIG filled in: Firebase Realtime Database (students: anonymous auth,
//   presenter: email/password account). Rules in database.rules.json.
// - Empty config: "rehearsal" mode, a mock that syncs between tabs of the same browser.
(function(){
"use strict";
const cfg = window.FIREBASE_CONFIG || {};
const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
const hasFb = !!(cfg.apiKey && cfg.databaseURL);
const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
const split = p => p.split('/').filter(Boolean);

/* ---------- mock (same-browser) backend ---------- */
const KEY = 'fisika-live-mock';
const listeners = new Set();
let bc = null; try { bc = new BroadcastChannel('fisika-live'); } catch (_) {}
function readTree(){ try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) { return {}; } }
function writeTree(t){ try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (_) {} }
function getAt(t, path){ let n = t; for (const k of split(path)) { if (n == null || typeof n !== 'object') return null; n = n[k]; } return n === undefined ? null : n; }
function setAt(t, path, val){ const ks = split(path); let n = t; ks.slice(0, -1).forEach(k => { if (typeof n[k] !== 'object' || n[k] === null) n[k] = {}; n = n[k]; }); const last = ks[ks.length - 1];
  if (val === null) delete n[last]; else n[last] = JSON.parse(JSON.stringify(val)); }
function notify(){ const t = readTree(); listeners.forEach(l => l.cb(getAt(t, l.path))); }
if (bc) bc.onmessage = () => notify();
window.addEventListener('storage', e => { if (e.key === KEY) notify(); });
const mock = {
  on(path, cb){ const l = { path, cb }; listeners.add(l); cb(getAt(readTree(), path)); return () => listeners.delete(l); },
  async set(path, val){ const t = readTree(); setAt(t, path, val); writeTree(t); notify(); if (bc) bc.postMessage(1); },
  async update(path, obj){ const t = readTree(); for (const k in obj) setAt(t, path + '/' + k, obj[k]); writeTree(t); notify(); if (bc) bc.postMessage(1); },
  async push(path, val){ const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); await mock.set(path + '/' + id, val); return id; },
  async remove(path){ return mock.set(path, null); },
};

/* ---------- public API ---------- */
const Live = { mode: hasFb ? 'firebase' : 'local', user: null, uid: null };
let ready = null;
Live.init = function(){
  if (ready) return ready;
  ready = (async () => {
    if (!hasFb) {
      let id = null; try { id = sessionStorage.getItem('fisika-uid'); } catch (_) {}
      if (!id) { id = 'dev' + Math.random().toString(36).slice(2, 10); try { sessionStorage.setItem('fisika-uid', id); } catch (_) {} }
      Live.uid = id; Live.api = mock; return Live;
    }
    await loadScript(FB + 'firebase-app-compat.js');
    await loadScript(FB + 'firebase-auth-compat.js');
    await loadScript(FB + 'firebase-database-compat.js');
    firebase.initializeApp(cfg);
    const auth = firebase.auth(), db = firebase.database();
    Live.auth = auth;
    await new Promise(res => {
      auth.onAuthStateChanged(u => {
        if (u) { Live.user = u; Live.uid = u.uid; res(); if (Live.onAuth) Live.onAuth(u); }
        else auth.signInAnonymously().catch(e => { console.warn('auth', e); res(); });
      });
    });
    const ref = p => db.ref(p);
    // server clock offset, so every device counts down against the same time
    ref('.info/serverTimeOffset').on('value', s => { Live.offset = s.val() || 0; });
    Live.api = {
      on(path, cb){ const r = ref(path); const h = s => cb(s.val()); r.on('value', h); return () => r.off('value', h); },
      set: (p, v) => ref(p).set(v),
      update: (p, o) => ref(p).update(o),
      async push(p, v){ const r = ref(p).push(); await r.set(v); return r.key; },
      remove: p => ref(p).remove(),
    };
    return Live;
  })();
  return ready;
};
Live.offset = 0;
Live.now = () => Date.now() + (Live.offset || 0);
Live.on = (p, cb) => Live.api.on(p, cb);
Live.set = (p, v) => Live.api.set(p, v);
Live.update = (p, o) => Live.api.update(p, o);
Live.push = (p, v) => Live.api.push(p, v);
Live.remove = p => Live.api.remove(p);
Live.isAdmin = () => Live.mode === 'local' || !!(Live.user && !Live.user.isAnonymous);
Live.login = (email, pw) => Live.auth.signInWithEmailAndPassword(email, pw);
Live.logout = () => Live.auth.signOut();
window.Live = Live;
})();
