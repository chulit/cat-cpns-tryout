// Rumus & Materi Cepat — ringkasan original, disusun dari kisi-kisi SKD.
// Bukan salinan soal. Semua rumus TIU di bawah dipakai di pembahasan soal terkait.

export const RUMUS = [
  { id: 'deret-aritmetika', kategori: 'TIU', judul: 'Deret Aritmetika', rumus: 'Un = a + (n − 1) × b', ket: 'a = suku pertama, b = beda (selisih tetap antar suku), n = nomor suku. Contoh: 3, 7, 11, 15, … → a=3, b=4, U5 = 3 + 4×4 = 19. Jumlah n suku: Sn = n/2 × (2a + (n−1)b).' },
  { id: 'deret-geometri', kategori: 'TIU', judul: 'Deret Geometri', rumus: 'Un = a × r^(n − 1)', ket: 'r = rasio (suku berikutnya dibagi suku sebelumnya). Contoh: 2, 6, 18, 54, … → a=2, r=3, U5 = 2 × 3^4 = 162. Periksa rasio dulu sebelum menebak pola.' },
  { id: 'deret-bertingkat', kategori: 'TIU', judul: 'Deret Bertingkat / Selisih Berubah', rumus: 'Hitung selisih antar suku, lalu selisih dari selisihnya', ket: 'Contoh: 2, 6, 12, 20, 30, … selisihnya 4, 6, 8, 10 (naik 2 tiap langkah), jadi suku berikutnya 30 + 12 = 42. Cocok untuk pola kuadrat.' },
  { id: 'persen-diskon', kategori: 'TIU', judul: 'Persen, Diskon & Untung-Rugi', rumus: 'Harga bayar = Harga awal × (100% − diskon%)', ket: 'Untung = harga jual − harga beli. Persen untung = untung / harga beli × 100%. Contoh: Rp200.000 diskon 25% → bayar 200.000 × 0,75 = Rp150.000.' },
  { id: 'kecepatan', kategori: 'TIU', judul: 'Kecepatan, Jarak & Waktu', rumus: 'Jarak = kecepatan × waktu  •  Waktu = jarak / kecepatan', ket: 'Samakan satuan dulu (km/jam dengan jam, m/detik dengan detik). Contoh: 60 km/jam × 2,5 jam = 150 km. Berpapasan: jarak total dibagi jumlah kecepatan.' },
  { id: 'perbandingan', kategori: 'TIU', judul: 'Perbandingan Kuantitatif', rumus: 'Bandingkan dengan menyamakan penyebut / menghitung nilai sebenarnya', ket: 'Contoh: A = 3/4 × 80 = 60, B = 2/3 × 90 = 60 → A = B. Jangan membandingkan pecahan dari bilangan yang berbeda tanpa dihitung.' },
  { id: 'umur', kategori: 'TIU', judul: 'Soal Cerita Umur', rumus: 'Umur sekarang + selisih tahun = umur saat itu', ket: 'Misal sekarang A 3 kali B. Buat persamaan: A = 3B, lalu A + 5 = … Selesaikan dengan aljabar sederhana, lalu cek kembali ke soal.' },
  { id: 'pekerjaan', kategori: 'TIU', judul: 'Soal Cerita Pekerjaan Bersama', rumus: '1/t_total = 1/t1 + 1/t2', ket: 'Contoh: A selesai 6 hari, B 3 hari → 1/t = 1/6 + 1/3 = 1/2 → t = 2 hari. Balik pecahannya di akhir, jangan lupa.' },
  { id: 'rata-rata', kategori: 'TIU', judul: 'Rata-rata', rumus: 'Rata-rata = jumlah semua nilai / banyak data', ket: 'Rata-rata gabungan: (n1×r1 + n2×r2) / (n1 + n2). Contoh: 10 orang rata-rata 70 dan 5 orang rata-rata 80 → (700 + 400)/15 = 73,33.' },
  { id: 'silogisme', kategori: 'TIU', judul: 'Silogisme Dasar', rumus: 'Semua A adalah B + Semua B adalah C → Semua A adalah C', ket: '“Sebagian” tidak sama dengan “semua”: dari “sebagian B adalah C” tidak bisa disimpulkan semua B adalah C. Gambar himpunan (diagram Venn) membantu memeriksa kesimpulan.' },
  { id: 'analogi', kategori: 'TIU', judul: 'Analogi Kata', rumus: 'Cari hubungan A : B, terapkan ke C : ?', ket: 'Hubungan bisa berupa: bagian–keseluruhan, sebab–akibat, alat–fungsi, tempat–penghuni, sinonim–antonim. Uji setiap pilihan dengan hubungan yang sama persis.' },
  { id: 'matriks', kategori: 'TIU', judul: 'Penalaran Matriks / Pola Angka', rumus: 'Cek pola per baris atau per kolom (jumlah, selisih, kali)', ket: 'Contoh matriks 3×3: jika tiap baris dijumlahkan hasilnya sama, cari angka yang membuat baris terakhir sama. Cek baris dulu, baru kolom.' },
]

export const MATERI_TWK = [
  { judul: 'Pancasila — 5 Sila', isi: '1) Ketuhanan Yang Maha Esa. 2) Kemanusiaan yang adil dan beradab. 3) Persatuan Indonesia. 4) Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan. 5) Keadilan sosial bagi seluruh rakyat Indonesia. Contoh perilaku: sila 1 — toleransi beragama; sila 2 — menolong tanpa membeda-bedakan; sila 3 — mengutamakan persatuan di atas kepentingan kelompok; sila 4 — musyawarah; sila 5 — pembagian yang adil dan tidak korupsi.' },
  { judul: 'UUD 1945 — yang paling sering keluar', isi: 'Pasal 1 ayat (1): Negara Indonesia ialah Negara Kesatuan, yang berbentuk Republik. Pasal 27 ayat (1): segala warga negara bersamaan kedudukannya di dalam hukum dan pemerintahan. Pasal 28: kemerdekaan berserikat, berkumpul, mengeluarkan pikiran. Pasal 29: negara berdasar atas Ketuhanan Yang Maha Esa. Pasal 31: hak mendapat pendidikan. Pasal 33: perekonomian disusun sebagai usaha bersama berdasar atas asas kekeluargaan; bumi, air, dan kekayaan alam dikuasai negara untuk kemakmuran rakyat.' },
  { judul: 'Bhinneka Tunggal Ika', isi: 'Semboyan negara, artinya “berbeda-beda tetapi tetap satu jua”. Berasal dari kitab Sutasoma karya Mpu Tantular. Maknanya: keberagaman suku, agama, bahasa, dan budaya tetap dalam satu kesatuan Indonesia. Lawannya: sikap yang memaksakan keseragaman atau merendahkan kelompok lain.' },
  { judul: 'NKRI & Kedaulatan', isi: 'Indonesia adalah negara kesatuan berbentuk republik (Pasal 1 ayat 1). Kedaulatan berada di tangan rakyat dan dilaksanakan menurut UUD (Pasal 1 ayat 2). Bela negara adalah hak dan kewajiban setiap warga negara (Pasal 27 ayat 3 dan Pasal 30 ayat 1).' },
  { judul: 'Nasionalisme & Integritas', isi: 'Nasionalisme: cinta tanah air yang diwujudkan dengan menjaga persatuan, memakai produk dalam negeri bila memungkinkan, dan tidak mudah terprovokasi isu yang memecah belah. Integritas: jujur, konsisten antara ucapan dan perbuatan, menolak gratifikasi dan korupsi, berani melaporkan pelanggaran.' },
  { judul: 'Bahasa Indonesia', isi: 'Bahasa Indonesia adalah bahasa negara (Pasal 36 UUD 1945) dan bahasa persatuan. Ejaan yang disempurnakan (EYD) mengatur penulisan baku. Dalam soal TWK, perhatikan pilihan kata baku, kalimat efektif, dan penggunaan bahasa yang santun dalam konteks resmi.' },
]

export const FORMASI_2026 = [
  { bidang: 'Kehutanan', jumlah: 70000, ket: 'Formasi terbesar CPNS 2026.' },
  { bidang: 'Dosen dan tenaga kependidikan tinggi', jumlah: 26614, ket: 'Perguruan tinggi negeri.' },
  { bidang: 'Tenaga kesehatan', jumlah: 13362, ket: 'Rumah sakit dan puskesmas.' },
  { bidang: 'Formasi lain (pendidikan, pelayanan publik, teknis, dll.)', jumlah: 44076, ket: 'Sisa dari total 154.052 formasi.' },
]

export const PG = { TWK: 65, TIU: 80, TKP: 166 }
export const MAX_SCORE = { TWK: 150, TIU: 175, TKP: 225, TOTAL: 550 }
