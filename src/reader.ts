/* =============================================================
   MATERI — tampilan baca Bahasa Mandarin
   - daftar isi tetap di kiri (desktop) / lembar bawah (ponsel)
   - tiap topik: judul, "Intinya", isi, peta konsep, kartu Sekilas
   - cek pemahaman bab di akhir materi
   ============================================================= */
import { chapters, chapterById, toneOf, shortTitleOf, bodyOf, termsOf, conceptOf, cekOf, plainIntro, babImg, COURSE } from './data';
import type { Chapter, LessonSection, Question } from './types';
import { $, $$, esc, icon, prefs, savePrefs, plain } from './lib';
import { attachScrollbar, reduced, scrollToEl } from './ui';

const QMAP = new Map<string, Question>(COURSE.questions.map(q => [q.id, q]));

/* ukuran teks baca */
type FS = 's' | 'm' | 'l';
const FS_LABEL: Record<FS, string> = { s: 'Kecil', m: 'Sedang', l: 'Besar' };
export function applyFs() { document.documentElement.dataset.fs = prefs.fs ?? 'm'; }
applyFs();

/* ---------------- pengubah HTML materi ---------------- */
function enhance(html: string): string {
  let h = html;
  // catatan pembelajaran: <p class="lesson-note"><b>Catatan:</b> isi</p>
  h = h.replace(/<p class="lesson-note"><b>([^<]+?):<\/b>\s*([\s\S]*?)<\/p>/g, (_, k, t) =>
    `<aside class="rd-note"><span class="ni">${icon('info')}</span><div><b>${k.replace(/:$/, '')}</b><p>${t}</p></div></aside>`);
  // contoh: <p class="lesson-example"><b>Contoh:</b> isi</p>
  h = h.replace(/<p class="lesson-example"><b>([^<]+?):<\/b>\s*([\s\S]*?)<\/p>/g, (_, k, t) =>
    `<aside class="rd-note as-example"><span class="ni">${icon('bulb')}</span><div><b>${k.replace(/:$/, '')}</b><p>${t}</p></div></aside>`);
  // kunci jawaban kuis mini: disembunyikan, tampil lewat tombol
  h = h.replace(/<p class="mq-key">([\s\S]*?)<\/p>/g,
    (_, t) => `<div class="mq-a" hidden>${t}</div><button type="button" class="mq-btn" data-act="mq">${icon('check')} Lihat jawaban</button>`);
  return h;
}

/* ---------------- cek pemahaman bab ---------------- */
function cekBlock(n: number) {
  const qs = cekOf(n);
  if (!qs.length) return '';
  return `<section class="rd-cek" aria-label="Cek pemahaman">
    <header><span class="ci">${icon('target')}</span><div><b>Cek pemahaman</b><small>${qs.length} soal singkat dari bab ini. Pilih satu jawaban, pembahasan langsung muncul.</small></div></header>
    ${qs.map((q, i) => `<div class="cek-q" data-q="${q.id}">
      <p class="cek-p"><span class="cek-n">${i + 1}</span><span>${q.prompt}</span></p>
      <div class="cek-opts">${q.options.map(o => `<button type="button" data-act="cek" data-q="${q.id}" data-o="${o.id}"><span class="k">${o.id.slice(-1)}</span><span class="t">${o.html}</span></button>`).join('')}</div>
      <div class="cek-fb" aria-live="polite"></div>
    </div>`).join('')}
  </section>`;
}

/* ---------------- potongan tampilan ---------------- */
function cover(ch: Chapter) {
  const tone = toneOf(ch.id);
  return `<section class="rd-part t-${tone}" id="part-${ch.id}">
    <span class="rd-part-l" aria-hidden="true">${ch.id}</span>
    <div class="rd-part-t">
      <span class="eyebrow"><span class="dot"></span>Bab ${String(ch.id).padStart(2, '0')} &middot; Bahasa Mandarin Kelas XI</span>
      <h2>${esc(ch.title)}</h2>
      <p>${esc(plainIntro(ch))}</p>
      ${termsOf(ch).length ? `<div class="rd-part-terms">${termsOf(ch).map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>` : ''}
    </div>
    <figure class="rd-part-fig"><img src="${babImg(ch.id)}" width="880" height="480" alt="Ilustrasi bab ${ch.id}: ${esc(ch.subtitle)}" fetchpriority="high" decoding="async"></figure>
    <ol class="rd-part-list">${ch.sections.map(s => `<li><a href="#/bab/${ch.id}/materi/${s.id}"><span>${esc(s.number)}</span>${esc(s.title)}</a></li>`).join('')}</ol>
  </section>`;
}

function section(ch: Chapter, s: LessonSection, i: number) {
  const tone = toneOf(ch.id);
  const secs = ch.sections;
  const prev = secs[i - 1]; const next = secs[i + 1];
  const pn = `<nav class="rd-pn" aria-label="Topik lain">
    ${prev ? `<a class="prev" href="#/bab/${ch.id}/materi/${prev.id}"><small>${icon('back')} Sebelumnya</small><b><span>${esc(prev.number)}</span>${esc(prev.title)}</b></a>` : `<a class="prev" href="#/bab/${ch.id}"><small>${icon('back')} Kembali</small><b>Peta bab ini</b></a>`}
    ${next ? `<a class="next" href="#/bab/${ch.id}/materi/${next.id}"><small>Berikutnya ${icon('arrow')}</small><b><span>${esc(next.number)}</span>${esc(next.title)}</b></a>`
      : `<a class="next end" href="#/bab/${ch.id}/latihan"><small>Selesai ${icon('arrow')}</small><b>Kerjakan latihan bab</b></a>`}
  </nav>`;
  const map = conceptOf(s);
  const body = enhance(bodyOf(s));
  const notes = s.details?.length ? s.details.map(d => `<section class="rd-det"><b class="rd-det-t">${esc(d.title)}</b><div class="rd-det-b">${enhance(d.html)}</div></section>`).join('') : '';
  const artPos = 12 + (i % 5) * 18;
  return `<article class="rd-sec t-${tone}" id="s-${s.id}" data-sec="${s.id}">
    <header class="rd-h">
      <div class="rd-kick"><img class="rd-kick-art" src="${babImg(ch.id)}" alt="" width="880" height="480" loading="lazy" decoding="async" style="object-position:50% ${artPos}%"><span class="rd-no">${esc(s.number)}</span><span>Bab ${String(ch.id).padStart(2, '0')}</span><span class="sep"></span><span>${i + 1} dari ${secs.length}</span></div>
      <h2>${esc(s.title)}</h2>
    </header>
    ${map ? conceptMapHTML2(map) : ''}
    <div class="rd-body prose">${body}${notes}</div>
    ${pn}
  </article>`;
}

/* kartu peta konsep di dalam isi */
const FLOW_ICONS = ['bulb', 'search', 'columns', 'check', 'layers', 'flag'];
function conceptMapHTML2(map: { caption: string; items: [string, string][]; mode?: string }) {
  const flow = map.mode === 'flow';
  return `<figure class="cmp-map" aria-label="${esc(map.caption)}">
    <figcaption><span class="cmp-tag">${icon(flow ? 'route' : 'layers')} ${flow ? 'Alur' : 'Peta konsep'}</span><span class="cmp-cap">${esc(map.caption)}</span></figcaption>
    <div class="cmp-steps${flow ? ' flow' : ''}">${map.items.map((it, i) => `
      <div class="cmp-step"><span class="cmp-n">${i + 1}</span><div class="cmp-copy"><b>${esc(it[0])}</b><span>${esc(it[1])}</span></div></div>`).join('')}
    </div>
  </figure>`;
}

function toc(n: number) {
  const cur = chapterById(n)!;
  return `<aside class="rd-toc" id="rd-toc" aria-label="Daftar topik">
    <div class="rd-toc-in">
      <div class="rd-toc-head"><span><b>Daftar isi</b><small>Bab ${String(n).padStart(2, '0')} &middot; ${cur.sections.length} topik</small></span><button type="button" class="rd-x" data-act="toc-close" aria-label="Tutup daftar isi">${icon('x')}</button></div>
      <div class="rd-toc-scroll"><nav class="rd-toc-nav"><span class="ind" aria-hidden="true"></span>
        ${chapters.map(c => `<div class="grp t-${toneOf(c.id)}${c.id === n ? ' cur' : ''}"><a class="gl" href="#/bab/${c.id}/materi"><i></i>Bab ${String(c.id).padStart(2, '0')} &middot; ${esc(shortTitleOf(c.id))}</a>
          ${c.sections.map(s => `<a href="#/bab/${c.id}/materi/${s.id}" data-sec="${s.id}" data-ch="${c.id}"><span class="no">${esc(s.number)}</span><span class="t">${esc(s.title)}</span></a>`).join('')}
        </div>`).join('')}
      </nav></div>
      <div class="rd-toc-foot"><span>Ukuran teks</span><div class="fs-seg" role="group" aria-label="Ukuran teks">${(['s', 'm', 'l'] as FS[]).map(v => `<button type="button" data-act="fs" data-v="${v}" aria-pressed="${(prefs.fs ?? 'm') === v}" aria-label="${FS_LABEL[v]}" class="fs-${v}">A</button>`).join('')}</div></div>
    </div>
  </aside>
  <div class="rd-scrim" data-act="toc-close"></div>`;
}

export function materiView(n: number) {
  const ch = chapterById(n)!; const secs = ch.sections;
  const first = secs[0];
  const nextBab = chapterById(n < chapters.length ? n + 1 : 1)!;
  return `<div class="rd-wrap">
    <button type="button" class="rd-bar t-${toneOf(n)}" data-act="toc-open" aria-controls="rd-toc" aria-label="Buka daftar isi">
      <span class="ic">${icon('list')}</span><span class="no" id="rd-bar-no">${esc(first.number)}</span><span class="t" id="rd-bar-t">${esc(first.title)}</span><span class="cnt" id="rd-bar-c">1/${secs.length}</span>${icon('down', 'ico chev')}
    </button>
    <div class="rd">
      ${toc(n)}
      <div class="rd-main">
        ${cover(ch)}
        ${secs.map((s, i) => section(ch, s, i)).join('')}
        ${cekBlock(n)}
        <div class="rk-end"><div><span class="eyebrow light">Akhir bab ${String(n).padStart(2, '0')}</span><b>Lanjut ke latihan${n < chapters.length ? ' atau bab berikutnya' : ''}</b><p>${n < chapters.length ? `Bab ${String(nextBab.id).padStart(2, '0')} membahas ${esc(shortTitleOf(nextBab.id)).toLowerCase()}.` : 'Ulangi bab lain lewat daftar isi, atau kerjakan latihan campuran.'}</p></div>
        <div class="btns"><a class="btn btn-primary" href="#/bab/${n}/latihan">${icon('target')} Latihan bab</a>${n < chapters.length ? `<a class="btn btn-line" href="#/bab/${nextBab.id}/materi">${icon('book')} Bab berikutnya</a>` : `<a class="btn btn-line" href="#/latihan">${icon('shuffle')} Latihan campuran</a>`}</div></div>
      </div>
    </div>
  </div>`;
}

/* ---------------- perilaku ---------------- */
let spy: IntersectionObserver | null = null;
let active = '';

function moveInd(a: HTMLElement | null, instant = false) {
  const ind = $<HTMLElement>('.rd-toc-nav .ind'); if (!ind || !a) return;
  if (instant) ind.style.transition = 'none';
  ind.style.transform = `translate3d(0, ${a.offsetTop}px, 0)`;
  ind.style.height = `${a.offsetHeight}px`;
  ind.style.opacity = '1';
  if (instant) { void ind.offsetWidth; ind.style.transition = ''; }
}

function setActive(id: string, instant = false) {
  if (id === active && !instant) return; active = id;
  const s = $$<HTMLElement>('.rd-sec').find(x => x.dataset.sec === id); if (!s) return;
  let link: HTMLElement | null = null;
  $$<HTMLAnchorElement>('.rd-toc-nav a[data-sec]').forEach(a => { const on = a.dataset.sec === id; a.classList.toggle('active', on); if (on) { a.setAttribute('aria-current', 'location'); link = a; } else a.removeAttribute('aria-current'); });
  moveInd(link, instant);
  const bar = $<HTMLElement>('.rd-bar');
  if (bar) {
    const secs = chapterById(Number($<HTMLElement>('.view[data-ch]')?.dataset.ch ?? 1))!.sections;
    const sec = secs.find(x => x.id === id)!;
    $('#rd-bar-no')!.textContent = sec.number; $('#rd-bar-t')!.textContent = sec.title; $('#rd-bar-c')!.textContent = `${secs.indexOf(sec) + 1}/${secs.length}`;
  }
  const sc = $<HTMLElement>('.rd-toc-scroll');
  if (sc && link && innerWidth > 980) {
    const l = link as HTMLElement; const top = l.offsetTop; const h = sc.clientHeight;
    if (top < sc.scrollTop + 40 || top > sc.scrollTop + h - 80) sc.scrollTo({ top: Math.max(0, top - h / 3), behavior: reduced() ? 'auto' : 'smooth' });
  }
}

function openToc() {
  document.documentElement.classList.add('toc-open');
  const a = $<HTMLElement>('.rd-toc-nav a.active');
  requestAnimationFrame(() => { moveInd(a, true); a?.scrollIntoView({ block: 'center' }); });
}
function closeToc() { document.documentElement.classList.remove('toc-open'); }

export function mountReader(): () => void {
  const root = $('.rd'); if (!root) return () => {};
  const sc = $<HTMLElement>('.rd-toc-scroll'); if (sc) attachScrollbar(sc, 'y');
  /* garis progres baca */
  const prog = document.createElement('div'); prog.className = 'rprog'; prog.setAttribute('aria-hidden', 'true');
  document.body.append(prog);
  let raf = 0;
  const upd = () => { raf = 0; const max = document.documentElement.scrollHeight - innerHeight; prog.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`; };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(upd); };
  addEventListener('scroll', onScroll, { passive: true }); upd();
  spy?.disconnect();
  spy = new IntersectionObserver(es => {
    const vis = es.filter(e => e.isIntersecting);
    if (vis.length) setActive((vis[0].target as HTMLElement).dataset.sec!);
  }, { rootMargin: '-28% 0px -66% 0px' });
  $$('.rd-sec').forEach(s => spy!.observe(s));
  active = '';
  const firstSec = $<HTMLElement>('.rd-sec');
  setActive(firstSec?.dataset.sec ?? '', true);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { closeToc(); return; }
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    if (/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName ?? '') || document.documentElement.classList.contains('toc-open')) return;
    const secs = $$('.rd-sec');
    const cur = secs.findIndex(x => x.dataset.sec === active);
    const t = secs[cur + (e.key === 'ArrowRight' ? 1 : -1)];
    if (!t) return;
    scrollToEl(t);
    setActive(t.dataset.sec!);
  };
  const onResize = () => { if (innerWidth > 980) closeToc(); moveInd($('.rd-toc-nav a.active'), true); };
  addEventListener('keydown', onKey); addEventListener('resize', onResize);
  document.fonts?.ready.then(() => moveInd($('.rd-toc-nav a.active'), true));
  return () => { spy?.disconnect(); spy = null; closeToc(); removeEventListener('keydown', onKey); removeEventListener('resize', onResize); removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); prog.remove(); };
}

function answer(el: HTMLElement) {
  const q = QMAP.get(el.dataset.q!); if (!q) return;
  const box = el.closest<HTMLElement>('.cek-q')!;
  if (box.classList.contains('done')) return;
  const pick = el.dataset.o!; const ok = pick === q.correct;
  box.classList.add('done', ok ? 'ok' : 'no');
  $$<HTMLButtonElement>('button[data-act="cek"]', box).forEach(b => {
    b.disabled = true;
    if (b.dataset.o === q.correct) b.classList.add('right');
    else if (b.dataset.o === pick) b.classList.add('wrong');
  });
  const ans = q.options.find(o => o.id === q.correct)!;
  box.querySelector('.cek-fb')!.innerHTML = `<div class="fbx ${ok ? 'ok' : 'no'}"><span class="fi">${icon(ok ? 'check' : 'x')}</span><div><b>${ok ? 'Tepat' : `Belum tepat. Jawabannya ${ans.id.slice(-1)}. ${esc(ans.text)}`}</b><p>${esc(plain(q.explanation ?? ''))}</p><button type="button" class="cek-re" data-act="cek-re">${icon('repeat')} Ulangi soal</button></div></div>`;
}
function resetQ(el: HTMLElement) {
  const box = el.closest<HTMLElement>('.cek-q')!;
  box.classList.remove('done', 'ok', 'no');
  $$<HTMLButtonElement>('button[data-act="cek"]', box).forEach(b => { b.disabled = false; b.classList.remove('right', 'wrong'); });
  box.querySelector('.cek-fb')!.innerHTML = '';
}

/** menangani klik data-act milik halaman Materi; true bila ditangani */
export function readerClick(act: string, el: HTMLElement): boolean {
  switch (act) {
    case 'toc-open': openToc(); return true;
    case 'toc-close': closeToc(); return true;
    case 'cek': answer(el); return true;
    case 'cek-re': resetQ(el); return true;
    case 'mq': { const box = el.closest<HTMLElement>('.mini-quiz')!; box.classList.add('revealed'); const ans = box.querySelector<HTMLElement>('.mq-a'); if (ans) ans.hidden = false; el.hidden = true; return true; }
    case 'fs': {
      const anchor = $$<HTMLElement>('.rd-sec').find(s => s.getBoundingClientRect().bottom > 120);
      const before = anchor?.getBoundingClientRect().top ?? 0;
      prefs.fs = el.dataset.v as FS; savePrefs(); applyFs();
      $$('[data-act="fs"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === prefs.fs)));
      if (anchor) scrollBy(0, anchor.getBoundingClientRect().top - before);
      moveInd($('.rd-toc-nav a.active'), true);
      return true;
    }
  }
  return false;
}

/* tutup lembar daftar isi saat tautan dipilih (ponsel) */
document.addEventListener('click', e => {
  const a = (e.target as HTMLElement).closest('.rd-toc a');
  if (a && document.documentElement.classList.contains('toc-open')) closeToc();
});
