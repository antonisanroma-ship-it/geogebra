import * as F from './firebase.js';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let problems = [], onSaved = () => {}, started = false;

export async function initAdmin(cb) {
  onSaved = cb;
  if (started) return; started = true;
  $('#c-add').onclick = () => { problems.push({ id: 'p' + Date.now(), title: '', text: '', object: '', answer: '' }); drawProblems(); };
  $('#c-save').onclick = save;
  $('#r-reload').onclick = results;
  const s = await F.getDoc(F.doc(F.db, 'config', 'main'));
  const c = s.exists() ? s.data() : {};
  $('#c-material').value = c.materialId || '';
  $('#c-title').value = c.title || '';
  problems = c.problems || [];
  drawProblems();
  results();
}

function drawProblems() {
  $('#c-problems').innerHTML = problems.map((p, i) => `
    <fieldset data-i="${i}"><legend>Problema ${i + 1}</legend>
      <label>Títol<input data-k="title" value="${esc(p.title)}"></label>
      <label>Enunciat<textarea data-k="text" rows="2">${esc(p.text)}</textarea></label>
      <label>Objecte GeoGebra a comprovar<input data-k="object" value="${esc(p.object)}" placeholder="nom d'un booleà o nombre"></label>
      <label>Resposta numèrica (buit = booleà true)<input data-k="answer" value="${esc(p.answer)}"></label>
      <button class="btn small" data-del="${i}">Elimina</button>
    </fieldset>`).join('');
  $('#c-problems').querySelectorAll('[data-k]').forEach(el =>
    el.oninput = () => problems[+el.closest('fieldset').dataset.i][el.dataset.k] = el.value);
  $('#c-problems').querySelectorAll('[data-del]').forEach(b =>
    b.onclick = () => { problems.splice(+b.dataset.del, 1); drawProblems(); });
}

async function save() {
  await F.setDoc(F.doc(F.db, 'config', 'main'), {
    materialId: $('#c-material').value.trim(), title: $('#c-title').value.trim(), problems, updated: F.serverTimestamp()
  });
  $('#c-msg').textContent = 'Desat ✓';
  onSaved();
}

async function results() {
  const [rs, us] = await Promise.all([F.getDocs(F.collection(F.db, 'results')), F.getDocs(F.collection(F.db, 'users'))]);
  const res = rs.docs.map(d => d.data()), users = us.docs.map(d => d.data());
  const byUser = {};
  users.forEach(u => byUser[u.email] = { name: u.name, email: u.email, solved: 0, attempts: 0, items: [] });
  res.forEach(r => {
    const u = byUser[r.email] ??= { name: r.name, email: r.email, solved: 0, attempts: 0, items: [] };
    u.attempts += r.attempts || 0; if (r.correct) u.solved++; u.items.push(r);
  });
  const total = problems.length;
  $('#r-group').innerHTML = `<table><tr><th>Problema</th><th>Resolts</th><th>Intents</th></tr>` +
    problems.map(p => {
      const rr = res.filter(r => r.problemId === p.id);
      return `<tr><td>${esc(p.title)}</td><td>${rr.filter(r => r.correct).length}/${users.length}</td><td>${rr.reduce((a, r) => a + (r.attempts || 0), 0)}</td></tr>`;
    }).join('') + `</table>`;
  $('#r-users').innerHTML = Object.values(byUser).sort((a, b) => (a.name || '').localeCompare(b.name || '')).map(u => `
    <details><summary>${esc(u.name)} — ${u.solved}/${total} · ${u.attempts} intents</summary>
      <small>${esc(u.email)}</small>
      <ul>${problems.map(p => { const r = u.items.find(x => x.problemId === p.id);
        return `<li>${r?.correct ? '✅' : r ? '❌' : '·'} ${esc(p.title)}${r ? ` (${r.attempts} intents)` : ''}</li>`; }).join('')}</ul>
    </details>`).join('') || '<p class="muted">Encara no hi ha alumnes.</p>';
}
