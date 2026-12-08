// Bank soal:
// - Paket A–E: dari https://github.com/nurhidayat1234/cat-cpns (lihat src/data/repoBank.js),
//   5 x 110 soal, tahun bank 2026 (TA 2026, KepmenPANRB 674/2026).
// - Paket F–G + latihan subtopik (drill): soal ORIGINAL tambahan, dibuat dari
//   template + parameter acak (seeded) di bawah ini. Bukan soal CPNS asli,
//   bukan bocoran, bukan salinan bank referensi.
// Setiap soal punya field `tahun` yang ditampilkan di layar soal & pembahasan.
// Total: 550 (repo) + 220 (F–G) + 210 (drill) = 980 soal.
import { REPO_PACKAGES } from './repoBank.js'

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function shuffled(arr, rng) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
function ri(rng, min, max) { return min + Math.floor(rng() * (max - min + 1)) }
function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)] }

const NAMA = ['Andi', 'Sari', 'Budi', 'Dewi', 'Rina', 'Agus', 'Maya', 'Joko', 'Lina', 'Fajar', 'Nina', 'Rudi', 'Putri', 'Dian', 'Eko', 'Tania']
const TEMPAT = ['Desa Sukamaju', 'Kecamatan Cibinong', 'Kota Bandung', 'SMAN 1 Harapan', 'Kantor Kelurahan Mekar', 'Kampus Negeri Pelita', 'Pasar Tradisional Sari', 'Balai Desa Tunas', 'Kantor Kecamatan Jaya', 'Sekolah Dasar Pelangi', 'Puskesmas Sehat', 'Kantor Dinas Sosial']
const DESA = ['Sukamaju', 'Mekarsari', 'Cibinong', 'Harapan Jaya', 'Tunas Bangsa', 'Pelita', 'Sumber Rezeki', 'Bumi Asri', 'Karya Bakti', 'Maju Bersama', 'Sejahtera', 'Damai', 'Lestari', 'Cahaya', 'Bhakti', 'Sentosa']

const SILA = [
  { n: 1, bunyi: 'Ketuhanan Yang Maha Esa', contoh: 'menghormati teman yang berbeda agama dan beribadah dengan tenang' },
  { n: 2, bunyi: 'Kemanusiaan yang adil dan beradab', contoh: 'menolong korban banjir tanpa membeda-bedakan suku atau agama' },
  { n: 3, bunyi: 'Persatuan Indonesia', contoh: 'mengutamakan kepentingan bangsa di atas kepentingan kelompok sendiri' },
  { n: 4, bunyi: 'Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan', contoh: 'menyelesaikan perbedaan pendapat melalui musyawarah untuk mufakat' },
  { n: 5, bunyi: 'Keadilan sosial bagi seluruh rakyat Indonesia', contoh: 'membagikan bantuan secara adil kepada semua warga yang berhak' },
]
const PASAL = [
  { pasal: '1 ayat (1)', isi: 'Negara Indonesia ialah Negara Kesatuan, yang berbentuk Republik' },
  { pasal: '1 ayat (2)', isi: 'Kedaulatan berada di tangan rakyat dan dilaksanakan menurut Undang-Undang Dasar' },
  { pasal: '27 ayat (1)', isi: 'Segala warga negara bersamaan kedudukannya di dalam hukum dan pemerintahan' },
  { pasal: '27 ayat (3)', isi: 'Setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara' },
  { pasal: '28', isi: 'Kemerdekaan berserikat dan berkumpul serta mengeluarkan pikiran dengan lisan dan tulisan' },
  { pasal: '29 ayat (1)', isi: 'Negara berdasar atas Ketuhanan Yang Maha Esa' },
  { pasal: '31 ayat (1)', isi: 'Setiap warga negara berhak mendapat pendidikan' },
  { pasal: '33 ayat (3)', isi: 'Bumi dan air dan kekayaan alam yang terkandung di dalamnya dikuasai oleh negara dan dipergunakan untuk sebesar-besar kemakmuran rakyat' },
  { pasal: '34 ayat (1)', isi: 'Fakir miskin dan anak-anak yang terlantar dipelihara oleh negara' },
  { pasal: '36', isi: 'Bahasa negara ialah Bahasa Indonesia' },
]

// ---------- TWK ----------
function genTWK(pkgIdx, idx, subtopik, rng, attempt) {
  const nama = NAMA[(pkgIdx * 5 + idx * 3 + attempt) % NAMA.length]
  const tempat = TEMPAT[(pkgIdx * 3 + idx * 2 + attempt) % TEMPAT.length]
  const desa = DESA[(pkgIdx * 7 + idx * 5 + attempt) % DESA.length]
  const tahunKej = 2023 + ((pkgIdx + idx) % 3)
  let soal, pilihan, kunci, pembahasan
  if (subtopik === 'Empat Konsensus') {
    const mode = (idx + pkgIdx + attempt) % 4
    if (mode === 0) {
      const s = SILA[(idx + pkgIdx + attempt) % 5]
      soal = `${nama} mengikuti kuis di ${tempat}. Pertanyaan yang muncul: Sila ke-${s.n} Pancasila berbunyi …`
      const opts = shuffled(SILA.map((x) => x.bunyi), rng)
      pilihan = opts; kunci = opts.indexOf(s.bunyi)
      pembahasan = `Sila ke-${s.n} Pancasila berbunyi “${s.bunyi}”. Hafalkan urutan kelima sila beserta bunyinya.`
    } else if (mode === 1) {
      const s = SILA[(idx * 2 + pkgIdx + attempt) % 5]
      soal = `Di ${tempat}, ${nama} ${s.contoh}. Perilaku tersebut merupakan pengamalan sila ke berapa dalam Pancasila?`
      const opts = shuffled(['Sila ke-1', 'Sila ke-2', 'Sila ke-3', 'Sila ke-4', 'Sila ke-5'], rng)
      pilihan = opts; kunci = opts.indexOf(`Sila ke-${s.n}`)
      pembahasan = `Perilaku tersebut adalah contoh pengamalan sila ke-${s.n} (“${s.bunyi}”). Cocokkan contoh perilaku dengan nilai tiap sila.`
    } else if (mode === 2) {
      const p = PASAL[(idx + pkgIdx * 2 + attempt) % PASAL.length]
      soal = `${nama} sedang membaca UUD 1945 di ${tempat}. Pasal ${p.pasal} UUD 1945 mengatur bahwa …`
      const opts = shuffled(PASAL.slice(0, 5).map((x) => x.isi), rng)
      // pastikan isi benar ada di opsi (5 pasal pertama mungkin tidak memuat p)
      if (!opts.includes(p.isi)) opts[0] = p.isi
      pilihan = opts; kunci = opts.indexOf(p.isi)
      pembahasan = `Pasal ${p.pasal} UUD 1945: “${p.isi}”. Pelajari pasal-pasal kunci UUD 1945 beserta isinya.`
    } else {
      soal = `Semboyan “Bhinneka Tunggal Ika” yang dipakai ${nama} dalam kegiatan di Desa ${desa} pada tahun ${tahunKej} bermakna …`
      const benar = 'Berbeda-beda tetapi tetap satu jua'
      const opts = shuffled([benar, 'Bersatu kita teguh, bercerai kita runtuh', 'Satu nusa, satu bangsa, satu bahasa', 'Maju bersama untuk Indonesia', 'Gotong royong membangun desa'], rng)
      pilihan = opts; kunci = opts.indexOf(benar)
      pembahasan = `Bhinneka Tunggal Ika berarti “berbeda-beda tetapi tetap satu jua”, dari kitab Sutasoma karya Mpu Tantular. Keberagaman tetap dalam satu kesatuan Indonesia.`
    }
  } else if (subtopik === 'Nasionalisme') {
    const benar = pick(rng, ['Mengutamakan persatuan dan tidak mudah terprovokasi isu yang memecah belah bangsa', 'Menggunakan produk dalam negeri dan menjaga nama baik Indonesia di luar negeri', 'Mengikuti upacara bendera dengan khidmat dan menghormati jasa para pahlawan'])
    soal = `Di ${tempat}, ${nama} melihat beredar kabar yang memecah belah antarkelompok pada tahun ${tahunKej}. Sikap nasionalisme yang tepat adalah …`
    const opts = shuffled([benar, 'Menyebarkan kabar tersebut agar semakin banyak yang tahu', 'Memilih diam dan membiarkan perpecahan terjadi', 'Membela kelompok sendiri dengan menyerang kelompok lain', 'Menghindari semua kegiatan bersama warga'], rng)
    pilihan = opts; kunci = opts.indexOf(benar)
    pembahasan = `Nasionalisme diwujudkan dengan menjaga persatuan, tidak mudah terprovokasi, dan mengutamakan kepentingan bangsa. Sikap yang memperkeruh perpecahan bertentangan dengan nasionalisme.`
  } else if (subtopik === 'Integritas') {
    soal = `${nama}, pegawai di ${tempat}, ditawari imbalan oleh seorang warga agar urusannya didahulukan pada tahun ${tahunKej}. Tindakan yang menunjukkan integritas adalah …`
    const benar = 'Menolak imbalan itu dan melayani sesuai antrean serta aturan yang berlaku'
    const opts = shuffled([benar, 'Menerima imbalan karena jumlahnya kecil', 'Mendahulukan warga itu asal tidak ada yang tahu', 'Meminta imbalan yang lebih besar', 'Menyerahkan urusan itu kepada rekan lain'], rng)
    pilihan = opts; kunci = opts.indexOf(benar)
    pembahasan = `Integritas berarti jujur dan konsisten: menolak gratifikasi, melayani sesuai aturan, dan tidak memanfaatkan jabatan. Imbalan sekecil apa pun tetap gratifikasi.`
  } else if (subtopik === 'Bela Negara') {
    soal = `Dalam diskusi di ${tempat}, ${nama} bertanya: Bela negara menurut Pasal 27 ayat (3) UUD 1945 merupakan …`
    const benar = 'Hak dan kewajiban setiap warga negara'
    const opts = shuffled([benar, 'Kewajiban tentara saja', 'Hak warga negara yang sudah pensiun saja', 'Tugas pemerintah pusat saja', 'Kewajiban warga yang berusia di atas 40 tahun saja'], rng)
    pilihan = opts; kunci = opts.indexOf(benar)
    pembahasan = `Pasal 27 ayat (3) UUD 1945: setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara. Bela negara tidak hanya tugas militer — bisa lewat profesi, menjaga persatuan, dan taat hukum.`
  } else { // Bahasa Indonesia
    const benar = pick(rng, ['Kalimat yang menggunakan kata baku dan struktur yang jelas', 'Kalimat yang singkat, santun, dan mudah dipahami penerima', 'Penggunaan bahasa resmi dalam surat dinas'])
    soal = `Dalam surat resmi dari ${tempat} kepada warga Desa ${desa}, penggunaan Bahasa Indonesia yang baik dan benar ditunjukkan oleh …`
    const opts = shuffled([benar, 'Menggunakan singkatan gaul agar terkesan akrab', 'Memakai bahasa daerah secara keseluruhan dalam surat resmi', 'Menulis dengan huruf besar semua agar terlihat tegas', 'Menggunakan kata-kata asing tanpa padanan Indonesianya'], rng)
    pilihan = opts; kunci = opts.indexOf(benar)
    pembahasan = `Bahasa Indonesia adalah bahasa negara (Pasal 36 UUD 1945). Dalam konteks resmi gunakan kata baku, kalimat efektif, dan bahasa yang santun.`
  }
  return { soal, pilihan, kunci, pembahasan }
}

// ---------- TIU ----------
function optsAngka(rng, benar, variasi) {
  const s = new Set([benar])
  const out = [benar]
  for (const v of variasi) { if (!s.has(v)) { s.add(v); out.push(v) } }
  let d = 1
  while (out.length < 5) { const c = benar + d; if (!s.has(c)) { s.add(c); out.push(c) } d++ }
  return shuffled(out.slice(0, 5), rng)
}
function genTIU(pkgIdx, idx, subtopik, rng, attempt) {
  const nama = NAMA[(pkgIdx * 4 + idx * 3 + attempt) % NAMA.length]
  const tempat = TEMPAT[(pkgIdx * 3 + idx * 2 + attempt) % TEMPAT.length]
  let soal, pilihan, kunci, pembahasan, rumus, figure
  const base = 20 + pkgIdx * 17 + idx * 7 + attempt * 3
  if (subtopik === 'Deret Angka') {
    const mode = (idx + pkgIdx) % 3
    if (mode === 0) {
      const a = ri(rng, 3, 15) + pkgIdx * 2, b = ri(rng, 2, 9)
      const seq = [a, a + b, a + 2 * b, a + 3 * b, a + 4 * b]
      const benar = a + 5 * b
      soal = `Perhatikan deret angka berikut: ${seq.join(', ')}, …\nBilangan berikutnya adalah …`
      const opts = optsAngka(rng, benar, [benar + b, benar - b, benar + 1, benar - 1])
      pilihan = opts.map(String); kunci = opts.indexOf(benar)
      pembahasan = `Ini deret aritmetika dengan beda ${b}: ${seq.join(' → ')}. Suku berikutnya = ${a + 4 * b} + ${b} = ${benar}.`
      rumus = 'deret-aritmetika'
    } else if (mode === 1) {
      const a = ri(rng, 2, 5), r = ri(rng, 2, 3)
      const seq = [a, a * r, a * r * r, a * r * r * r]
      const benar = a * Math.pow(r, 4)
      soal = `Perhatikan deret angka berikut: ${seq.join(', ')}, …\nBilangan berikutnya adalah …`
      const opts = optsAngka(rng, benar, [benar * r, Math.round(benar / r), benar + r, benar - r])
      pilihan = opts.map(String); kunci = opts.indexOf(benar)
      pembahasan = `Ini deret geometri dengan rasio ${r}: tiap suku dikali ${r}. Suku berikutnya = ${seq[3]} × ${r} = ${benar}.`
      rumus = 'deret-geometri'
    } else {
      const a = ri(rng, 2, 9) + pkgIdx
      const seq = [a, a + 4, a + 10, a + 18, a + 28]
      const benar = a + 40
      soal = `Perhatikan deret angka berikut: ${seq.join(', ')}, …\nBilangan berikutnya adalah …`
      const opts = optsAngka(rng, benar, [benar + 12, benar - 12, benar + 2, benar - 2])
      pilihan = opts.map(String); kunci = opts.indexOf(benar)
      pembahasan = `Selisihnya 4, 6, 8, 10 (naik 2 tiap langkah), jadi selisih berikutnya 12. Suku berikutnya = ${a + 28} + 12 = ${benar}.`
      rumus = 'deret-bertingkat'
    }
  } else if (subtopik === 'Berhitung') {
    const mode = (idx + pkgIdx) % 3
    if (mode === 0) {
      const harga = (ri(rng, 8, 40) + pkgIdx * 3) * 10000
      const diskon = [10, 20, 25, 30, 40][(idx + pkgIdx) % 5]
      const benar = Math.round(harga * (100 - diskon) / 100)
      soal = `Sebuah barang seharga Rp${harga.toLocaleString('id-ID')} dijual dengan diskon ${diskon}%. Harga yang harus dibayar ${nama} adalah …`
      const opts = optsAngka(rng, benar, [harga, Math.round(harga * (100 - diskon + 5) / 100), benar + 10000, benar - 10000])
      pilihan = opts.map((x) => 'Rp' + x.toLocaleString('id-ID')); kunci = opts.indexOf(benar)
      pembahasan = `Harga bayar = ${harga.toLocaleString('id-ID')} × ${100 - diskon}% = Rp${benar.toLocaleString('id-ID')}.`
      rumus = 'persen-diskon'
    } else if (mode === 1) {
      const n1 = ri(rng, 5, 15), r1 = 60 + ri(rng, 0, 20), n2 = ri(rng, 4, 10), r2 = 70 + ri(rng, 0, 20)
      const benar = Math.round(((n1 * r1 + n2 * r2) / (n1 + n2)) * 100) / 100
      soal = `${n1} orang memiliki nilai rata-rata ${r1}, sedangkan ${n2} orang lainnya memiliki nilai rata-rata ${r2}. Nilai rata-rata gabungan adalah …`
      const opts = optsAngka(rng, benar, [Math.round((r1 + r2) / 2), r1, r2, benar + 5])
      pilihan = opts.map(String); kunci = opts.indexOf(benar)
      pembahasan = `Rata-rata gabungan = (${n1}×${r1} + ${n2}×${r2}) / ${n1 + n2} = ${benar}. Jangan hanya merata-rata kedua rata-rata.`
      rumus = 'rata-rata'
    } else {
      const v = 40 + ri(rng, 0, 5) * 10 + pkgIdx * 5
      const t = (ri(rng, 2, 5) + 0.5)
      const benar = Math.round(v * t)
      soal = `Sebuah kendaraan melaju dengan kecepatan ${v} km/jam selama ${t} jam. Jarak yang ditempuh adalah …`
      const opts = optsAngka(rng, benar, [benar + v, benar - v, Math.round(v / t), benar + 10])
      pilihan = opts.map((x) => x + ' km'); kunci = opts.indexOf(benar)
      pembahasan = `Jarak = kecepatan × waktu = ${v} × ${t} = ${benar} km.`
      rumus = 'kecepatan'
    }
  } else if (subtopik === 'Perbandingan Kuantitatif') {
    const a1 = ri(rng, 2, 9), b1 = ri(rng, 2, 9), x = (20 + pkgIdx * 5 + idx * 3) * 2
    const A = Math.round(a1 / b1 * x), B = Math.round((a1 + 1) / (b1 + 2) * x)
    const benar = A > B ? 'A lebih besar dari B' : A < B ? 'B lebih besar dari A' : 'A sama dengan B'
    soal = `Diketahui A = ${a1}/${b1} × ${x} dan B = ${a1 + 1}/${b1 + 2} × ${x}.\nManakah pernyataan yang benar?`
    const opts = shuffled(['A lebih besar dari B', 'B lebih besar dari A', 'A sama dengan B', 'Tidak dapat ditentukan', 'Semua pernyataan di atas salah'], rng)
    pilihan = opts; kunci = opts.indexOf(benar)
    pembahasan = `A = ${A}, B = ${B}. Jadi ${benar.toLowerCase()}. Hitung nilai sebenarnya, jangan membandingkan pecahan dari bilangan berbeda tanpa dihitung.`
    rumus = 'perbandingan'
  } else if (subtopik === 'Soal Cerita') {
    const mode = (idx + pkgIdx) % 3
    if (mode === 0) {
      const b = ri(rng, 8, 20) + pkgIdx, k = 2 + ((idx + pkgIdx) % 3)
      const benar = b * k
      soal = `Umur ${nama} sekarang ${k} kali umur adiknya. Jika umur adiknya ${b} tahun, umur ${nama} adalah …`
      const opts = optsAngka(rng, benar, [benar + b, benar - b, b + k, benar + 5])
      pilihan = opts.map((x) => x + ' tahun'); kunci = opts.indexOf(benar)
      pembahasan = `Umur ${nama} = ${k} × ${b} = ${benar} tahun.`
      rumus = 'umur'
    } else if (mode === 1) {
      const t1 = [3, 4, 6][(idx + pkgIdx) % 3], t2 = [2, 3, 4][(idx + pkgIdx * 2) % 3]
      const benar = Math.round(1 / (1 / t1 + 1 / t2) * 100) / 100
      soal = `Pekerjaan dapat diselesaikan ${nama} dalam ${t1} hari dan oleh Budi dalam ${t2} hari. Jika dikerjakan bersama-sama, pekerjaan itu selesai dalam …`
      const opts = optsAngka(rng, benar, [t1 + t2, (t1 + t2) / 2, Math.max(t1, t2), benar + 1])
      pilihan = opts.map((x) => x + ' hari'); kunci = opts.indexOf(benar)
      pembahasan = `1/t = 1/${t1} + 1/${t2} = ${benar === Math.round(benar) ? '' : 'sekitar '}${benar} hari.`
      rumus = 'pekerjaan'
    } else {
      const harga = (ri(rng, 5, 20) + pkgIdx) * 1000
      const untungPersen = [10, 20, 25][(idx + pkgIdx) % 3]
      const benar = Math.round(harga * (100 + untungPersen) / 100)
      soal = `${nama} membeli sebuah barang seharga Rp${harga.toLocaleString('id-ID')} lalu menjualnya dengan keuntungan ${untungPersen}%. Harga jual barang tersebut adalah …`
      const opts = optsAngka(rng, benar, [harga, benar + 5000, benar - 5000, Math.round(harga * (100 - untungPersen) / 100)])
      pilihan = opts.map((x) => 'Rp' + x.toLocaleString('id-ID')); kunci = opts.indexOf(benar)
      pembahasan = `Harga jual = ${harga.toLocaleString('id-ID')} × ${100 + untungPersen}% = Rp${benar.toLocaleString('id-ID')}.`
      rumus = 'persen-diskon'
    }
  } else if (subtopik === 'Silogisme') {
    const cats = [['Kucing', 'Mamalia', 'Hewan'], ['Buku', 'Bacaan', 'Media'], ['Guru', 'Pendidik', 'Pegawai'], ['Mawar', 'Bunga', 'Tanaman']][(idx + pkgIdx + attempt) % 4]
    soal = `Dalam latihan logika di ${tempat}, ${nama} menemui soal berikut: Semua ${cats[0]} adalah ${cats[1]}. Semua ${cats[1]} adalah ${cats[2]}.\nKesimpulan yang benar adalah …`
    const benar = `Semua ${cats[0]} adalah ${cats[2]}`
    const opts = shuffled([benar, `Semua ${cats[2]} adalah ${cats[0]}`, `Sebagian ${cats[0]} bukan ${cats[2]}`, `Tidak ada ${cats[0]} yang merupakan ${cats[2]}`, `Semua ${cats[1]} adalah ${cats[0]}`], rng)
    pilihan = opts; kunci = opts.indexOf(benar)
    pembahasan = `Silogisme: Semua A adalah B dan semua B adalah C, maka semua A adalah C. Kesimpulan sebaliknya tidak berlaku.`
    rumus = 'silogisme'
  } else if (subtopik === 'Penalaran Induktif') {
    const a = ri(rng, 2, 9) + pkgIdx
    const seq = [a, a * 2 + 1, (a * 2 + 1) * 2 + 1]
    const benar = seq[2] * 2 + 1
    soal = `Perhatikan pola: ${seq.join(', ')}, …\nBilangan berikutnya mengikuti pola yang sama, yaitu …`
    const opts = optsAngka(rng, benar, [benar + 2, benar - 2, seq[2] + 5, benar * 2])
    pilihan = opts.map(String); kunci = opts.indexOf(benar)
    pembahasan = `Polanya: tiap suku = suku sebelumnya × 2 + 1. ${seq[0]} → ${seq[1]} → ${seq[2]} → ${benar}.`
    rumus = 'deret-bertingkat'
  } else if (subtopik === 'Analitis') {
    const orang = shuffled(['Andi', 'Budi', 'Citra', 'Dewi'], rng)
    soal = `Di ${tempat}, ${orang[0]}, ${orang[1]}, ${orang[2]}, dan ${orang[3]} duduk berurutan dari kiri ke kanan. ${orang[1]} duduk tepat di sebelah kanan ${orang[0]}. ${orang[3]} duduk di ujung kanan.\nSiapa yang duduk paling kiri?`
    const benar = orang[0]
    const opts = shuffled([...orang, 'Tidak dapat ditentukan'], rng)
    pilihan = opts; kunci = opts.indexOf(benar)
    pembahasan = `${orang[3]} di ujung kanan dan ${orang[1]} di kanan ${orang[0]}, sehingga urutan yang memenuhi adalah ${orang[0]} – ${orang[1]} – ${orang[2]} – ${orang[3]}. Paling kiri adalah ${benar}.`
  } else if (subtopik === 'Serial') {
    // 3 dari 4 serial per paket dibuat figural (SVG); sisanya huruf.
    if (idx % 4 !== 3) {
      const shapes = ['Lingkaran', 'Segitiga', 'Kotak', 'Bintang']
      const seqShapes = [shapes[(idx + pkgIdx + attempt) % 4], shapes[(idx + pkgIdx + attempt + 1) % 4], shapes[(idx + pkgIdx + attempt + 2) % 4], shapes[(idx + pkgIdx + attempt + 3) % 4]]
      const benar = shapes[(idx + pkgIdx + attempt + 4) % 4]
      soal = `Perhatikan urutan bangun berikut (digambar di bawah soal): ${seqShapes.join(' → ')} → ?\nBangun berikutnya adalah …`
      const opts = shuffled([...new Set([...shapes, benar, 'Tidak ada yang tepat'])].slice(0, 5), rng)
      if (!opts.includes(benar)) opts[0] = benar
      pilihan = opts; kunci = opts.indexOf(benar)
      pembahasan = `Urutan bangun berulang dengan pola ${seqShapes.join(' → ')} dan kembali ke awal. Bangun berikutnya adalah ${benar}.`
      figure = { kind: 'serial', cells: seqShapes.map((s, i) => ({ shape: s, fill: i % 2 === 0 ? 'hitam' : 'putih', dots: i % 3 })) }
    } else {
      const start = 65 + ((pkgIdx * 3 + idx) % 10) // huruf A..
      const seq = [0, 2, 4, 6].map((d) => String.fromCharCode(start + d))
      const benar = String.fromCharCode(start + 8)
      soal = `${nama} menulis deret huruf berikut di ${tempat}: ${seq.join(', ')}, …\nHuruf berikutnya adalah …`
      const opts = shuffled([benar, String.fromCharCode(start + 7), String.fromCharCode(start + 9), String.fromCharCode(start + 10), String.fromCharCode(start + 6)], rng)
      pilihan = opts; kunci = opts.indexOf(benar)
      pembahasan = `Huruf melompat 2 tiap langkah (${seq.join(' → ')}). Huruf berikutnya setelah ${seq[3]} adalah ${benar}.`
    }
  } else if (subtopik === 'Penalaran Matriks') {
    const r = ri(rng, 2, 5) + pkgIdx
    const row1 = [r, r + 2, r + 4], row2 = [r * 2, r * 2 + 2, r * 2 + 4]
    const benar = 3 * r + 4
    soal = `Perhatikan matriks angka berikut (baris 1: ${row1.join(', ')}; baris 2: ${row2.join(', ')}; baris 3: ${3 * r}, ${3 * r + 2}, ?).\nAngka yang tepat untuk tanda tanya adalah …`
    const opts = optsAngka(rng, benar, [benar + 2, benar - 2, benar + 4, benar - 4])
    pilihan = opts.map(String); kunci = opts.indexOf(benar)
    pembahasan = `Tiap baris naik 2 tiap kolom. Baris 3: ${3 * r}, ${3 * r + 2}, ${benar}.`
    rumus = 'matriks'
  } else { // Analogi
    const pairs = [
      ['Buku', 'Membaca', 'Pena', 'Menulis'], ['Dokter', 'Pasien', 'Guru', 'Murid'],
      ['Air', 'Minum', 'Nasi', 'Makan'], ['Kunci', 'Pintu', 'Saklar', 'Lampu'],
      ['Matahari', 'Terang', 'Bulan', 'Malam'], ['Sepatu', 'Kaki', 'Sarung tangan', 'Tangan'],
    ]
    const p = pairs[(idx + pkgIdx * 2 + attempt) % pairs.length]
    soal = `Dalam latihan kata di ${tempat}, ${nama} menemui analogi: ${p[0]} : ${p[1]} = ${p[2]} : …`
    const benar = p[3]
    const opts = shuffled([benar, p[1], p[0], 'Berjalan', 'Berkendara'].filter((v, i, a) => a.indexOf(v) === i).slice(0, 5), rng)
    if (!opts.includes(benar)) opts[0] = benar
    pilihan = opts; kunci = opts.indexOf(benar)
    pembahasan = `Hubungan ${p[0]} : ${p[1]} adalah alat/kegiatan yang berkaitan. ${p[2]} berhubungan dengan ${benar} dengan hubungan yang sama.`
    rumus = 'analogi'
  }
  return { soal, pilihan, kunci, pembahasan, rumus, figure }
}

// ---------- TKP (skor 1–5 per opsi) ----------
function genTKP(pkgIdx, idx, subtopik, rng, attempt) {
  const nama = NAMA[(pkgIdx * 3 + idx * 2 + attempt) % NAMA.length]
  const tempat = TEMPAT[(pkgIdx * 2 + idx + attempt) % TEMPAT.length]
  const desa = DESA[(pkgIdx * 5 + idx * 3 + attempt) % DESA.length]
  const n = 20 + pkgIdx * 11 + idx * 4 + attempt
  let soal, opts5, pembahasan
  const scenarios = {
    'Pelayanan Publik': [
      [`Seorang warga di ${tempat} mengeluh antreannya sudah ${n} menit dan ia terburu-buru. Sebagai petugas, Anda …`, 'Mendengarkan keluhannya dengan tenang, menjelaskan estimasi waktu, dan menawarkan solusi sesuai prosedur', 'Meminta warga menunggu tanpa penjelasan', 'Menyuruh warga datang besok saja', 'Mengabaikan keluhan karena antrean memang panjang', 'Mendahulukan warga itu tanpa memperhatikan antrean lain'],
      [`Warga Desa ${desa} tidak paham syarat dokumen yang harus dibawa. Anda …`, 'Menjelaskan syaratnya dengan bahasa yang sederhana dan memberikan contoh dokumennya', 'Memberikan formulir saja tanpa penjelasan', 'Menyuruh warga mencari sendiri di internet', 'Menolak melayani karena syarat tidak lengkap', 'Meminta warga kembali tanpa mencatat kekurangannya'],
    ],
    'Jejaring Kerja': [
      [`Rekan kerja Anda di ${tempat} meminta bantuan menyelesaikan tugasnya yang menumpuk, padahal tugas Anda juga banyak. Anda …`, 'Membantu sebisa mungkin sambil mengatur prioritas dan mengomunikasikan batas waktu Anda', 'Langsung menolak tanpa mendengarkan', 'Mengambil alih seluruh tugasnya hingga tugas Anda terbengkalai', 'Melaporkan rekan itu ke atasan', 'Berpura-pura sibuk agar tidak dimintai tolong'],
      [`Atasan meminta ${nama} berkoordinasi dengan tim lain yang belum pernah bekerja sama. Anda …`, 'Menghubungi tim itu secara proaktif, menjelaskan tujuan, dan menyepakati pembagian tugas', 'Menunggu tim lain menghubungi Anda', 'Bekerja sendiri tanpa koordinasi', 'Menolak karena bukan tugas Anda', 'Mengirim pesan singkat tanpa tindak lanjut'],
    ],
    'Anti Radikalisme': [
      [`Di media sosial, ${nama} melihat ajakan yang menghasut kebencian terhadap kelompok lain. Sikap Anda …`, 'Tidak ikut menyebarkan, melaporkan konten itu, dan mengajak orang lain bersikap kritis terhadap informasi', 'Ikut membagikan karena banyak yang membagikan', 'Membalas dengan ujaran kebencian yang sama', 'Diam saja dan menganggap itu bukan urusan Anda', 'Mendukung ajakan itu secara diam-diam'],
      [`Seseorang di ${tempat} mengajak Anda bergabung dengan kelompok yang menolak Pancasila. Anda …`, 'Menolak dengan tegas dan tetap berpegang pada Pancasila serta melaporkan bila diperlukan', 'Ikut bergabung karena penasaran', 'Diam dan tidak menolak secara jelas', 'Mengajak teman lain ikut bergabung', 'Mendukung kelompok itu secara sembunyi-sembunyi'],
    ],
    'Profesionalisme': [
      [`Anda menemukan kesalahan pada laporan yang sudah hampir diserahkan di ${tempat}. Tenggatnya tinggal ${n} menit lagi. Anda …`, 'Segera memperbaiki kesalahan itu dan memberitahu atasan tentang perbaikan yang dilakukan', 'Membiarkan kesalahan itu karena tenggat sudah dekat', 'Menyerahkan laporan tanpa memeriksa lagi', 'Menyalahkan rekan yang membuat laporan', 'Menyembunyikan kesalahan itu'],
      [`${nama} ditugaskan mengerjakan hal di luar bidangnya di ${tempat}. Anda …`, 'Mempelajari hal itu dengan cepat, bertanya kepada yang ahli, dan mengerjakan dengan sungguh-sungguh', 'Menolak mentah-mentah tanpa alasan', 'Mengerjakan asal-asalan', 'Menyerahkan tugas itu tanpa izin', 'Mengeluh kepada semua rekan kerja'],
    ],
    'Sosial Budaya': [
      [`Di Desa ${desa}, ada tradisi gotong royong membersihkan lingkungan setiap bulan. Anda sebagai pendatang baru …`, 'Ikut serta dengan senang hati dan menghormati tradisi setempat', 'Tidak ikut karena merasa bukan kewajiban Anda', 'Mengkritik tradisi itu di depan warga', 'Ikut hanya jika ada imbalan', 'Menghindari warga desa'],
      [`Rekan kerja Anda merayakan hari besar keagamaannya di ${tempat}. Anda …`, 'Mengucapkan selamat dengan tulus dan menghormati perayaannya', 'Mengabaikan perayaan itu', 'Mengejek keyakinan rekan Anda', 'Melarang rekan merayakan di kantor', 'Membicarakan keburukan keyakinannya'],
    ],
    'Adaptasi TIK': [
      [`Kantor di ${tempat} beralih ke sistem digital dan ${nama} belum terbiasa. Anda …`, 'Mempelajari sistem baru itu secara aktif dan meminta bantuan rekan yang sudah bisa', 'Menolak menggunakan sistem baru', 'Tetap memakai cara lama secara diam-diam', 'Menyalahkan sistem baru itu', 'Meminta orang lain mengerjakan tugas digital Anda'],
      [`Data penting di komputer kantor hampir hilang karena tidak dicadangkan. Anda …`, 'Segera membuat cadangan, melaporkan kejadian itu, dan mengusulkan prosedur pencadangan rutin', 'Menyembunyikan kejadian itu', 'Menyalahkan rekan lain', 'Tidak melakukan apa-apa', 'Menghapus data lain agar tidak ketahuan'],
    ],
  }
  const list = scenarios[subtopik] || scenarios['Pelayanan Publik']
  const sc = list[(idx + pkgIdx + attempt) % list.length]
  soal = sc[0] + ` (Situasi ke-${n} di ${tempat}.)`
  // opts5: urutan [skor 5, 4, 3, 2, 1] sebelum diacak
  const ordered = [sc[1], sc[2], sc[3], sc[4], sc[5]]
  const skorMap = new Map(ordered.map((t, i) => [t, 5 - i]))
  const pilihan = shuffled(ordered, rng)
  const skor = pilihan.map((t) => skorMap.get(t))
  const kunci = pilihan.indexOf(sc[1])
  pembahasan = `Jawaban terbaik (skor 5) adalah “${sc[1]}” karena paling sesuai dengan nilai ${subtopik}: proaktif, jujur, dan mengutamakan kepentingan bersama. Pilihan lain berkurang nilainya karena pasif, merugikan orang lain, atau melanggar aturan.`
  return { soal, pilihan, kunci, pembahasan, skor }
}

// ---------- Bangun paket ----------
export const SUBTOPIC_PLAN = [
  ['TWK', 'Empat Konsensus', 16], ['TWK', 'Nasionalisme', 5], ['TWK', 'Integritas', 3], ['TWK', 'Bela Negara', 2], ['TWK', 'Bahasa Indonesia', 4],
  ['TIU', 'Silogisme', 4], ['TIU', 'Penalaran Induktif', 4], ['TIU', 'Analitis', 4], ['TIU', 'Deret Angka', 4], ['TIU', 'Berhitung', 4], ['TIU', 'Soal Cerita', 4], ['TIU', 'Perbandingan Kuantitatif', 3], ['TIU', 'Serial', 3], ['TIU', 'Penalaran Matriks', 3], ['TIU', 'Analogi', 2],
  ['TKP', 'Pelayanan Publik', 9], ['TKP', 'Jejaring Kerja', 7], ['TKP', 'Anti Radikalisme', 7], ['TKP', 'Profesionalisme', 8], ['TKP', 'Sosial Budaya', 7], ['TKP', 'Adaptasi TIK', 7],
]
export const PAKET_INFO = [
  { huruf: 'A', tingkat: 'Dasar', ket: 'Pengenalan langsung: hafalan, deret satu operasi, TKP yang jawaban terbaiknya langsung terlihat.' },
  { huruf: 'B', tingkat: 'Menengah', ket: 'Penalaran satu langkah, distraktor masuk akal.' },
  { huruf: 'C', tingkat: 'Menengah Atas', ket: 'Penalaran multi-langkah, dilema butuh pertimbangan.' },
  { huruf: 'D', tingkat: 'Sulit', ket: 'Analitis, TKP beda jawaban tipis.' },
  { huruf: 'E', tingkat: 'Tersulit', ket: 'HOTS: kombinasi beberapa konsep, dilema ambigu antar nilai.' },
  { huruf: 'F', tingkat: 'Campuran', ket: 'Paket latihan tambahan — campuran tingkat kesulitan, bank soal tahun 2024–2026.' },
  { huruf: 'G', tingkat: 'Campuran', ket: 'Paket latihan tambahan — campuran tingkat kesulitan, bank soal tahun 2024–2026.' },
]

export function buildPackage(pkgIdx, globalSeen) {
  const huruf = PAKET_INFO[pkgIdx].huruf
  const seen = globalSeen || new Set()
  const out = []
  let counter = 0
  for (const [kategori, subtopik, jumlah] of SUBTOPIC_PLAN) {
    for (let i = 0; i < jumlah; i++) {
      let attempt = 0, q = null, lastBase = null
      while (attempt < 40) {
        const rng = mulberry32(pkgIdx * 100000 + counter * 131 + attempt * 7919 + 17)
        const base = kategori === 'TWK' ? genTWK(pkgIdx, i, subtopik, rng, attempt)
          : kategori === 'TIU' ? genTIU(pkgIdx, i, subtopik, rng, attempt)
          : genTKP(pkgIdx, i, subtopik, rng, attempt)
        lastBase = base
        if (!seen.has(base.soal)) { q = base; seen.add(base.soal); break }
        attempt++
      }
      if (!q && lastBase) { q = { ...lastBase, soal: `Konteks latihan Paket ${huruf} nomor ${counter + 1}: ` + lastBase.soal }; seen.add(q.soal) }
      if (!q) continue
      // Tahun per soal (bukan global): 2024–2026, bergilir berdasarkan paket + urutan.
      const tahun = 2024 + ((pkgIdx * 7 + counter) % 3)
      const pembahasan = q.pembahasan && q.pembahasan.length >= 40 ? q.pembahasan : (q.pembahasan || '') + ' Pelajari kembali materi terkait di halaman Rumus & Materi Cepat sebelum mengerjakan soal sejenis.'
      out.push({
        id: `${huruf}-${counter + 1}`, paket: huruf, kategori, subtopik, tahun,
        soal: q.soal, pilihan: q.pilihan, kunci: q.kunci, pembahasan,
        ...(q.rumus ? { rumus: q.rumus } : {}),
        ...(q.figure ? { figure: q.figure } : {}),
        ...(q.skor ? { skor: q.skor } : {}),
      })
      counter++
    }
  }
  return out
}

const _globalSeen = new Set()
// Paket A–E dari bank repo; paket F–G dibuat oleh generator di bawah ini.
export const PACKAGES = [
  ...REPO_PACKAGES,
  ...PAKET_INFO.slice(5).map((p, i) => ({ ...p, soal: buildPackage(5 + i, _globalSeen) })),
]

// ---------- Latihan per subtopik (drill, 10 soal per subtopik) ----------
const ALL_SUBTOPICS = [...new Set(SUBTOPIC_PLAN.map((x) => x[1]))]
export function getDrill(subtopik) {
  const plan = SUBTOPIC_PLAN.find((x) => x[1] === subtopik)
  if (!plan) return []
  const kategori = plan[0]
  const seen = new Set(PACKAGES.flatMap((p) => p.soal.map((s) => s.soal)))
  const out = []
  for (let i = 0; i < 10; i++) {
    let attempt = 0, q = null, lastBase = null
    while (attempt < 40) {
      // Seed jauh dari paket (offset 900000) + rentang angka berbeda lewat attempt besar,
      // sehingga teks drill tidak sama dengan soal paket.
      const rng = mulberry32(900000 + i * 977 + attempt * 104729 + subtopik.length * 131)
      const base = kategori === 'TWK' ? genTWK(9, i + 40, subtopik, rng, attempt + 50)
        : kategori === 'TIU' ? genTIU(9, i + 40, subtopik, rng, attempt + 50)
        : genTKP(9, i + 40, subtopik, rng, attempt + 50)
      lastBase = base
      if (!seen.has(base.soal)) { q = base; seen.add(base.soal); break }
      attempt++
    }
    if (!q && lastBase) { q = { ...lastBase, soal: `Konteks latihan subtopik ${subtopik} nomor ${i + 1}: ` + lastBase.soal }; seen.add(q.soal) }
    if (!q) continue
    out.push({
      id: `DRILL-${subtopik}-${i + 1}`, paket: 'Drill', kategori, subtopik,
      tahun: 2025 + (i % 2), // drill: 2025–2026
      soal: q.soal, pilihan: q.pilihan, kunci: q.kunci, pembahasan: q.pembahasan,
      ...(q.rumus ? { rumus: q.rumus } : {}),
      ...(q.figure ? { figure: q.figure } : {}),
      ...(q.skor ? { skor: q.skor } : {}),
    })
  }
  return out
}
export const DRILL_SUBTOPICS = ALL_SUBTOPICS
export const TOTAL_SOAL = PACKAGES.reduce((a, p) => a + p.soal.length, 0) + ALL_SUBTOPICS.length * 10
export const TAHUN_BANK = [2024, 2025, 2026]
