# Bahasa Mandarin — Kelas XI · Semester 1

Situs materi statis (vanilla TypeScript + Vite) untuk Bahasa Mandarin kelas XI semester ganjil.
Rombakan total dari situs lama ke shell yang sama dengan sit mapel lain (bind/bing/pkk/mtk), nuansa **oranye**.

## Isi
- 6 bab: Salam & Sapaan · Menanyakan Kabar · Angka 0–99 · Nama & Keluarga · Identitas & Profesi · Asal Negara
- 18 topik (per bab: kosakata · pola kalimat · dialog) — tabel Hanzi/pinyin/arti dari modul
- 42 soal berpembahasan: 30 PG (posisi kunci diacak) + 6 PGK pilih-semua + 6 Benar/Salah
- Latihan per bab + latihan campuran (1 soal per bab, diacak), pencarian materi (Ctrl+K), tema terang/gelap, progress tersimpan di localStorage

## Perintah
- `npm install`
- `npm run dev` — pengembangan
- `npm run build` — typecheck + build ke `dist/`

## Struktur
- `src/content.ts` — seluruh konten (bab, topik, soal) sebagai satu objek `Course`
- `src/data.ts` — identitas bab (judul pendek, ikon, tone) + helper
- `src/app.ts` — router halaman hash + beranda + peta bab + pencarian
- `src/reader.ts` — halaman materi; `src/quiz.ts` — kuis & sesi; `src/ui.ts` / `src/lib.ts` — pranata UI
- `public/assets/` — ilustrasi bab + hero (webp), favicon

Sumber materi: modul pelajaran Google Drive (tautan ada di tiap topik dialog).
