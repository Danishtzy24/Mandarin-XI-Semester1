/* =============================================================
   LATIHAN — kuis satu per satu dengan koreksi langsung
   - sesi & pengacakan mengikuti mesin lama (tersimpan di perangkat)
   - latihan campuran: 10 soal, satu dari tiap kelompok bab
   ============================================================= */
import { COURSE } from './content';
import { ASESMEN, AS_MAP } from './asesmen';
import { Q_MAP, questionsOf, shortTitleOf, toneOf, QGROUPS, babImg } from './data';
import type { Question, QuizSession, SavedState } from './types';
import { $, $$, esc, icon, plain } from './lib';
import { hscroll, initHScroll, centerInTrack } from './ui';

const KEY = 'man-xi-course-v1';
const reducedM = matchMedia('(prefers-reduced-motion: reduce)');
let state: SavedState = { version: 1, current: 1, sessions: {} };
try {
  const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (raw?.version === 1 && raw.sessions && typeof raw.sessions === 'object' && !Array.isArray(raw.sessions)) state = raw;
} catch { /* penyimpanan tidak tersedia */ }

function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* privat */ } }

/* bank soal gabungan: per-bab + campuran + asesmen */
const QLOOK = (id: string): Question | undefined => Q_MAP.get(id) ?? AS_MAP.get(id);

/* ---------- utilitas acak ---------- */
function randomInt(n: number): number {
  if (globalThis.crypto?.getRandomValues) { const limit = Math.floor(4294967296 / n) * n, a = new Uint32Array(1); do { crypto.getRandomValues(a) } while (a[0] >= limit); return a[0] % n }
  return Math.floor(Math.random() * n);
}
function shuffle<T>(items: readonly T[]): T[] { const a = [...items]; for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a }
function differentOrder<T>(a: readonly T[], prior: readonly T[] | null): T[] { const out = shuffle(a); if (out.length > 1 && prior && out.join('|') === prior.join('|')) [out[0], out[1]] = [out[1], out[0]]; return out }

/* ---------- validasi sesi tersimpan ---------- */
function normSet(x: string) { return x.split(',').sort().join(',') }
function validSession(s: QuizSession | undefined, key: string): boolean {
  if (!s || !Array.isArray(s.order) || !s.options || !s.answers || typeof s.submitted !== 'boolean') return false;
  const expected = key === 'asesmen' ? ASESMEN.map(q => q.id) : key === 'mixed' ? null : COURSE.chapters.find(c => String(c.id) === key)?.questions;
  if (s.order.length !== (expected ? expected.length : QGROUPS.length) || new Set(s.order).size !== s.order.length) return false;
  for (const id of s.order) {
    const q = QLOOK(id); if (!q || (expected && !expected.includes(id))) return false;
    const opts = s.options[id];
    if (!Array.isArray(opts) || opts.length !== q.options.length || new Set(opts).size !== opts.length || opts.some(o => !q.options.some(v => v.id === o))) return false;
    if (s.answers[id] && s.answers[id].split(',').some(x => !opts.includes(x))) return false;
  }
  return true;
}
for (const k of Object.keys(state.sessions)) if (!['mixed', 'asesmen', ...COURSE.chapters.map(c => String(c.id))].includes(k) || !validSession(state.sessions[k], k)) delete state.sessions[k];
/* asesmen yang sudah dinilai direset penuh saat halaman dibuka lagi */
if (state.sessions.asesmen?.submitted) { delete state.sessions.asesmen; persist(); }

/* ---------- pembuatan sesi ---------- */
function mixedQuestions(previous?: QuizSession): string[] {
  const old = new Set(previous?.order || []), groups = QGROUPS; const chosen: string[] = [];
  for (const g of groups) { const pool = COURSE.questions.filter(q => q.group === g); const fresh = pool.filter(q => !old.has(q.id)); chosen.push(shuffle(fresh.length ? fresh : pool)[0].id) }
  return chosen;
}
function makeSession(key: string): QuizSession {
  const previous = state.sessions[key];
  const pool = key === 'asesmen' ? ASESMEN.map(q => q.id) : key === 'mixed' ? mixedQuestions(previous) : questionsOf(Number(key)).map(q => q.id);
  /* asesmen: urutan tetap sesuai kisi-kisi, tidak diacak */
  const order = key === 'asesmen' ? pool : differentOrder(pool, previous?.order);
  const slots = differentOrder(order.map((_, i) => i % 4), null);
  const options: Record<string, string[]> = {};
  order.forEach((id, i) => {
    const q = QLOOK(id)!;
    if (q.type === 'multi') {
      const all = shuffle(q.options.map(o => o.id));
      if (previous?.options[id]?.join('|') === all.join('|')) [all[0], all[1]] = [all[1], all[0]];
      options[id] = all; return;
    }
    const correctIds = q.correct.split(',');
    const wrong = shuffle(q.options.filter(o => !correctIds.includes(o.id)).map(o => o.id));
    const slot = slots[i] % q.options.length; wrong.splice(slot, 0, ...correctIds);
    if (previous?.options[id]?.join('|') === wrong.join('|')) {
      const positions = wrong.map((_, n) => n).filter(n => n !== slot);
      if (positions.length > 1) { [wrong[positions[0]], wrong[positions[1]]] = [wrong[positions[1]], wrong[positions[0]]] }
    }
    options[id] = wrong;
  });
  const s: QuizSession = { order, options, answers: {}, submitted: false, i: 0, done: false, checked: [] };
  state.sessions[key] = s; persist(); return s;
}

/* ---------- status jawaban per soal ---------- */
/* nilai 0..1: PGK dijawab sebagian tetap mendapat poin sebagian (benar-salah)/total-benar */
export function creditQ(q: Question, ans: string | undefined): number {
  if (!ans) return 0;
  if (q.type !== 'multi') return ans === q.correct ? 1 : 0;
  const picks = ans.split(',').filter(Boolean);
  if (!picks.length) return 0;
  const corr = q.correct.split(',');
  const b = picks.filter(p => corr.includes(p)).length;
  const w = picks.length - b;
  return Math.max(0, (b - w) / corr.length);
}
export function isRightQ(q: Question, ans: string | undefined) { if (!ans) return false; return q.type === 'multi' ? normSet(ans) === normSet(q.correct) : ans === q.correct }
function score(s: QuizSession) {
  let correct = 0, partial = 0, blank = 0, sum = 0;
  for (const id of s.order) {
    const a = s.answers[id];
    if (!a) { blank++; continue; }
    const c = creditQ(QLOOK(id)!, a);
    sum += c;
    if (c >= 1) correct++; else if (c > 0) partial++;
  }
  const wrong = s.order.length - correct - partial - blank;
  return { correct, partial, blank, wrong, total: s.order.length, value: Math.round(sum / s.order.length * 100) };
}
export function savedGrade(key: string): number | null {
  const s = state.sessions[key]; if (!s?.submitted) return null;
  return score(s).value;
}

/* ---------- tampilan ---------- */
export function quizView(key: string, title: string, tone: string, desc: string): string {
  const mixed = key === 'mixed';
  const isAs = key === 'asesmen';
  const qs = isAs ? ASESMEN : mixed ? COURSE.questions : questionsOf(Number(key));
  const nMcq = qs.filter(q => (q.type || 'single') === 'single').length;
  const nMulti = qs.filter(q => q.type === 'multi').length;
  const count = isAs ? ASESMEN.length : mixed ? QGROUPS.length : qs.length;
  const resumed = state.sessions[key] && !state.sessions[key].submitted;
  const art = isAs ? babImg(3) : mixed ? babImg(QGROUPS.length) : babImg(Number(key) || 1);
  return `<div class="qz t-${tone}" id="quiz" data-key="${key}">
    <div class="qz-start">
      <figure class="qz-art"><img src="${art}" width="880" height="480" alt="" loading="lazy" decoding="async"></figure>
      <div class="qz-badge">${icon('target')}</div>
      <h2>${esc(title)}</h2>
      <p>${esc(desc)}</p>
      <div class="qz-kinds" style="--n:2">
        ${mixed ? `<div><b>${QGROUPS.length}</b><span>Soal acak</span></div><div><b>${QGROUPS.length}</b><span>Kelompok bab</span></div>` : isAs ? `<div><b>${ASESMEN.length}</b><span>Soal resmi kisi-kisi</span></div><div><b>PG · PGK · B/S</b><span>Bentuk soal</span></div>` : `<div><b>${count}</b><span>Soal</span></div><div><b>${nMcq && nMulti ? 'PG + PGK' : nMulti ? 'PGK' : 'PG'}</b><span>Bentuk soal</span></div>`}
      </div>
      <div class="qz-cta">
        <button class="btn btn-primary btn-lg" data-act="qz-start">${icon('play')} ${resumed ? (isAs ? 'Lanjutkan asesmen' : 'Lanjutkan latihan') : isAs ? `Mulai asesmen ${count} soal` : `Mulai ${count} soal`}</button>
        ${resumed ? `<button class="btn btn-ghost btn-lg" data-act="qz-fresh">${icon('shuffle')} Acak baru</button>` : ''}
      </div>
      <small class="qz-note">${icon('info')} ${isAs ? 'Urutan soal mengikuti kisi-kisi UAS. Jawaban tersimpan otomatis di perangkat ini.' : 'Soal dan pilihan diacak. Jawaban tersimpan otomatis di perangkat ini.'}</small>
    </div></div>`;
}

interface Live { key: string; s: QuizSession }
let S: Live | null = null;

export function startQuiz(key: string, fresh = false) {
  if (fresh || !state.sessions[key] || state.sessions[key].submitted) makeSession(key);
  S = { key, s: state.sessions[key] };
  draw();
}

const letter = (j: number, type: string) => type === 'tf' ? 'BS'[j] || '?' : 'ABCDE'[j] || '?';

function dots() {
  return `<div class="qz-dots">${hscroll(S!.s.order.map((id, i) => {
    const a = S!.s.answers[id];
    const q = QLOOK(id)!;
    const done = !!a && (q.type !== 'multi' || (S!.s.checked?.includes(id) ?? false));
    const c = done ? creditQ(q, a) : 0;
    const cls = i === S!.s.i ? 'cur' : !done ? '' : c >= 1 ? 'ok' : c > 0 ? 'mid' : 'no';
    return `<button class="${cls}" data-act="qz-go" data-i="${i}" aria-label="Soal ${i + 1}">${i + 1}</button>`;
  }).join(''), { label: 'Nomor soal', controls: false })}</div>`;
}

function optsHTML(q: Question) {
  const raw = S!.s.answers[q.id]; const type = q.type || 'single'; const multi = type === 'multi';
  const checked = S!.s.checked?.includes(q.id) ?? false;
  const picks = raw ? raw.split(',') : [];
  const revealed = !!raw && (!multi || checked);
  const correctIds = multi ? q.correct.split(',') : [q.correct];
  return `<div class="opts${type === 'tf' ? ' tf' : ''}" role="group" aria-label="Pilihan jawaban">${S!.s.options[q.id].map((oid, j) => {
    let cls = '';
    if (revealed) cls = correctIds.includes(oid) ? 'right' : picks.includes(oid) ? 'wrong' : 'dim';
    else if (picks.includes(oid)) cls = 'picked';
    const mark = revealed && correctIds.includes(oid) ? icon('check') : revealed && picks.includes(oid) ? icon('x') : '';
    return `<${!revealed ? 'button' : 'div'} class="opt ${cls}" ${!revealed ? `data-act="qz-pick" data-id="${oid}"` : ''}>
      <span class="l">${letter(j, type)}</span><span class="t">${q.options.find(o => o.id === oid)!.html}</span><span class="r">${mark}</span>
    </${!revealed ? 'button' : 'div'}>`;
  }).join('')}</div>`;
}

function feedback(q: Question) {
  const a = S!.s.answers[q.id];
  if (!a || q.type === 'multi' && !(S!.s.checked?.includes(q.id) ?? false)) return '';
  const ok = isRightQ(q, a);
  const correctIds = (q.type === 'multi' ? q.correct.split(',') : [q.correct]);
  const opts = S!.s.options[q.id];
  const ans = correctIds.map(cid => `${letter(opts.indexOf(cid), q.type || 'single')}. ${q.options.find(o => o.id === cid)?.text ?? ''}`).join(correctIds.length > 1 ? '  dan  ' : '');
  return `<div class="fb ${ok ? 'ok' : 'no'}" role="status"><span class="fi">${icon(ok ? 'check' : 'x')}</span><div><b>${ok ? 'Jawabanmu benar' : creditQ(q, a) > 0 ? `Sebagian benar. Jawaban lengkap: ${esc(ans)}` : `Kurang tepat. Jawaban: ${esc(ans)}`}</b><p>${esc(plain(q.explanation ?? ''))}</p></div></div>`;
}

function draw() {
  const root = qRoot(); if (!root || !S) return;
  const s = S.s;
  if (s.done) return result(root);
  const q = QLOOK(s.order[s.i])!;
  const answeredCount = s.order.filter(id => s.answers[id]).length;
  const multi = q.type === 'multi';
  const picked = s.answers[q.id]?.split(',').filter(Boolean).length ?? 0;
  root.innerHTML = `
    <div class="qz-top"><button class="icon-btn" data-act="qz-quit" aria-label="Keluar dari latihan">${icon('x')}</button><div class="bar"><i style="width:${(answeredCount / s.order.length) * 100}%"></i></div><span class="count">${answeredCount}/${s.order.length} dijawab</span></div>
    ${dots()}
    <article class="qz-card" aria-live="polite">
      <div class="qz-meta"><span class="qz-num">Soal ${s.i + 1}</span><span class="qz-kind">${q.type === 'tf' ? 'Benar / Salah' : multi ? 'PGK · pilih semua yang benar' : 'Pilihan ganda'}</span><span class="qz-src">${q.group ? `Bab ${q.group} · ${esc(shortTitleOf(q.group))}` : 'Asesmen · pengetahuan umum & pelafalan'}</span></div>
      ${q.text ? `<div class="qz-passage">${q.text}</div>` : ''}
      <div class="qz-prompt">${q.prompt}</div>
      ${optsHTML(q)}
      ${multi && !s.checked?.includes(q.id) ? `<button class="btn btn-dark btn-sm qz-check" data-act="qz-check" ${picked ? '' : 'disabled'}>${icon('check')} Periksa jawaban</button>` : ''}
      ${feedback(q)}
      <div class="qz-nav">
        <button class="btn btn-ghost btn-sm" data-act="qz-prev" ${s.i === 0 ? 'disabled' : ''}>${icon('back')} Sebelumnya</button>
        ${s.i === s.order.length - 1
          ? `<button class="btn btn-primary btn-sm" data-act="qz-finish">Lihat hasil ${icon('arrow')}</button>`
          : `<button class="btn ${s.answers[q.id] ? 'btn-primary' : 'btn-ghost'} btn-sm" data-act="qz-next">${s.answers[q.id] ? 'Soal berikutnya' : 'Lewati'} ${icon('arrow')}</button>`}
      </div>
    </article>`;
  initHScroll(root); centerInTrack(root.querySelector<HTMLElement>('.qz-dots .cur'));
}

function result(root: HTMLElement) {
  const s = S!.s;
  const r = score(s);
  const val = r.value;
  const msg = val >= 85 ? ['Luar biasa', 'Kamu sudah menguasai bab ini dengan sangat baik.'] : val >= 70 ? ['Bagus', 'Sebagian besar sudah paham. Bahas lagi soal yang salah, ya.'] : val >= 50 ? ['Lumayan, terus semangat', 'Baca ulang materi di bagian yang salah, lalu coba lagi.'] : ['Ayo coba lagi', 'Mulai dari materi dan peta konsep dulu. Pelan-pelan pasti bisa.'];
  const tone = val >= 70 ? 'var(--c-green)' : val >= 50 ? 'var(--c-amber)' : 'var(--c-red)';
  root.innerHTML = `<div class="qz-result">
    <div class="score" style="--p:${val};--tone:${tone}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="tr"/><circle cx="60" cy="60" r="52" class="fg" pathLength="100" style="stroke-dasharray:${val} 100"/></svg><div><b>${val}</b><span>nilai</span></div></div>
    <h2>${msg[0]}</h2><p>${msg[1]}</p>
    <div class="qz-stats"><div><b style="color:var(--c-green)">${r.correct}</b><span>Benar</span></div>${r.partial ? `<div><b style="color:var(--c-amber)">${r.partial}</b><span>Sebagian</span></div>` : ''}<div><b style="color:var(--c-red)">${r.wrong}</b><span>Salah</span></div><div><b>${r.blank}</b><span>Kosong</span></div></div>
    <div class="row-c"><button class="btn btn-primary" data-act="qz-again">${icon('repeat')} Ulangi</button><button class="btn btn-ghost" data-act="qz-review">${icon('list')} Lihat pembahasan</button></div>
    <div class="review" id="review" hidden>${s.order.map((id, i) => {
      const q = QLOOK(id)!; const a = s.answers[id];
      const c = a ? creditQ(q, a) : 0;
      const v = !a ? null : c >= 1 ? 1 : 0;
      const cls = !a ? 'none' : c >= 1 ? 'ok' : c > 0 ? 'mid' : 'no';
      const correctIds = (q.type === 'multi' ? q.correct.split(',') : [q.correct]);
      const opts = s.options[id];
      const right = correctIds.map(cid => `${letter(opts.indexOf(cid), q.type || 'single')}. ${q.options.find(o => o.id === cid)?.text ?? ''}`).join(correctIds.length > 1 ? '  dan  ' : '');
      return `<div class="rv"><span class="s ${cls}">${i + 1}</span><div><b>${q.prompt}</b><p>${a ? (v === 1 ? '' : `Jawaban benar: ${esc(right)}. `) : 'Tidak dijawab. '} ${esc(plain(q.explanation ?? ''))}</p></div></div>`;
    }).join('')}</div></div>`;
}

export const resetQuiz = () => { S = null; };
export function closeQuiz() { S = null; }

/** menangani klik data-act="qz-*"; true bila ditangani */
export function quizClick(act: string, el: HTMLElement): boolean {
  if (!act.startsWith('qz-')) return false;
  const root = el.closest<HTMLElement>('[data-key]');
  if (act === 'qz-start') { if (root) { startQuiz(root.dataset.key!); scrollToCard(); } return true; }
  if (act === 'qz-fresh') { if (root) { startQuiz(root.dataset.key!, true); scrollToCard(); } return true; }
  if (!S) return true;
  const s = S.s;
  const q = QLOOK(s.order[s.i])!;
  const multi = q.type === 'multi';
  switch (act) {
    case 'qz-pick': {
      if (s.submitted) break;
      const id = el.dataset.id!;
      if (multi) {
        const cur = new Set((s.answers[q.id] || '').split(',').filter(Boolean));
        if (cur.has(id)) cur.delete(id); else cur.add(id);
        if (cur.size) s.answers[q.id] = [...cur].sort().join(','); else delete s.answers[q.id];
        persist();
        el.classList.toggle('picked');
        const btn = root?.querySelector<HTMLButtonElement>('.qz-check');
        if (btn) btn.disabled = !cur.size;
      } else {
        s.answers[q.id] = id;
        if (!s.checked) s.checked = [];
        if (!s.checked.includes(q.id)) s.checked.push(q.id);
        persist(); draw();
      }
      break;
    }
    case 'qz-check': {
      if (!s.answers[q.id]) break;
      if (!s.checked) s.checked = [];
      if (!s.checked.includes(q.id)) s.checked.push(q.id);
      persist(); draw(); break;
    }
    case 'qz-prev': if (s.i > 0) { s.i--; persist(); draw(); } break;
    case 'qz-next': if (s.i < s.order.length - 1) { s.i++; persist(); draw(); } break;
    case 'qz-go': s.i = Number(el.dataset.i); persist(); draw(); break;
    case 'qz-finish': {
      if (!s.done) { s.done = true; s.submitted = true; persist(); draw(); }
      break;
    }
    case 'qz-review': { const r = document.getElementById('review'); if (r) r.hidden = !r.hidden; break; }
    case 'qz-again': startQuiz(S!.key, true); break;
    case 'qz-quit': {
      const answered = s.order.filter(id => s.answers[id]).length;
      if (!answered || confirm(`Keluar dari latihan? ${answered} jawaban yang sudah diisi tetap tersimpan.`)) { S = null; dispatchEvent(new HashChangeEvent('hashchange')); }
      break;
    }
  }
  return true;
}

/* kartu sesi aktif: halaman campuran memuat dua kartu (asesmen + mixed) — id tunggal tidak cukup */
const qRoot = (): HTMLElement | null => S ? document.querySelector(`[data-key="${S.key}"]`) : document.getElementById('quiz');
const scrollToCard = () => { const el = qRoot(); if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start', behavior: reducedM.matches ? 'auto' : 'smooth' })); };
