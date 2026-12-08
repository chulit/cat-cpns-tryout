# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React JS (Vite) — pilihan user, 2026-12-08. Deploy: GitHub Pages LIVE, repo chulit/cat-cpns-tryout, Vite base '/cat-cpns-tryout/' (commit 80da828, Pages source GitHub Actions). Visual world: midnight transit map (Peta Transit, dipilih user 2026-12-08), menggantikan dunia slate + oranye dari repo referensi.

## Users

Calon peserta CPNS yang sedang latihan SKD CAT. Dipakai untuk latihan mandiri sebelum seleksi resmi. Audiens umum (bukan hanya user sendiri) — mengikuti referensi yang user tunjuk.

## Product Purpose

Simulasi CAT SKD mirip ujian CAT BKN: peserta mengerjakan soal di komputer dengan timer, navigasi antar soal, tandai ragu-ragu, lalu melihat hasil dibandingkan passing grade resmi dan pembahasan tiap soal. Tujuannya supaya peserta terbiasa dengan format, tekanan waktu, dan kisi-kisi SKD sebelum hari ujian.

Sukses = peserta bisa menyelesaikan satu simulasi penuh 110 soal dalam 100 menit (resmi) atau 110 menit (latihan), melihat skor TWK/TIU/TKP + status LULUS/TIDAK LULUS, dan mempelajari pembahasan soal yang salah.

## Positioning

Mirip https://github.com/nurhidayat1234/cat-cpns dari segi fitur dan format ujian, tapi dibangun baru dari nol di React JS. Soal dibuat original mengikuti kisi-kisi resmi — bukan soal CPNS asli dan bukan bocoran. Tidak berafiliasi dengan BKN, KemenPANRB, atau panitia seleksi mana pun. Kode referensi tidak disalin atau dijalankan.

## Operating Context

- Format SKD resmi yang ditiru: 110 soal (TWK 30 + TIU 35 + TKP 45), 100 menit. App juga menyediakan opsi timer 110 menit untuk latihan.
- Kisi-kisi mengikuti KepmenPANRB 674/2026 (sebaran subtopik seperti di referensi).
- Dipakai di browser desktop dan HP. Progress tersimpan otomatis di browser (localStorage) supaya simulasi bisa dilanjutkan kalau halaman tertutup. Waktu habis = otomatis selesai.

## Capabilities and Constraints

Terkonfirmasi untuk v1 (pilihan user: "Mirip penuh, ada login + riwayat"):

- 5 paket soal (A–E), masing-masing 110 soal (TWK 30 + TIU 35 + TKP 45), tanpa soal yang sama di dua paket. Tingkat kesulitan bertingkat A Dasar → E Tersulit.
- Simulasi SKD Penuh — 110 soal, timer 100 atau 110 menit.
- Latihan per kategori — TWK (30 soal, 27 menit), TIU (35 soal, 32 menit), TKP (45 soal, 41 menit).
- Pembahasan Soal — semua soal + penjelasan, dengan filter semua / hanya yang salah / hanya ragu-ragu / hanya yang tidak dijawab.
- Hasil simulasi penuh dibandingkan passing grade resmi per kategori; status LULUS/TIDAK LULUS. Latihan per kategori menampilkan skor vs passing grade kategori itu saja; drill menampilkan skor dan jumlah benar tanpa vonis lulus.
- Akun login wajib untuk mengerjakan tes. Hasil tersimpan ke akun; Riwayat Saya menampilkan hasil terakhir (tanggal, mode, skor TWK/TIU/TKP, total, status). Setiap hasil menyimpan jawaban sehingga pembahasannya bisa dibuka lagi dari riwayat untuk dipelajari ulang (hasil lama sebelum fitur ini hanya menampilkan skor).
- Pembahasan, hasil terakhir, sesi tersimpan, dan paket pilihan disimpan per akun (kunci per akun), bukan satu kunci bersama.
- Info Formasi CPNS 2026 (154.052 formasi, pendaftaran 27 Nov–15 Des 2026) sebagai referensi di beranda.

Belum diputuskan / terbuka:

- Backend akun: referensi memakai Google Sheet + hash SHA-256 di browser dan token 7 hari. Untuk v1, backend belum diputuskan — opsi paling sederhana adalah akun lokal di browser (localStorage, per akun) tanpa server, sampai user memilih Sheet/Supabase.
- Soal figural TIU bergambar (Serial/Matriks/Analogi) — ada di referensi sebagai SVG dari data soal; cakupannya untuk v1 belum diputuskan.
- Deploy target belum diputuskan.

## Brand Commitments

- Nama: CAT CPNS (judul kerja, mengikuti referensi).
- Bahasa: Indonesia.
- Pernyataan latihan: "LATIHAN / SIMULASI. Soal dibuat original mengikuti kisi-kisi resmi — bukan soal CPNS asli dan bukan bocoran. Tidak berafiliasi dengan BKN, KemenPANRB, atau panitia seleksi mana pun." — harus tampil di beranda.

## Evidence on Hand

- Bank soal Paket A–E: https://github.com/nurhidayat1234/cat-cpns (5 paket × 110 soal, terverifikasi 2026-12-08; hanya data JSON-nya yang dipakai, kode repo tidak disalin). Paket F–G + drill: soal original tambahan.
- Jadwal CPNS 2026 dari BKN: pendaftaran 27 Nov–15 Des 2026, SKD 19 Jan–7 Feb 2027, SKB Feb–Mar 2027, 154.052 formasi.

## Product Principles

1. Mirip ujian asli dulu, cantik belakangan: format, jumlah soal, timer, dan passing grade harus sama dengan CAT BKN.
2. Jujur soal status latihan: tidak pernah mengklaim soal asli, bocoran, atau afiliasi resmi.
3. Satu akun, satu riwayat: hasil dan progress tidak boleh bocor antar akun di browser yang sama.
4. Bisa dilanjutkan: progress tersimpan otomatis; waktu habis menyelesaikan ujian, bukan menghilangkan jawaban.
5. Belajar dari kesalahan: setiap soal punya pembahasan, dan pembahasan bisa difilter ke soal yang salah/ragu/tidak dijawab.

## Accessibility & Inclusion

Belum ada kebutuhan aksesibilitas spesifik yang ditetapkan. Minimal: bisa dipakai di HP (lebar kecil), teks terbaca, dan navigasi soal bisa dipakai tanpa mouse.
