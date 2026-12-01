import { chapters, chapterById, toneOf, shortTitleOf, plainIntro, termsOf, strip, gistOf, pad, secHref, babHref, COURSE_STATS, QGROUPS, babImg, BAB_ICONS } from './data';
import { materiView, mountReader, readerClick, applyFs } from './reader';
import { quizView, quizClick, resetQuiz, savedGrade } from './quiz';
import {
  $, $$, esc, icon, hydrateIcons, prefs, savePrefs, norm, plain,
} from './lib';
import {
  initHScroll, attachScrollbar, initPageScrollbar, gcBars, updateBars, VList,
  lazyImg, initLazy, moveIndicator, scrollToEl, smoothScrollTo, reduced,
} from './ui';

const app = $('#app')!;

/* lifecycle per halaman */
let mounts: (() => void)[] = [];
let disposers: (() => void)[] = [];
const onMount = (f: () => void) => mounts.push(f);
const onDispose = (f: () => void) => disposers.push(f);

/* =============================================================
   NAV
   ============================================================= */
const NAV = [
  { href: '#/', label: 'Beranda', i: 'home', match: /^#\/?$/, ctx: null },
  { href: '#/bab/1/materi', label: 'Materi', i: 'book', match: /^#\/bab\/\d+\/materi/, ctx: '/materi' },
  { href: '#/bab/1', label: 'Peta bab', i: 'layers', match: /^#\/bab\/\d+$/, ctx: '' },
  { href: '#/bab/1/latihan', label: 'Latihan', i: 'target', match: /^#\/bab\/\d+\/latihan/, ctx: '/latihan' },
  { href: '#/latihan', label: 'Campuran', i: 'shuffle', match: /^#\/latihan/, ctx: null },
];
let navBuilt = false;
let ctxBab = 1;
function drawNav() {
  const h = location.hash || '#/';
  const nav = NAV.map(n => ({ ...n, href: n.ctx === null ? n.href : `#/bab/${ctxBab}${n.ctx}` }));
  const joined = nav.map(n => n.href).join('|');
  if (!navBuilt || joined !== $('#nav-links')?.dataset.nav) {
    $('#nav-links')!.innerHTML = nav.map(n => `<a href="${n.href}">${n.label}</a>`).join('');
    $('#tabbar')!.innerHTML = nav.map(n => `<a href="${n.href}">${icon(n.i)}<span>${n.label}</span></a>`).join('');
    $('#nav-links')!.dataset.nav = joined;
    navBuilt = true;
    moveIndicator($('#nav-links'), 'a[aria-current]', true);
    moveIndicator($('#tabbar'), 'a[aria-current]', true);
  }
  $$<HTMLAnchorElement>('#nav-links a, #tabbar a').forEach(a => {
    const n = nav.find(x => x.href === a.getAttribute('href'))!;
    if (n.match.test(h)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  moveIndicator($('#nav-links'), 'a[aria-current]');
  moveIndicator($('#tabbar'), 'a[aria-current]');
}
function drawTheme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  $('#theme')!.innerHTML = icon(dark ? 'sun' : 'moon');
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#161008' : '#faf6f1');
}

/* =============================================================
   HOME
   ============================================================= */
function babCard(n: number) {
  const ch = chapterById(n)!;
  const grade = savedGrade(String(n));
  return `<a class="bab-card t-${toneOf(n)} reveal" href="${babHref(n)}">
    <span class="bc-art" aria-hidden="true"><img src="${babImg(n)}" alt="" width="880" height="480" loading="lazy" decoding="async"></span>
    <span class="bc-no">Bab ${pad(n)}</span>
    <b>${esc(shortTitleOf(n))}</b>
    <p>${esc(ch.subtitle)}</p>
    <span class="bc-meta">${ch.sections.length} topik<i></i>${ch.questions.length} soal${grade !== null ? `<i></i>nilai ${grade}` : ''}</span>
    <span class="bc-go">${icon('arrow')}</span>
  </a>`;
}

function home() {
  return `<div class="view home">
  <section class="hero">
    <div class="wrap hero-grid">
      <div class="hero-txt">
        <span class="eyebrow reveal"><span class="dot"></span>Kelas XI &middot; Semester ganjil</span>
        <h1 class="reveal">Materi <em>Mandarin</em> Kelas XI</h1>
        <p class="hero-lead reveal">Enam bab semester ganjil, dari salam &amp; sapaan sampai asal negara, lengkap dengan daftar kosakata, pola kalimat, dialog, dan ${COURSE_STATS.soal} soal berpembahasan.</p>
        <div class="hero-cta reveal">
          <a class="btn btn-primary btn-lg" href="#/bab/1">${icon('play')} Mulai belajar</a>
          <a class="btn btn-ghost btn-lg" href="#/latihan">${icon('shuffle')} Latihan campuran</a>
        </div>
        <ol class="steps reveal" aria-label="Urutan belajar">
          <li><span class="n">1</span><span><b>Peta bab</b><small>Ringkasan tiap topik</small></span></li>
          <li><span class="n">2</span><span><b>Materi</b><small>${COURSE_STATS.topik} topik</small></span></li>
          <li><span class="n">3</span><span><b>Latihan</b><small>${COURSE_STATS.soal} soal</small></span></li>
        </ol>
      </div>
      <div class="hero-art reveal">
        <div class="frame">${lazyImg('./assets/hero.webp', 'Meja belajar dengan buku, catatan, dan kartu kosakata dalam nuansa oranye hangat', '', true)}</div>
        <div class="stamp"><span>${icon('book')}</span><div><b>${COURSE_STATS.topik} topik</b><small>${COURSE_STATS.bab} bab lengkap</small></div></div>
        <div class="stamp2"><span>${icon('target')}</span><div><b>${COURSE_STATS.soal} soal</b><small>dengan pembahasan</small></div></div>
      </div>
    </div>
    <div class="wrap"><dl class="facts reveal">
      <div><dt>${COURSE_STATS.bab}</dt><dd>Bab materi</dd></div>
      <div><dt>${COURSE_STATS.topik}</dt><dd>Topik pembelajaran</dd></div>
      <div><dt>${COURSE_STATS.soal}</dt><dd>Bank soal latihan</dd></div>
    </dl></div>
  </section>

  <section class="wrap sec">
    <div class="sec-head reveal"><div><span class="eyebrow"><span class="dot"></span>Daftar materi</span><h2>Pilih bab</h2></div><span class="sec-note">Bab 1 sampai ${COURSE_STATS.bab}</span></div>
    <div class="bab-grid">${chapters.map(c => babCard(c.id)).join('')}</div>
  </section>

  <section class="wrap sec">
    <div class="sec-head reveal"><div><span class="eyebrow"><span class="dot"></span>Ada juga di sini</span><h2>Alat belajar</h2></div></div>
    <div class="tools">
      <a class="tool big t-blue reveal" href="#/bab/1/materi"><div><span class="ti">${icon('book')}</span><h3>Baca materi</h3><p>Daftar kosakata, pola kalimat, dialog asli modul, dan kotak jebakan soal di tiap topik.</p></div><span class="arrow">${icon('arrow')}</span></a>
      <a class="tool t-amber reveal" href="#/latihan"><div><span class="ti">${icon('shuffle')}</span><h3>Latihan campuran</h3><p>${QGROUPS.length} soal acak dari semua bab, langsung dikoreksi.</p></div><span class="arrow">${icon('arrow')}</span></a>
      <a class="tool t-teal reveal" href="#/bab/1/latihan"><div><span class="ti">${icon('target')}</span><h3>Latihan per bab</h3><p>7 soal tiap bab dengan pembahasan lengkap.</p></div><span class="arrow">${icon('arrow')}</span></a>
      <a class="tool t-ink reveal" href="https://materi-pelajaran-kelas-xi-semester.vercel.app/" target="_blank" rel="noopener noreferrer"><div><span class="ti">${icon('external')}</span><h3>Semua mapel</h3><p>Website materi kelas XI semester 1 untuk pelajaran lainnya.</p></div><span class="arrow">${icon('arrow')}</span></a>
    </div>
  </section></div>`;
}

/* =============================================================
   BAB
   ============================================================= */
type Tab = 'ringkas' | 'materi' | 'latihan';

function petaView(n: number) {
  const ch = chapterById(n)!;
  const tone = toneOf(n);
  const terms = termsOf(ch);
  return `<div class="rk t-${tone}">
    <section class="inti-wrap reveal"><div class="inti-head"><span class="pill">${icon('zap')} Inti bab</span><span>Yang paling penting dari bab ${pad(n)}</span></div>
      <div class="inti">${ch.sections.map((s, i) => {
        return `<article class="inti-card"><div class="inti-top"><span class="i">${icon(['cards', 'route', 'mic'][i % 3])}</span><span class="k">${esc(s.number)}</span></div>
          <h4>${esc(s.title)}</h4>
          <p class="rk-gist">${esc(gistOf(s))}</p>
          <a class="ic-go" href="${secHref(n, s.id)}">Baca topiknya ${icon('arrow')}</a>
        </article>`;
      }).join('')}</div>
    </section>
    ${terms.length ? `<section class="blk reveal"><header class="blk-h"><span class="hi">${icon('key')}</span><div><h3>Istilah kunci bab ${pad(n)}</h3><p>Makna singkat, sering keluar di soal.</p></div></header>
      <div class="term-grid">${terms.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div></section>` : ''}
    <div class="rk-end reveal"><div><span class="eyebrow light">Lanjut</span><b>Baca materi atau langsung latihan</b><p>Materi lengkap berisi penjelasan, contoh, dan catatan penting.</p></div>
    <div class="btns"><a class="btn btn-line" href="#/bab/${n}/materi">${icon('book')} Materi lengkap</a><a class="btn btn-primary" href="#/bab/${n}/latihan">${icon('target')} Latihan soal</a></div></div>
  </div>`;
}

function chapterTabs(n: number, tab: Tab) {
  const ch = chapterById(n)!;
  const t = (k: Tab, num: number, label: string, small: string) =>
    `<a href="${babHref(n, k)}" data-tab="${k}" aria-current="${tab === k}"><span class="st">${num}</span><span>${label}</span><small>${small}</small></a>`;
  return `<nav class="tabs" id="ch-tabs" aria-label="Bagian bab">
    ${t('ringkas', 1, 'Peta bab', 'alur & istilah')}
    ${t('materi', 2, 'Materi', `${ch.sections.length} topik`)}
    ${t('latihan', 3, 'Latihan', `${ch.questions.length} soal`)}
  </nav>`;
}

function chapter(n: number, tab: Tab) {
  const ch = chapterById(n); if (!ch) return notFound();
  const tone = toneOf(n);
  let body: string;
  if (tab === 'materi') body = materiView(n);
  else if (tab === 'latihan') body = quizView(String(n), `Latihan Bab ${pad(n)}`, tone, `${ch.questions.length} soal dari ${ch.sections.length} topik bab ini. Jawaban langsung dikoreksi dan diberi pembahasan.`);
  else body = petaView(n);
  onMount(() => { moveIndicator($('#ch-tabs'), 'a[aria-current="true"]', true); });
  return `<div class="view t-${tone}" data-ch="${n}">
  <div class="wrap">
    <section class="ch-hero">
      <div class="txt">
        <nav class="crumbs" aria-label="Lokasi"><a href="#/">Beranda</a>${icon('arrow')}<span>Bab ${pad(n)}</span></nav>
        <div class="bignum"><span class="tagno">Bab ${pad(n)}</span><span>${esc(ch.subtitle)}</span></div>
        <h1>${esc(ch.title)}</h1>
        <p class="tagline">${esc(plainIntro(ch))}</p>
        <div class="ch-terms">${termsOf(ch).slice(0, 6).map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>
      </div>
      <div class="art ch-art"><img src="${babImg(n)}" width="880" height="480" alt="Ilustrasi bab ${n}: ${esc(ch.subtitle)}" fetchpriority="high" decoding="async"></div>
    </section>
    ${chapterTabs(n, tab)}
    <div id="ch-body">${body}</div>
    <nav class="next-ch" aria-label="Halaman lain">
      ${n > 1 ? `<a href="#/bab/${n - 1}"><small>${icon('back')} Bab sebelumnya</small><b>${esc(shortTitleOf(n - 1))}</b></a>` : `<a href="#/"><small>${icon('back')} Kembali</small><b>Halaman utama</b></a>`}
      ${n < chapters.length ? `<a href="#/bab/${n + 1}"><small>Bab berikutnya ${icon('arrow')}</small><b>${esc(shortTitleOf(n + 1))}</b></a>` : `<a href="#/latihan"><small>Selesai semua bab ${icon('arrow')}</small><b>Latihan campuran</b></a>`}
    </nav>
  </div></div>`;
}

function mixedPage() {
  return `<div class="view t-amber"><div class="wrap">
    <section class="ch-hero slim">
      <div class="txt">
        <nav class="crumbs" aria-label="Lokasi"><a href="#/">Beranda</a>${icon('arrow')}<span>Latihan campuran</span></nav>
        <div class="bignum"><span class="tagno">Latihan</span><span>Semua bab</span></div>
        <h1>Latihan campuran</h1>
        <p class="tagline">${QGROUPS.length} soal acak, satu dari setiap bab. Cara cepat menguji seluruh materi semester ini.</p>
      </div>
      <div class="art ch-art"><img src="${babImg(QGROUPS.length)}" width="880" height="480" alt="Ilustrasi latihan campuran" fetchpriority="high" decoding="async"></div>
    </section>
    <div class="as-sep" role="separator"><span>Asesmen Sumatif &middot; sesuai kisi-kisi UAS</span></div>
    ${quizView('asesmen', 'Asesmen Sumatif &middot; 40 soal', 'green', 'Paket asesmen resmi sesuai kisi-kisi UAS: pengetahuan umum Tiongkok, pelafalan pinyin, sapaan, kabar, angka, nama, pekerjaan, asal negara, dan keluarga — 19 PG, 13 PGK, 8 Benar/Salah. Urutan soal tetap seperti kisi-kisi.')}
    <div class="as-sep" role="separator"><span>Atau &middot; latihan acak cepat</span></div>
    ${quizView('mixed', `${QGROUPS.length} soal · ${QGROUPS.length} bab`, 'amber', 'Satu soal dari setiap bab dengan urutan acak. Cocok untuk mengulang seluruh materi sebelum ulangan.')}
  </div></div>`;
}

function notFound() {
  return `<div class="view"><div class="wrap" style="padding:90px 0;text-align:center"><h1 style="font:500 42px/1.2 var(--serif)">Halaman tidak ditemukan</h1><p style="margin:14px 0 26px;color:var(--ink-2)">Coba buka halaman utama.</p><a class="btn btn-primary" href="#/">${icon('home')} Beranda</a></div></div>`;
}

/* =============================================================
   ROUTER
   ============================================================= */
let io: IntersectionObserver | null = null;
let lastPath = '';
let lastCh = 0;

function parse() {
  const h = location.hash || '#/';
  return h.replace(/^#\/?/, '').split('/').filter(Boolean);
}

function pageHTML(parts: string[]) {
  if (!parts.length) return home();
  if (parts[0] === 'bab') {
    const n = Number(parts[1]);
    const tab = (parts[2] as Tab) || 'ringkas';
    if (!chapterById(n) || !['ringkas', 'materi', 'latihan'].includes(tab)) return notFound();
    return chapter(n, tab);
  }
  if (parts[0] === 'latihan') return mixedPage();
  return notFound();
}

function afterRender(root: ParentNode, animateReveal: boolean) {
  initHScroll(root); initLazy(root);
  if ($('.rd')) onDispose(mountReader());
  observe(animateReveal);
  const run = mounts; mounts = []; run.forEach(f => f());
}

function render() {
  const parts = parse();
  if (parts[0] === 'bab' && parts[1]) ctxBab = Number(parts[1]) || 1;
  const path = parts.slice(0, 3).join('/');
  const changed = path !== lastPath;
  const ch = parts[0] === 'bab' && parts[1] ? Number(parts[1]) : 0;
  const tab = ((parts[2] as Tab) || 'ringkas');
  const target = parts[0] === 'bab' && parts[3] ? 's-' + parts[3] : '';

  // pindah tab di bab yang sama: ganti isi saja
  if (changed && ch && ch === lastCh && $('#ch-body') && ['ringkas', 'materi', 'latihan'].includes(tab)) {
    resetQuiz(); lastPath = path;
    disposers.forEach(f => f()); disposers = [];
    $$<HTMLAnchorElement>('#ch-tabs a').forEach(a => a.setAttribute('aria-current', String(a.dataset.tab === tab)));
    moveIndicator($('#ch-tabs'), 'a[aria-current="true"]');
    const body = $('#ch-body')!;
    body.innerHTML = chapterBody(ch, tab);
    body.classList.remove('swap'); void body.offsetWidth; body.classList.add('swap');
    gcBars(); afterRender(body, false); drawNav();
    const tabs = $('#ch-tabs')!;
    if (target) requestAnimationFrame(() => { const el = document.getElementById(target); if (el) scrollToEl(el); });
    else if (tabs.getBoundingClientRect().top < 0 || scrollY > tabs.offsetTop) smoothScrollTo(tabs.offsetTop - 80, 600);
    return;
  }
  if (!changed && target) { const el = document.getElementById(target); if (el) { scrollToEl(el); return; } }

  const swap = () => {
    if (changed) resetQuiz();
    lastPath = path; lastCh = ch;
    disposers.forEach(f => f()); disposers = []; mounts = [];
    app.innerHTML = pageHTML(parts);
    gcBars();
    drawNav();
    if (target) requestAnimationFrame(() => { const el = document.getElementById(target); if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 90 - (parseFloat(getComputedStyle(el).getPropertyValue('--scroll-extra')) || 0), behavior: 'auto' }); });
    else if (changed) scrollTo({ top: 0, behavior: 'auto' });
    afterRender(app, changed);
    updateBars();
  };
  const vt = (document as any).startViewTransition;
  if (changed && vt && !reduced() && lastPath !== '') { const t = vt.call(document, swap); t.ready?.catch(() => {}); t.finished?.catch(() => {}); }
  else swap();

  const title = parts[0] === 'bab' ? ({ ringkas: 'Peta bab', materi: 'Materi', latihan: 'Latihan' } as Record<string, string>)[parts[2]] ?? 'Peta bab' : parts[0] === 'latihan' ? 'Latihan campuran' : '';
  document.title = (title ? title + ' · ' : '') + (ch ? `Bab ${pad(ch)} ${shortTitleOf(ch)} · ` : '') + 'Bahasa Mandarin Kelas XI';
}
function chapterBody(ch: number, tab: Tab) {
  if (tab === 'materi') return materiView(ch);
  if (tab === 'latihan') return quizView(String(ch), `Latihan Bab ${pad(ch)}`, toneOf(ch), `${chapterById(ch)!.questions.length} soal dari ${chapterById(ch)!.sections.length} topik bab ini. Jawaban langsung dikoreksi dan diberi pembahasan.`);
  return petaView(ch);
}

function observe(animate: boolean) {
  io?.disconnect();
  const els = $$('.reveal:not(.in)');
  if (!animate || reduced()) { els.forEach(e => e.classList.add('in')); }
  else {
    io = new IntersectionObserver(es => {
      let k = 0;
      es.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
        .forEach(e => { (e.target as HTMLElement).style.setProperty('--d', String(Math.min(k++, 6))); e.target.classList.add('in'); io!.unobserve(e.target); });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    els.forEach(el => io!.observe(el));
  }
}

/* =============================================================
   CARI (palette)
   ============================================================= */
interface Hit { q: string; title: string; sub: string; group: string; href: string; icon: string; tone: string }
interface PRow { g?: string; h?: Hit; k?: number }
let INDEX: Hit[] = [];
function buildIndex() {
  INDEX = [];
  for (const c of chapters) {
    INDEX.push({ q: norm(`bab ${c.id} ${c.title} ${c.subtitle} ${SHORT[c.id] ?? ''}`), title: `Bab ${pad(c.id)} · ${shortTitleOf(c.id)}`, sub: plain(c.title), group: 'Bab', href: babHref(c.id), icon: BAB_ICONS[c.id] ?? 'book', tone: toneOf(c.id) });
    for (const s of c.sections) {
      INDEX.push({ q: norm(`${s.number} ${s.title} ${s.search} ${plain(s.lead)}`), title: s.title, sub: `Bab ${pad(c.id)} · Topik ${s.number}`, group: 'Topik', href: secHref(c.id, s.id), icon: 'book', tone: toneOf(c.id) });
    }
  }
  INDEX.push({ q: 'asesmen sumatif uas kisi kisi 40 soal penilaian', title: 'Asesmen Sumatif', sub: '40 soal sesuai kisi-kisi UAS', group: 'Halaman', href: '#/latihan', icon: 'award', tone: 'green' });
  INDEX.push({ q: 'latihan campuran acak semua bab', title: 'Latihan campuran', sub: '10 soal acak dari semua bab', group: 'Halaman', href: '#/latihan', icon: 'shuffle', tone: 'amber' });
  INDEX.push({ q: 'peta bab ringkas inti istilah', title: 'Peta bab', sub: 'Alur dan istilah kunci tiap bab', group: 'Halaman', href: '#/bab/1', icon: 'layers', tone: 'green' });
}
const SHORT: Record<number, string> = { 1: 'salam sapa nihao zao shang waktu terima kasih maaf pamitan', 2: 'kabar ma ne ye kata ganti orang saya dia mereka', 3: 'angka hitung yi er san shi belasan puluhan nomor', 4: 'nama keluarga jiao gege didi jiejie meimei ayah ibu satuan', 5: 'profesi identitas shi bukan guru siswa dokter polisi', 6: 'negara kewarganegaraan ren guo na mana tiongkok jepang' };
const hl = (text: string, terms: string[]) => {
  let s = esc(text);
  terms.forEach(t => { if (t.length > 1) s = s.replace(new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'), '<mark>$1</mark>'); });
  return s;
};
function openSearch() {
  if (!INDEX.length) buildIndex();
  if ($('.pal-back')) return;
  const back = document.createElement('div'); back.className = 'pal-back';
  back.innerHTML = `<div class="pal" role="dialog" aria-modal="true" aria-label="Cari materi"><div class="pal-in">${icon('search')}<input id="pal-q" placeholder="Cari topik, istilah, atau bab" autocomplete="off"><kbd>Esc</kbd></div><div class="pal-res cs-host"><div class="pal-view" id="pal-res"></div></div><div class="pal-foot"><span id="pal-count"></span><span><kbd>Enter</kbd> buka</span></div></div>`;
  document.body.append(back);
  requestAnimationFrame(() => back.classList.add('in'));
  const input = $<HTMLInputElement>('#pal-q')!; const res = $('#pal-res')!;
  let rows: PRow[] = []; let hitIdx: number[] = []; let sel = 0; let terms: string[] = [];
  const renderRow = (r: PRow, i: number) => 'g' in r
    ? `<div class="pal-group">${r.g}</div>`
    : `<a href="${r.h!.href}" class="t-${r.h!.tone}${hitIdx[sel] === i ? ' sel' : ''}"><span class="pi">${icon(r.h!.icon)}</span><span><b>${hl(r.h!.title, terms)}</b><small>${hl(r.h!.sub, terms)}</small></span></a>`;
  const list = new VList<PRow>({ host: res, scroller: res, items: [], render: renderRow, estimate: r => ('g' in r ? 30 : 58), overscan: 240 });
  attachScrollbar(res, 'y');
  const mark = () => { res.querySelectorAll('a.sel').forEach(a => a.classList.remove('sel')); list.el(hitIdx[sel])?.classList.add('sel'); };
  const run = () => {
    const raw = input.value.trim(); terms = norm(raw).split(/\s+/).filter(Boolean);
    let hits: Hit[];
    if (!terms.length) hits = INDEX.filter(x => x.group === 'Bab' || x.group === 'Halaman');
    else hits = INDEX.map(x => { let sc = 0; for (const t of terms) { if (!x.q.includes(t)) return null; sc += norm(x.title).includes(t) ? 3 : 1; } return { x, sc }; }).filter(Boolean).sort((a, b) => b!.sc - a!.sc).map(o => o!.x);
    const groups = new Map<string, Hit[]>(); hits.forEach(x => { if (!groups.has(x.group)) groups.set(x.group, []); groups.get(x.group)!.push(x); });
    rows = []; hitIdx = []; let k = 0;
    groups.forEach((arr, g) => { rows.push({ g }); arr.forEach(h => { hitIdx.push(rows.length); rows.push({ h, k: k++ }); }); });
    sel = 0; res.scrollTop = 0;
    $('#pal-count')!.textContent = terms.length ? `${hits.length} hasil` : 'Ketik untuk mencari';
    if (!hits.length) { list.setItems([]); res.innerHTML = `<div class="pal-empty">Tidak ada hasil untuk &ldquo;${esc(raw)}&rdquo;. Coba <b>nǐ hǎo</b>, <b>angka</b>, atau <b>keluarga</b>.</div>`; return; }
    if (!res.contains(list.spacer)) { res.innerHTML = ''; res.append(list.spacer); }
    list.setItems(rows); updateBars();
  };
  const close = () => { list.destroy(); back.classList.remove('in'); back.classList.add('out'); setTimeout(() => back.remove(), reduced() ? 0 : 220); gcBars(); };
  input.addEventListener('input', run);
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!hitIdx.length) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + hitIdx.length) % hitIdx.length; list.reveal(hitIdx[sel]); mark(); }
    if (e.key === 'Enter') { e.preventDefault(); const r = rows[hitIdx[sel]]; if (r && 'h' in r) { location.hash = r.h!.href; close(); } }
    if (e.key === 'Escape') close();
  });
  back.addEventListener('click', e => { if (e.target === back || (e.target as HTMLElement).closest('a')) close(); });
  run(); input.focus();
}

/* =============================================================
   EVENTS
   ============================================================= */
document.addEventListener('click', e => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
  if (!el) return;
  const act = el.dataset.act!;
  if (quizClick(act, el)) return;
  if (readerClick(act, el)) return;
});

document.addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName);
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
  if (typing) return;
  if (e.key === '/') { e.preventDefault(); openSearch(); return; }
});

$('#open-search')!.addEventListener('click', openSearch);
$('#theme')!.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  const apply = () => { document.documentElement.dataset.theme = next; prefs.theme = next; savePrefs(); drawTheme(); };
  const vt = (document as any).startViewTransition;
  if (vt && !reduced()) { document.documentElement.classList.add('theme-vt'); const t = vt.call(document, apply); t.ready?.catch(() => {}); t.finished.catch(() => {}).finally(() => document.documentElement.classList.remove('theme-vt')); } else apply();
});
let navScrolled = false;
addEventListener('scroll', () => {
  const s = scrollY > 8;
  if (s !== navScrolled) { navScrolled = s; $('.nav')?.classList.toggle('scrolled', s); }
}, { passive: true });
addEventListener('resize', () => { moveIndicator($('#nav-links'), 'a[aria-current]', true); moveIndicator($('#tabbar'), 'a[aria-current]', true); moveIndicator($('#ch-tabs'), 'a[aria-current="true"]', true); });
addEventListener('hashchange', () => render());
document.fonts?.ready.then(() => { moveIndicator($('#nav-links'), 'a[aria-current]', true); moveIndicator($('#ch-tabs'), 'a[aria-current="true"]', true); updateBars(); });

hydrateIcons();
drawTheme();
applyFs();
initPageScrollbar();
render();
