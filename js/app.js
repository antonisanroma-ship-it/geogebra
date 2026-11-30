import * as F from './firebase.js';
import { initAdmin } from './admin.js';

const $ = s => document.querySelector(s);
let user, cfg = null, mine = {}, cur = 0, api = null, loadedMaterial = null;

$('#login').onclick = async () => {
  try { await F.signInWithPopup(F.auth, F.provider); }
  catch (e) {
    if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(e.code))
      F.signInWithRedirect(F.auth, F.provider);
    else $('#err').textContent = e.message;
  }
};
$('#logout').onclick = () => F.signOut(F.auth);

document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
  document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('active', x === b));
  $('#student').hidden = b.dataset.tab !== 'student';
  $('#admin').hidden = b.dataset.tab !== 'admin';
});

F.onAuthStateChanged(F.auth, async u => {
  user = u;
  $('#login-view').hidden = !!u;
  $('#app').hidden = !u;
  if (!u) return;
  $('#who').textContent = u.displayName || u.email;
  F.setDoc(F.doc(F.db, 'users', u.uid), { name: u.displayName, email: u.email, last: F.serverTimestamp() }, { merge: true });
  const isAdmin = u.email === F.ADMIN_EMAIL;
  $('#tab-admin').hidden = !isAdmin;
  await load();
  if (isAdmin) initAdmin(load);
});

async function load() {
  const s = await F.getDoc(F.doc(F.db, 'config', 'main'));
  cfg = s.exists() ? s.data() : null;
  const r = await F.getDocs(F.query(F.collection(F.db, 'results'), F.where('uid', '==', user.uid)));
  mine = {}; r.forEach(d => mine[d.data().problemId] = d.data());
  const ok = cfg && cfg.materialId && (cfg.problems || []).length;
  $('#empty').hidden = !!ok;
  $('#ggb').hidden = $('#chips').hidden = document.querySelector('#student .card').hidden = !ok;
  if (!ok) return;
  cur = Math.min(cur, cfg.problems.length - 1);
  if (loadedMaterial !== cfg.materialId) injectGgb(cfg.materialId);
  render();
}

function injectGgb(id) {
  loadedMaterial = id; api = null;
  $('#ggb').innerHTML = '';
  const w = Math.min($('#student').clientWidth || 360, 900);
  new GGBApplet({
    appName: 'classic', material_id: id, width: w, height: Math.round(w * 1.1),
    showToolBar: false, showAlgebraInput: false, showMenuBar: false,
    borderColor: null, scaleContainerClass: 'ggb', allowUpscale: true,
    appletOnLoad: a => { api = a; }
  }, true).inject('ggb');
}

function render() {
  $('#chips').innerHTML = cfg.problems.map((p, i) =>
    `<button class="chip ${i === cur ? 'on' : ''} ${mine[p.id]?.correct ? 'done' : ''}" data-i="${i}">${mine[p.id]?.correct ? '✓ ' : ''}${i + 1}</button>`).join('');
  $('#chips').querySelectorAll('.chip').forEach(c => c.onclick = () => { cur = +c.dataset.i; $('#msg').textContent = ''; render(); });
  const p = cfg.problems[cur];
  $('#p-title').textContent = p.title;
  $('#p-text').textContent = p.text || '';
}

$('#check').onclick = async () => {
  const p = cfg.problems[cur], msg = $('#msg');
  if (!api) { msg.textContent = "L'applet encara es carrega…"; return; }
  if (!api.exists(p.object)) { msg.textContent = `Falta l'objecte «${p.object}» a l'applet.`; return; }
  const v = api.getValue(p.object);
  const ok = (p.answer !== '' && p.answer != null)
    ? Math.abs(v - Number(p.answer)) <= 0.01 : v === 1;
  msg.className = 'msg ' + (ok ? 'ok' : 'ko');
  msg.textContent = ok ? '✅ Correcte!' : '❌ Encara no. Torna-ho a provar.';
  await F.setDoc(F.doc(F.db, 'results', `${user.uid}_${p.id}`), {
    uid: user.uid, name: user.displayName, email: user.email,
    problemId: p.id, title: p.title,
    correct: ok || !!mine[p.id]?.correct,
    attempts: F.increment(1), updated: F.serverTimestamp()
  }, { merge: true });
  mine[p.id] = { ...(mine[p.id] || {}), problemId: p.id, correct: ok || !!mine[p.id]?.correct };
  render();
};
