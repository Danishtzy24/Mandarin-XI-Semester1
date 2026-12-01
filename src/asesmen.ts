import type { Question } from './types';

/* =============================================================
   ASESMEN SUMATIF — 40 soal sesuai kisi-kisi UAS Mandarin
   (PDF: Kisi-kisi Asesmen Sumatif Semester Ganjil 2026/2027)
   Distribusi kisi-kisi:
     1-4  Pengetahuan umum Tiongkok      4 soal  (2 PG, 1 PGK, 1 B/S)
     5-8  Pelafalan / pinyin             4 soal  (2 PG, 1 PGK, 1 B/S)
     9-11 Sapaan                         3 soal  (1 PG, 1 PGK, 1 B/S)
    12-16 Menanyakan kabar               5 soal  (2 PG, 2 PGK, 1 B/S)
    17-21 Angka                          5 soal  (2 PG, 2 PGK, 1 B/S)
    22-26 Nama                           5 soal  (2 PG, 2 PGK, 1 B/S)
    27-32 Pekerjaan                      6 soal  (3 PG, 2 PGK, 1 B/S)
    33-38 Asal negara                    6 soal  (3 PG, 2 PGK, 1 B/S)
    39-40 Jumlah anggota keluarga        2 soal  (2 PG)
   group = bab materi pada situs; 0 = umum/pelafalan (di luar bab).
   ============================================================= */

export const ASESMEN_MATERI: Record<number, string> = { 0: 'Pengetahuan Umum & Pelafalan' };

const o = (id: string, text: string) => ({ id, html: `<p>${text}</p>`, text });
const pg = (id: string, group: number, prompt: string, opts: string[], ci: number, expl: string): Question =>
  ({ id, chapter: group, group, prompt, options: opts.map((t, i) => o(`${id}-${'ABCD'[i]}`, t)), correct: `${id}-${'ABCD'[ci]}`, text: null, type: 'single', explanation: expl });
const pgk = (id: string, group: number, prompt: string, opts: string[], keys: number[], expl: string): Question =>
  ({ id, chapter: group, group, prompt, options: opts.map((t, i) => o(`${id}-${'ABCD'[i]}`, t)), correct: keys.map(k => `${id}-${'ABCD'[k]}`).join(','), text: null, type: 'multi', explanation: expl });
const bs = (id: string, group: number, pernyataan: string, benar: boolean, expl: string): Question =>
  ({ id, chapter: group, group, prompt: `<p><strong>Benar atau salah?</strong> ${pernyataan}</p>`, options: [o(`${id}-B`, 'Benar'), o(`${id}-S`, 'Salah')], correct: benar ? `${id}-B` : `${id}-S`, text: null, type: 'tf', explanation: expl });

export const ASESMEN: Question[] = [
  /* ==== Pengetahuan Umum Tiongkok ==== */
  pg('AS-01', 0, 'Ibu kota Tiongkok adalah …',
    ['Běijīng', 'Shànghǎi', 'Nánjīng', 'Guǎngzhōu'], 0,
    'Běijīng adalah ibu kota Tiongkok. Shànghǎi kota terbesar dan pusat ekonomi, tetapi bukan ibu kota.'),
  pg('AS-02', 0, 'Bahasa standar yang dituturkan di Tiongkok dan yang kita pelajari (Mandarin) disebut …',
    ['Pǔtōnghuà', 'Yuèyǔ (Kanton)', 'Mǐnnányǔ (Hokkien)', 'Wúyǔ (Shanghainese)'], 0,
    'Di Tiongkok, bahasa standar bernama Pǔtōnghuà — inilah yang diajarkan sebagai bahasa Mandarin.'),
  pgk('AS-03', 0, 'Pernyataan berikut yang benar mengenai Tiongkok adalah …',
    ['Tiongkok terletak di kawasan Asia Timur.', 'Suku yang paling banyak penduduknya adalah suku Hàn (Han).', 'Ibu kota Tiongkok adalah Shànghǎi.', 'Bahasa Mandarin di Tiongkok disebut Pǔtōnghuà.'], [0, 1, 3],
    'Asia Timur, suku Han, dan Pǔtōnghuà benar. Ibu kota Tiongkok adalah Běijīng — bukan Shànghǎi.'),
  bs('AS-04', 0, 'Shànghǎi adalah ibu kota Tiongkok.', false,
    'Salah. Ibu kota Tiongkok adalah Běijīng; Shànghǎi kota terbesar, bukan ibu kota.'),

  /* ==== Pelafalan / pinyin ==== */
  pg('AS-05', 0, 'Semua konsonan berikut adalah bunyi letup, kecuali …',
    ['l', 'b', 'd', 'g'], 0,
    'l bunyi lateral (tidak letup). b, d, g adalah konsonan letup (disertakan hembusan nafas tertahan).'),
  pg('AS-06', 0, 'Cara melafalkan nǐ hǎo secara sebenarnya adalah …',
    ['ní hǎo — nada 3-3 berubah menjadi 2-3', 'tetap nǐ hǎo dengan nada 3-3', 'nì hǎo', 'nǐ hài'], 0,
    'Dua suku kata nada 3 berturut-turut: suku kata pertama berubah menjadi nada 2 → ní hǎo.'),
  pgk('AS-07', 0, 'Pernyataan pelafalan yang benar adalah …',
    ['b, d, g termasuk konsonan letup.', 'Dua nada 3 berturut-turut: suku kata pertama berubah menjadi nada 2.', 'm, n, l termasuk konsonan letup.', 'Nada tidak memengaruhi arti kata.'], [0, 1],
    'b/d/g memang letup dan sandhi 3-3 → 2-3 benar. m/n/l bukan letup, dan nada justru menentukan arti (mā, má, mǎ, mà berbeda arti).'),
  bs('AS-08', 0, 'Pada bú shì, bù berubah nada menjadi bú karena diikuti suku kata bernada 4.', true,
    'Benar. Sandhi bù: sebelum nada 4, bù berubah menjadi bú — misalnya bú shì (bukan).'),

  /* ==== Sapaan ==== */
  pg('AS-09', 1, 'Kamu berjumpa guru pada pagi hari. Sapaan yang paling tepat adalah …',
    ['Lǎoshī, zǎoshang hǎo!', 'Lǎoshī, wǎnshang hǎo!', 'Lǎoshī, zàijiàn!', 'Xièxie, lǎoshī!'], 0,
    'Pagi hari = zǎoshang hǎo. Wǎnshang hǎo untuk malam, zàijiàn untuk pamitan, xièxie untuk berterima kasih.'),
  pgk('AS-10', 1, 'Pasangan ungkapan dan jawabannya yang tepat adalah …',
    ['Xièxie! — jawab: Bú kèqi.', 'Duìbuqǐ! — jawab: Méi guānxi.', 'Xièxie! — jawab: Zàijiàn!', 'Nǐ hǎo! — jawab: Wǎnshang hǎo!'], [0, 1],
    'Terima kasih dijawab bú kèqi dan maaf dijawab méi guānxi. Zàijiàn adalah pamitan, bukan jawaban atas terima kasih; sapaan dijawab dengan sapaan yang senada.'),
  bs('AS-11', 1, 'Nǐmen hǎo dipakai untuk menyapa satu orang dengan hormat.', false,
    'Salah. Nǐmen berarti kalian — untuk beberapa orang. Sapaan hormat kepada satu orang adalah Nín hǎo.'),

  /* ==== Menanyakan Kabar ==== */
  pg('AS-12', 2, 'Nǐmen hǎo ma? berarti …',
    ['Apa kabar kalian?', 'Siapa nama kalian?', 'Kalian dari mana?', 'Apakah kalian guru?'], 0,
    'Nǐmen kalian + hǎo ma menanyakan kabar = Apa kabar kalian?'),
  pg('AS-13', 2, 'Dàwèi bertanya: Nǐ hǎo ma? Jawaban Sūshān yang tepat adalah …',
    ['Wǒ hěn hǎo, xièxie.', 'Wǒ jiào Sūshān.', 'Wǒ shì xuésheng.', 'Zàijiàn!'], 0,
    'Pertanyaan kabar dijawab dengan keadaan: wǒ hěn hǎo (saya baik), boleh ditambah xièxie.'),
  pgk('AS-14', 2, 'Pernyataan yang benar tentang partikel tanya adalah …',
    ['Ma di akhir kalimat membentuk pertanyaan ya/tidak.', 'Ne dipakai untuk bertanya balik.', 'Kalimat yang sudah memakai kata tanya tetap diberi ma.', 'Yě diletakkan sebelum subjek.'], [0, 1],
    'Ma untuk ya/tidak dan ne untuk bertanya balik. Kalimat berkata tanya (nǎ, shénme) tidak diberi ma; yě sesudah subjek — wǒ yě hěn hǎo.'),
  pgk('AS-15', 2, 'Sūshān berkata: Wǒ bú tài hǎo. Simpulan yang tepat adalah …',
    ['Wǒ bú tài hǎo berarti saya kurang baik.', 'Kalimat ini wajar sebagai jawaban atas Nǐ hǎo ma?.', 'Bú tài hǎo berarti sangat baik.', 'Sūshān menyatakan keadaannya tidak baik.'], [0, 1, 3],
    'Bú tài hǎo = kurang baik (bukan sangat baik), dan wajar sebagai jawaban pertanyaan kabar — artinya Sūshān sedang tidak dalam keadaan baik.'),
  bs('AS-16', 2, 'Yě berarti "juga" dan diletakkan sebelum subjek.', false,
    'Salah. Yě diletakkan SESUDAH subjek: Wǒ yě hěn hǎo (saya juga baik), bukan yě wǒ hěn hǎo.'),

  /* ==== Angka ==== */
  pg('AS-17', 3, 'Shí sì + sān shí wǔ = …',
    ['sì shí jiǔ (49)', 'wǔ shí jiǔ (59)', 'sì shí bā (48)', 'sān shí jiǔ (39)'], 0,
    'Shí sì = 14 dan sān shí wǔ = 35; 14 + 35 = 49 = sì shí jiǔ.'),
  pg('AS-18', 3, 'Pinyin yang tepat untuk angka 71 adalah …',
    ['qī shí yī', 'qī yī', 'shí qī', 'qī shí shí'], 0,
    '71 = 7 × 10 + 1 → qī shí yī. Shí qī justru 17.'),
  pgk('AS-19', 3, 'Pasangan pinyin dan angka yang benar adalah …',
    ['Shí bā = 18', 'Bā shí = 80', 'Shí bā = 81', 'Èr shí wǔ = 52'], [0, 1],
    'Shí bā = 10 + 8 = 18 dan bā shí = 8 × 10 = 80. Èr shí wǔ = 25 (bukan 52); posisi shí menentukan nilai.'),
  pgk('AS-20', 3, 'Pilih pinyin yang menyatakan angka genap …',
    ['Èr shí (20)', 'Bā shí (80)', 'Shí sān (13)', 'Jiǔ shí jiǔ (99)'], [0, 1],
    'Èr shí = 20 dan bā shí = 80 — keduanya genap. Shí sān = 13 dan jiǔ shí jiǔ = 99 ganjil.'),
  bs('AS-21', 3, 'Angka 40 dibaca sì shí, sedangkan shí sì berarti 14.', true,
    'Benar. Angka puluhan tepat: sì shí = 40; shí + satuan: shí sì = 10 + 4 = 14. Posisi shí menentukan arti.'),

  /* ==== Nama ==== */
  pg('AS-22', 4, 'Pertanyaan yang tepat untuk menanyakan nama seseorang adalah …',
    ['Nǐ jiào shénme míngzi?', 'Nǐ hǎo ma?', 'Nǐ shì nǎ guó rén?', 'Nǐmen hǎo!'], 0,
    'Jiào shénme míngzi (bernama nama apa) dipakai untuk menanyakan nama; sisanya bertanya kabar/asal dan menyapa.'),
  pg('AS-23', 4, 'Sūshān berkata: Wǒ jiào Sūshān. Nǐ ne? Jawaban Dàwèi yang tepat adalah …',
    ['Wǒ jiào Dàwèi.', 'Wǒ hěn hǎo.', 'Wǒ shì Rìběn rén.', 'Méi guānxi.'], 0,
    'Nǐ ne? bertanya balik tentang NAMA (konteks sebelumnya), jadi jawab dengan wǒ jiào + nama sendiri.'),
  pgk('AS-24', 4, 'Pernyataan yang benar adalah …',
    ['Jiào berarti bernama / dipanggil.', 'Shénme míngzi berarti "nama apa".', 'Wǒ jiào dipakai untuk menanyakan kabar.', 'Míngzi berarti nama.'], [0, 1, 3],
    'Jiào = bernama, shénme míngzi = nama apa, míngzi = nama. Menanyakan kabar memakai hǎo ma — bukan wǒ jiào.'),
  pgk('AS-25', 4, 'Dialog: A: Nǐ jiào shénme míngzi? — B: Wǒ jiào Sūshān. Pernyataan yang benar adalah …',
    ['A sedang menanyakan nama.', 'B memperkenalkan diri dengan wǒ jiào + nama.', 'A sedang menanyakan kabar.', 'Nama B adalah Sūshān.'], [0, 1, 3],
    'Pertanyaan A tentang nama (bukan kabar), dan B menjawab dengan pola wǒ jiào + nama: Sūshān.'),
  bs('AS-26', 4, 'Wǒ jiào Dàwèi berarti "saya bernama David".', true,
    'Benar. Wǒ saya + jiào bernama + nama diri — pola standar memperkenalkan nama.'),

  /* ==== Pekerjaan ==== */
  pg('AS-27', 5, 'Yīshēng berarti …',
    ['dokter', 'guru', 'polisi', 'pelayan'], 0,
    'Yīshēng = dokter. Guru = lǎoshī, polisi = jǐngchá, pelayan = fúwùyuán.'),
  pg('AS-28', 5, 'Wǒ bú shì lǎoshī, wǒ shì xuésheng. Pembicara kalimat ini adalah …',
    ['siswa', 'guru', 'dokter', 'kepala sekolah'], 0,
    'Bú shì lǎoshī (bukan guru) + shì xuésheng (adalah siswa) → pembicara seorang siswa.'),
  pg('AS-29', 5, 'Wǒ bàba shì yīshēng berarti …',
    ['Ayah saya dokter.', 'Ibuku guru.', 'Ayah saya polisi.', 'Kakak saya siswa.'], 0,
    'Bàba = ayah dan yīshēng = dokter, jadi wǒ bàba shì yīshēng = ayah saya dokter.'),
  pgk('AS-30', 5, 'Pernyataan yang benar adalah …',
    ['Shì berarti adalah.', 'Bú shì berarti bukan.', 'Dōu diletakkan sesudah shì.', 'Wǒ shì yīshēng berarti saya guru.'], [0, 1],
    'Shì adalah dan bú shì bukan — benar. Dōu (semua) justru sebelum shì: wǒmen dōu shì xuésheng; yīshēng = dokter, bukan guru.'),
  pgk('AS-31', 5, 'Dialog: A: Nǐ shì lǎoshī ma? — B: Bú shì, wǒ shì xuésheng. Pernyataan yang benar adalah …',
    ['B bukan guru.', 'B seorang siswa.', 'B seorang dokter.', 'A bertanya tentang profesi.'], [0, 1, 3],
    'A bertanya profesi (apakah guru), B menyangkal dan menyatakan dirinya siswa. Dokter tidak disebut dalam dialog.'),
  bs('AS-32', 5, 'Wǒmen dōu shì xuésheng berarti kami semua siswa.', true,
    'Benar. Wǒmen kami + dōu semua + shì adalah + xuésheng siswa; dōu tepat di depan shì.'),

  /* ==== Asal Negara ==== */
  pg('AS-33', 6, 'Nǐ shì nǎ guó rén? berarti …',
    ['Kamu orang negara mana?', 'Siapa namamu?', 'Apakah kamu guru?', 'Kamu dari sekolah mana?'], 0,
    'Nǎ guó rén = orang negara mana — pertanyaan kewarganegaraan.'),
  pg('AS-34', 6, 'Wǒ shì Rìběn rén berarti saya orang …',
    ['Jepang', 'Tiongkok', 'Korea Selatan', 'Indonesia'], 0,
    'Rìběn = Jepang. Tiongkok Zhōngguó, Korea Selatan Hánguó, Indonesia Yìnní.'),
  pg('AS-35', 6, 'Susunan kalimat yang tepat untuk "Saya orang Indonesia" adalah …',
    ['Wǒ shì Yìnní rén.', 'Wǒ Yìnní rén shì.', 'Shì wǒ Yìnní rén.', 'Wǒ shì rén Yìnní.'], 0,
    'Urutan standar: subjek (wǒ) + shì + negara + rén — wǒ shì Yìnní rén. Rén menempel setelah nama negara.'),
  pgk('AS-36', 6, 'Pasangan negara dan pinyin yang benar adalah …',
    ['Tiongkok — Zhōngguó', 'Jepang — Rìběn', 'Inggris — Měiguó', 'Korea Selatan — Jiānádà'], [0, 1],
    'Zhōngguó = Tiongkok dan Rìběn = Jepang. Inggris = Yīngguó (Měiguó = Amerika Serikat) dan Korea Selatan = Hánguó (Jiānádà = Kanada).'),
  pgk('AS-37', 6, 'Dialog: Xiǎomíng: Nǐ shì nǎ guó rén? — Dàwèi: Wǒ shì Měiguó rén. Nǐ ne? Pernyataan yang benar adalah …',
    ['Dàwèi orang Amerika Serikat.', 'Dàwèi bertanya balik kepada Xiǎomíng.', 'Dàwèi orang Tiongkok.', 'Xiǎomíng belum menyatakan asal negaranya.'], [0, 1, 3],
    'Měiguó = Amerika Serikat, dan nǐ ne? menanyakan balik ke Xiǎomíng — yang sampai dialog berakhir belum menjawab. Tiongkok tidak disebut Dàwèi.'),
  bs('AS-38', 6, 'Kalimat nǎ guó rén tidak ditambah partikel ma karena nǎ sudah merupakan kata tanya.', true,
    'Benar. Nǎ (mana) sudah membentuk pertanyaan; menambah ma justru salah — berbeda dengan pertanyaan ya/tidak.'),

  /* ==== Jumlah Anggota Keluarga ==== */
  pg('AS-39', 4, 'Wǒ yǒu liǎng ge mèimei berarti saya punya …',
    ['dua adik perempuan', 'dua kakak perempuan', 'dua adik laki-laki', 'dua anak'], 0,
    'Yǒu punya + liǎng ge dua (sebelum satuan) + mèimei adik perempuan = dua adik perempuan.'),
  pg('AS-40', 4, 'Jiějie berarti …',
    ['kakak perempuan', 'adik perempuan', 'kakak laki-laki', 'ibu'], 0,
    'Jiějie = kakak perempuan. Pasangannya: mèimei adik perempuan, gēge kakak laki-laki, māma ibu.'),
];

export const AS_MAP = new Map(ASESMEN.map(q => [q.id, q]));
