import { COURSE } from './content';
import type { Chapter, LessonSection } from './types';

/* ---------- identitas bab ---------- */
export const SHORT_TITLES: Record<number, string> = {
  1: 'Salam & Sapaan',
  2: 'Menanyakan Kabar',
  3: 'Angka 0–99',
  4: 'Nama & Keluarga',
  5: 'Identitas & Profesi',
  6: 'Asal Negara',
};
export const BAB_ICONS: Record<number, string> = {
  1: 'speech', 2: 'handshake', 3: 'ordered', 4: 'users',
  5: 'award', 6: 'globe',
};
const TONES = ['blue', 'teal', 'violet'] as const;
export type Tone = 'blue' | 'teal' | 'violet';
export const toneOf = (n: number): Tone => TONES[(n - 1) % TONES.length];
export const pad = (n: number) => String(n).padStart(2, '0');
export const babImg = (n: number) => `./assets/bab-${n}.webp`;
export const shortTitleOf = (n: number) => SHORT_TITLES[n] ?? chapterById(n)?.title ?? '';

export const chapters = COURSE.chapters;
export { COURSE };
export const chapterById = (n: number) => COURSE.chapters.find(c => c.id === n);
export const questionsOf = (n: number) => COURSE.questions.filter(q => q.group === n);
export const Q_MAP = new Map(COURSE.questions.map(q => [q.id, q]));
/** kelompok bab yang punya soal (untuk latihan campuran). */
export const QGROUPS = [...new Set(COURSE.questions.map(q => q.group))].sort((a, b) => a - b);

/* ---------- teks ---------- */
export const strip = (s: string) => String(s ?? '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&(?:#39|apos);/g, "'")
  .replace(/\s+/g, ' ').trim();
export const plainIntro = (c: Chapter) => {
  const t = strip(c.intro) || (c.example ? `Contoh khas: ${strip(c.example)}` : strip(c.subtitle));
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export const bodyOf = (s: LessonSection) => s.lead;
/** chips dari subtitel bab (Pengertian · ciri · struktur · …). */
export const termsOf = (c: Chapter): string[] => c.subtitle.split(/[·,]/).map(t => t.trim()).filter(Boolean);
export const conceptOf = (_s: LessonSection): null => null;
/** paragraf pertama lead, untuk kartu ringkasan di peta bab. */
export function gistOf(s: LessonSection): string {
  const m = s.lead.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  let t = strip(m ? m[1] : s.lead);
  return t.length > 190 ? t.slice(0, 187).replace(/\s+\S*$/, '') + '…' : t;
}

/* ---------- cek pemahaman per bab ---------- */
/** 3 soal pertama tanpa bacaan panjang dipakai untuk cek pemahaman; latihan memakai semua. */
export const cekOf = (n: number) => questionsOf(n).filter(q => !q.text).slice(0, 3);

/* ---------- nomor & href ---------- */
export const secHref = (chId: number, secId: string) => `#/bab/${chId}/materi/${secId}`;
export const babHref = (n: number, tab: 'ringkas' | 'materi' | 'latihan' = 'ringkas') => tab === 'ringkas' ? `#/bab/${n}` : `#/bab/${n}/${tab}`;

export const COURSE_STATS = {
  bab: COURSE.counts.chapters,
  topik: COURSE.counts.sections,
  soal: COURSE.counts.questions,
};
