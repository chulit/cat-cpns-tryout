import React, { useEffect, useMemo, useRef, useState } from 'react'
import { PACKAGES, getDrill, DRILL_SUBTOPICS, TOTAL_SOAL } from './data/questions.js'
import { RUMUS, MATERI_TWK, FORMASI_2026, PG, MAX_SCORE } from './data/materi.js'
import { register, login, logout, currentUser, loadFor, saveFor } from './lib/auth.js'

const MODES = {
  full: { label: 'SKD Penuh', menit: 100, ket: '110 soal • TWK 30 + TIU 35 + TKP 45' },
  TWK: { label: 'Latihan TWK', menit: 27, ket: '30 soal • 27 menit' },
  TIU: { label: 'Latihan TIU', menit: 32, ket: '35 soal • 32 menit' },
  TKP: { label: 'Latihan TKP', menit: 41, ket: '45 soal • 41 menit' },
  drill: { label: 'Latihan Subtopik', menit: 15, ket: '10 soal • 15 menit' },
}
function rumusById(id) { return RUMUS.find((r) => r.id === id) }
function fmtTime(sec) {
  const s = Math.max(0, sec); const m = Math.floor(s / 60); const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
}
function scoreOf(q, ans) {
  if (ans == null) return 0
  if (q.kategori === 'TKP') return q.skor ? q.skor[ans] || 0 : 0
  return ans === q.kunci ? 5 : 0
}
function computeResult(questions, answers, mode) {
  const per = { TWK: 0, TIU: 0, TKP: 0 }
  let benar = 0, dijawab = 0
  questions.forEach((q, i) => {
    const a = answers[i]
    if (a != null) dijawab++
    const s = scoreOf(q, a)
    per[q.kategori] += s
    if (q.kategori !== 'TKP' && a === q.kunci) benar++
  })
  const total = per.TWK + per.TIU + per.TKP
  // Vonis LULUS/TIDAK LULUS hanya bermakna untuk simulasi penuh 110 soal.
  // Latihan kategori/drill tidak mungkin memenuhi ketiga passing grade
  // (misal drill 10 soal TIU maks 50 < PG 80), jadi lulus = null: tanpa vonis.
  const lulus = mode === 'full' ? (per.TWK >= PG.TWK && per.TIU >= PG.TIU && per.TKP >= PG.TKP) : null
  return { per, total, benar, dijawab, lulus }
}

/* --- Peta Transit: the signature move ---
   Three lines, one destination. TWK scarlet, TIU cobalt, TKP amber, green
   for the pass terminus. Lines bend only at 45° and 90°. */
const LINES = {
  TWK: { color: '#e03131', dark: '#ff5a5a', soal: 30 },
  TIU: { color: '#2e6be6', dark: '#5b9bff', soal: 35 },
  TKP: { color: '#e69a00', dark: '#ffb020', soal: 45 },
}
const LINE_ORDER = ['TWK', 'TIU', 'TKP']
/* Network map: three lines converge through one interchange into a shared
   trunk to the terminus. Stations are packages/sections; the terminus is LULUS. */
function JourneyMap({ done = false, lulus = null }) {
  const routes = {
    TWK: { d: 'M20,50 H280 L320,88 H690', stations: [[70, 50], [150, 50], [230, 50], [410, 88], [500, 88], [590, 88]] },
    TIU: { d: 'M20,100 H690', stations: [[70, 100], [150, 100], [230, 100], [410, 100], [500, 100], [590, 100]] },
    TKP: { d: 'M20,150 H280 L320,112 H690', stations: [[70, 150], [150, 150], [230, 150], [410, 112], [500, 112], [590, 112]] },
  }
  return (
    <svg viewBox="0 0 720 200" role="img" aria-label="Peta perjalanan SKD: tiga jalur TWK, TIU, dan TKP menuju LULUS">
      <text x="20" y="18" fill="#a9bcd6" fontSize="11" fontWeight="700" letterSpacing="2">PETA PERJALANAN SKD</text>
      {lulus === true && <g className="terminus-pop"><rect x="560" y="2" width="140" height="24" rx="12" fill="#34d17b" /><text x="630" y="18" textAnchor="middle" fill="#071426" fontSize="12" fontWeight="800">TERMINUS: LULUS</text></g>}
      {lulus === false && <g className="terminus-pop"><rect x="540" y="2" width="160" height="24" rx="12" fill="#ff5a5a" /><text x="620" y="18" textAnchor="middle" fill="#071426" fontSize="12" fontWeight="800">TERMINUS: TIDAK LULUS</text></g>}
      {LINE_ORDER.map((k) => (
        <path key={k} d={routes[k].d} fill="none" stroke={LINES[k].dark} strokeWidth="6" strokeLinecap="round" />
      ))}
      {LINE_ORDER.map((k) => routes[k].stations.map(([x, y], i) => (
        <circle key={`${k}${i}`} cx={x} cy={y} r="6" fill={done ? LINES[k].dark : '#10294f'} stroke="#fff" strokeWidth="2" />
      )))}
      <circle cx="320" cy="100" r="13" fill="#fff" stroke="#0b1d3a" strokeWidth="3" />
      <circle cx="320" cy="100" r="5" fill="#0b1d3a" />
      {LINE_ORDER.map((k) => (
        <g key={`${k}-end`}>
          <circle cx="690" cy={k === 'TWK' ? 88 : k === 'TIU' ? 100 : 112} r="9" fill="#34d17b" stroke="#fff" strokeWidth="2" />
        </g>
      ))}
      <text x="20" y="38" fill="#fff" fontSize="12" fontWeight="700">TWK • 30</text>
      <text x="20" y="88" fill="#fff" fontSize="12" fontWeight="700">TIU • 35</text>
      <text x="20" y="138" fill="#fff" fontSize="12" fontWeight="700">TKP • 45</text>
      <text x="330" y="82" fill="#a9bcd6" fontSize="11" fontWeight="700">STASIUN PAKET</text>
      <circle cx="628" cy="192" r="5" fill="#34d17b" />
      <text x="640" y="196" fill="#34d17b" fontSize="11" fontWeight="700">LULUS</text>
    </svg>
  )
}
/* Live trace above the exam: ONE straight line, three coloured segments
   (TWK 30 / TIU 35 / TKP 45) joined end to end on the same axis — no elbows,
   no floating dots. Segments light up only as far as the marker has travelled. */
const TRACE_POINTS = [[8, 28], [592, 28]]
const TRACE_X0 = 8
const TRACE_W = 584
const TRACE_B1 = TRACE_X0 + (TRACE_W * 30) / 110
const TRACE_B2 = TRACE_X0 + (TRACE_W * 65) / 110
function pointAlongTrace(t) {
  let total = 0
  const segs = []
  for (let i = 0; i < TRACE_POINTS.length - 1; i++) {
    const [x1, y1] = TRACE_POINTS[i]; const [x2, y2] = TRACE_POINTS[i + 1]
    const len = Math.hypot(x2 - x1, y2 - y1)
    segs.push({ x1, y1, x2, y2, len, start: total }); total += len
  }
  const d = Math.max(0, Math.min(1, t)) * total
  const s = segs.find((sg) => d <= sg.start + sg.len) || segs[segs.length - 1]
  const f = (d - s.start) / s.len
  return [s.x1 + (s.x2 - s.x1) * f, s.y1 + (s.y2 - s.y1) * f]
}
function ExamTrace({ exam }) {
  const progress = exam.questions.length ? exam.current / exam.questions.length : 0
  const [mx, my] = pointAlongTrace(progress)
  const cat = exam.questions[exam.current]?.kategori || 'TWK'
  const litX = TRACE_X0 + progress * TRACE_W
  const segs = [
    { x1: TRACE_X0, x2: TRACE_B1, color: '#ff5a5a' },
    { x1: TRACE_B1, x2: TRACE_B2, color: '#5b9bff' },
    { x1: TRACE_B2, x2: TRACE_X0 + TRACE_W, color: '#ffb020' },
  ]
  return (
    <div className="exam-trace" aria-label={`Jalur ${cat}: soal ${exam.current + 1} dari ${exam.questions.length}`}>
      <svg viewBox="0 0 600 44" role="img" aria-label="Jejak jalur ujian">
        <text className="trace-terminus" x="592" y="10" textAnchor="end" fill="#34d17b" fontSize="11" fontWeight="800">TERMINUS: LULUS</text>
        <line x1={TRACE_X0} y1="28" x2={TRACE_X0 + TRACE_W} y2="28" stroke="#24406e" strokeWidth="6" strokeLinecap="round" />
        {segs.map((s) => {
          const end = Math.min(s.x2, Math.max(s.x1, litX))
          return end > s.x1 ? <line key={s.color} x1={s.x1} y1="28" x2={end} y2="28" stroke={s.color} strokeWidth="6" strokeLinecap="round" /> : null
        })}
        <circle cx={TRACE_B1} cy="28" r="7" fill="#fff" stroke="#0b1d3a" strokeWidth="2" />
        <circle cx={TRACE_B2} cy="28" r="7" fill="#fff" stroke="#0b1d3a" strokeWidth="2" />
        <circle cx={mx} cy={my} r="9" fill="#fff" stroke="#0b1d3a" strokeWidth="3" />
        <circle cx={mx} cy={my} r="4" fill={LINES[cat].dark} />
      </svg>
      <div className="trace-labels">
        <span style={{ left: '15%', color: '#ff5a5a' }}>TWK • 30</span>
        <span style={{ left: '43%', color: '#5b9bff' }}>TIU • 35</span>
        <span style={{ left: '79%', color: '#ffb020' }}>TKP • 45</span>
      </div>
    </div>
  )
}

// Satu sel gambar figural. Format repo: {s, f, r, d} (s = arrow/triangle/star/
// circle/diamond/square/plus, f = black/white, r = rotasi derajat, d = jumlah titik).
// Format lama (paket F–G/drill): {shape, fill, dots} dengan nama Indonesia.
const SHAPE_MAP = { Lingkaran: 'circle', Segitiga: 'triangle', Kotak: 'square', Bintang: 'star' }
function normCell(c) {
  if (!c || typeof c !== 'object') return null
  if (c.s) return { s: c.s, f: c.f || 'black', r: c.r || 0, d: c.d || 0 }
  return { s: SHAPE_MAP[c.shape] || 'square', f: c.fill === 'putih' ? 'white' : 'black', r: 0, d: c.dots || 0 }
}
function FigCell({ cell, size = 52 }) {
  const c = normCell(cell)
  if (!c) return null
  const fill = c.f === 'black' ? '#1f2430' : '#fff'
  const stroke = '#1f2430'
  const shapes = {
    circle: <circle cx="25" cy="25" r="15" fill={fill} stroke={stroke} strokeWidth="2" />,
    square: <rect x="10" y="10" width="30" height="30" fill={fill} stroke={stroke} strokeWidth="2" />,
    triangle: <polygon points="25,9 41,39 9,39" fill={fill} stroke={stroke} strokeWidth="2" />,
    diamond: <polygon points="25,8 42,25 25,42 8,25" fill={fill} stroke={stroke} strokeWidth="2" />,
    star: <polygon points="25,7 30,19 43,19 33,27 37,40 25,32 13,40 17,27 7,19 20,19" fill={fill} stroke={stroke} strokeWidth="2" />,
    arrow: <polygon points="25,6 33,20 28,20 28,42 22,42 22,20 17,20" fill={fill} stroke={stroke} strokeWidth="2" />,
    plus: <polygon points="21,8 29,8 29,21 42,21 42,29 29,29 29,42 21,42 21,29 8,29 8,21 21,21" fill={fill} stroke={stroke} strokeWidth="2" />,
  }
  const dots = [[40, 10], [10, 40], [40, 40]]
  return (
    <svg className="fig-cell" width={size} height={size} viewBox="0 0 50 50" role="img" aria-label={`${c.s} ${c.f === 'black' ? 'hitam' : 'putih'}`}>
      <g transform={`rotate(${c.r} 25 25)`}>{shapes[c.s] || shapes.square}</g>
      {dots.slice(0, c.d).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill="#0b1d3a" />)}
    </svg>
  )
}
function QCell() {
  return <svg className="fig-cell fig-q" width="52" height="52" viewBox="0 0 50 50" role="img" aria-label="yang dicari"><text x="25" y="33" textAnchor="middle" fontSize="26" fontWeight="700" fill="#44546e">?</text></svg>
}
function FigureSVG({ figure }) {
  if (!figure) return null
  if (figure.kind === 'analogy') {
    return (
      <div className="fig-ana">
        <div className="fig-row"><span className="fig-label">A</span><FigCell cell={figure.a} /><span className="fig-arrow">→</span><span className="fig-label">B</span><FigCell cell={figure.b} /></div>
        <div className="fig-row"><span className="fig-label">C</span><FigCell cell={figure.c} /><span className="fig-arrow">→</span><span className="fig-label">?</span><QCell /></div>
      </div>
    )
  }
  if (figure.kind === 'matrix') {
    return (
      <div className="fig-matrix">
        {figure.cells.map((row, ri) => (
          <div key={ri} className="fig-row">
            {row.map((c, ci) => (c === '?' ? <QCell key={ci} /> : <FigCell key={ci} cell={c} />))}
          </div>
        ))}
      </div>
    )
  }
  // seq (repo) atau serial (lama): deret sel + kotak "?" di ujung.
  const cells = figure.cells || []
  const hasQ = cells[cells.length - 1] === '?'
  return (
    <div className="fig">
      {cells.map((c, i) => (c === '?' ? <QCell key={i} /> : <FigCell key={i} cell={c} />))}
      {!hasQ && <QCell />}
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(() => currentUser())
  const [screen, setScreen] = useState('home')
  const [paket, setPaket] = useState(() => (user ? loadFor(user.email, 'paket', 'A') : 'A'))
  const [mode, setMode] = useState('full')
  const [drillSub, setDrillSub] = useState(DRILL_SUBTOPICS[0])
  const [menuOpen, setMenuOpen] = useState(false)
  const [exam, setExam] = useState(null)
  const [confirmStart, setConfirmStart] = useState(null)
  const [result, setResult] = useState(null)
  const [review, setReview] = useState(null)
  const [now, setNow] = useState(Date.now())
  const [resume, setResume] = useState(null)

  useEffect(() => {
    if (user) setResume(loadFor(user.email, 'progress', null))
    else setResume(null)
  }, [user, screen])

  function go(s) { setScreen(s); setMenuOpen(false); window.scrollTo(0, 0) }
  function pickPaket(h) {
    setPaket(h)
    if (user) saveFor(user.email, 'paket', h)
  }
  function needLogin() {
    if (!user) { go('auth'); return true }
    return false
  }
  // Jaminan: satu sesi tidak boleh berisi soal yang sama dua kali.
  // Kunci = teks soal + gambar (soal figural dengan teks sama tapi gambar
  // beda itu soal yang berbeda). Data hari ini sudah bersih (audit: 0 duplikat
  // di semua paket, kategori, dan drill); penjaga ini supaya duplikat tidak
  // bisa lolos diam-diam kalau bank soal berubah di kemudian hari.
  function dedupeQuestions(qs) {
    const seen = new Set()
    const out = []
    for (const q of qs) {
      const k = q.soal + (q.figure ? ' |FIG:' + JSON.stringify(q.figure) : '')
      if (seen.has(k)) { console.warn('Soal berulang dihapus dari sesi:', q.id, q.soal.slice(0, 60)); continue }
      seen.add(k)
      out.push(q)
    }
    return out
  }
  function questionsFor(m, p, drill) {
    const pkg = PACKAGES.find((x) => x.huruf === p) || PACKAGES[0]
    if (m === 'full') return dedupeQuestions(pkg.soal)
    if (m === 'drill') return dedupeQuestions(getDrill(drill))
    return dedupeQuestions(pkg.soal.filter((q) => q.kategori === m))
  }
  function askStart(m, p, drill) {
    if (needLogin()) return
    setConfirmStart({ m, p, drill: drill || null })
  }
  function startExam(m, p, drill, timed = true, customMinutes = null) {
    if (needLogin()) return
    const qs = questionsFor(m, p, drill)
    const minutes = customMinutes || MODES[m].menit
    const baseLabel = m === 'drill' ? `${MODES[m].label} • ${drill}` : `${MODES[m].label} • Paket ${p}`
    const label = timed
      ? (customMinutes && customMinutes !== MODES[m].menit ? `${baseLabel} • ${customMinutes} mnt` : baseLabel)
      : `${baseLabel} • Tanpa timer`
    const ex = {
      id: `${m}-${p}-${Date.now()}`, mode: m, paket: p, drill: drill || null,
      label,
      questions: qs, answers: {}, flags: [], current: 0,
      timed, startedAt: Date.now(),
      endsAt: timed ? Date.now() + minutes * 60 * 1000 : null, totalMenit: timed ? minutes : null,
    }
    setExam(ex)
    saveFor(user.email, 'progress', ex)
    setResult(null); setReview(null); setConfirmStart(null)
    go('exam')
  }
  function resumeExam() {
    if (!resume) return
    setExam(resume); go('exam')
  }
  function saveProgress(ex) { if (user) saveFor(user.email, 'progress', ex) }
  function submitExam(ex) {
    const res = computeResult(ex.questions, ex.answers, ex.mode)
    const rec = {
      id: ex.id, tanggal: new Date().toISOString(), mode: ex.label, modeKey: ex.mode, paket: ex.paket,
      twk: res.per.TWK, tiu: res.per.TIU, tkp: res.per.TKP, total: res.total,
      dijawab: res.dijawab, jumlah: ex.questions.length, lulus: res.lulus,
      answers: ex.answers, drill: ex.drill || null,
    }
    const hist = loadFor(user.email, 'history', [])
    saveFor(user.email, 'history', [rec, ...hist].slice(0, 20))
    saveFor(user.email, 'lastResult', rec)
    saveFor(user.email, 'progress', null)
    setResume(null)
    setResult({ ...res, rec, questions: ex.questions, answers: ex.answers, flags: ex.flags })
    setReview({ questions: ex.questions, answers: ex.answers, flags: ex.flags, label: ex.label })
    setExam(null)
    go('result')
  }
  // Buka lagi pembahasan sebuah hasil lama dari riwayat. Soal tiap
  // (mode, paket, subtopik) itu tetap (tidak diacak per ujian), jadi cukup
  // simpan jawaban user; soalnya dibangun ulang dari bank soal.
  function openHistoryReview(h) {
    if (!h.answers) return
    const qs = questionsFor(h.modeKey || 'full', h.paket, h.drill)
    setReview({ questions: qs, answers: h.answers, flags: [], label: h.mode })
    go('review')
  }

  // Timer tick saat ujian
  useEffect(() => {
    if (screen !== 'exam' || !exam) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [screen, exam])
  useEffect(() => {
    if (screen === 'exam' && exam && exam.timed !== false && now >= exam.endsAt) submitExam(exam)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now])

  // Hasil lama: vonis TIDAK LULUS untuk latihan/drill itu palsu (dulu semua
  // mode dinilai lawan passing grade penuh). Untuk mode non-penuh tampilkan '—'.
  const history = user ? loadFor(user.email, 'history', []).map((h) => {
    const isFull = h.modeKey ? h.modeKey === 'full' : h.mode.includes('SKD Penuh')
    return isFull ? h : { ...h, lulus: null }
  }) : []
  const pkgObj = PACKAGES.find((x) => x.huruf === paket) || PACKAGES[0]

  return (
    <div>
      <header className="topbar">
        <div className="topbar-in">
          <div className="logo" onClick={() => go('home')}><span className="dots" aria-hidden="true"><i /><i /><i /></span>CAT CPNS</div>
          <nav className="nav">
            <button className={screen === 'home' ? 'active' : ''} onClick={() => go('home')}>Beranda</button>
            <button className={screen === 'formasi' ? 'active' : ''} onClick={() => go('formasi')}>Formasi CPNS</button>
            <button className={screen === 'rumus' ? 'active' : ''} onClick={() => go('rumus')}>Rumus &amp; Materi</button>
            <button onClick={() => { if (needLogin()) return; const r = loadFor(user.email, 'lastResult', null); if (r && review) go('review'); else if (r) go('history'); else go('history') }}>Pembahasan</button>
            <button className={screen === 'history' ? 'active' : ''} onClick={() => { if (needLogin()) return; go('history') }}>Riwayat Saya</button>
          </nav>
          <div className="top-right">
            {exam && screen !== 'exam' && <span className="mode-chip">Ujian berjalan</span>}
            {user ? (<><span className="mode-chip">Halo, {user.name}</span><button className="btn ghost small" onClick={() => { logout(); setUser(null); go('home') }}>Keluar</button></>) : (<><button className="btn ghost small" onClick={() => go('auth')}>Masuk</button><button className="btn small" onClick={() => go('auth')}>Buat Akun</button></>)}
            <button className={`hamb ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}><span /><span /><span /></button>
          </div>
        </div>
        <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
          <button onClick={() => go('home')}>Beranda</button>
          <button onClick={() => go('formasi')}>Formasi CPNS</button>
          <button onClick={() => go('rumus')}>Rumus &amp; Materi</button>
          <button onClick={() => { if (needLogin()) return; go('history') }}>Pembahasan &amp; Riwayat Saya</button>
          {user && <button onClick={() => { logout(); setUser(null); go('home') }}>Keluar ({user.name})</button>}
        </div>
      </header>

      <main className="screen" key={screen}>
      {screen === 'home' && (
        <>
        <HomeScreen user={user} paket={paket} pickPaket={pickPaket} mode={mode} setMode={setMode} drillSub={drillSub} setDrillSub={setDrillSub} pkgObj={pkgObj} resume={resume} resumeExam={resumeExam} startExam={askStart} go={go} history={history} onReview={openHistoryReview} />
        {confirmStart && (
          <div className="modal-backdrop" onClick={() => setConfirmStart(null)}>
            <div className="card modal" role="dialog" aria-modal="true" aria-label="Konfirmasi mulai ujian" onClick={(e) => e.stopPropagation()}>
              <h2 style={{ marginTop: 0 }}>Mulai {MODES[confirmStart.m].label}?</h2>
              <p className="muted">{confirmStart.m === 'drill' ? `Latihan subtopik: ${confirmStart.drill}` : `Paket ${confirmStart.p} • ${questionsFor(confirmStart.m, confirmStart.p, confirmStart.drill).length} soal`} • {confirmStart.m === 'full' ? 'Timer resmi 100 menit, atau 110 menit buat latihan lebih santai.' : `${MODES[confirmStart.m].menit} menit kalau pakai timer.`}</p>
              <p className="muted">Pilih dulu cara mengerjakannya:</p>
              {confirmStart.m === 'full' ? (
                <>
                  <button className="btn block" style={{ marginBottom: 10 }} onClick={() => startExam(confirmStart.m, confirmStart.p, confirmStart.drill, true, 100)}>Dengan timer — 100 menit, sesuai aturan resmi</button>
                  <button className="btn block" style={{ marginBottom: 10 }} onClick={() => startExam(confirmStart.m, confirmStart.p, confirmStart.drill, true, 110)}>Dengan timer — 110 menit, tambahan 10 menit</button>
                </>
              ) : (
                <button className="btn block" style={{ marginBottom: 10 }} onClick={() => startExam(confirmStart.m, confirmStart.p, confirmStart.drill, true)}>Dengan timer — {MODES[confirmStart.m].menit} menit, seperti ujian asli</button>
              )}
              <button className="btn ghost block" style={{ marginBottom: 10 }} onClick={() => startExam(confirmStart.m, confirmStart.p, confirmStart.drill, false)}>Tanpa timer — latihan santai, tanpa batas waktu</button>
              <button className="btn ghost block" onClick={() => setConfirmStart(null)}>Batal</button>
            </div>
          </div>
        )}
        </>
      )}
      {screen === 'auth' && <AuthScreen setUser={setUser} go={go} />}
      {screen === 'exam' && exam && <ExamScreen exam={exam} setExam={setExam} saveProgress={saveProgress} submitExam={submitExam} now={now} />}
      {screen === 'result' && result && <ResultScreen result={result} go={go} setReview={setReview} review={review} />}
      {screen === 'review' && review && <ReviewScreen review={review} go={go} />}
      {screen === 'history' && <HistoryScreen history={history} go={go} user={user} onReview={openHistoryReview} />}
      {screen === 'rumus' && <RumusScreen />}
      {screen === 'formasi' && <FormasiScreen go={go} />}
      </main>

      <footer>
        <div className="wrap">
          <b>CAT CPNS</b>
          <p>LATIHAN / SIMULASI. Soal dibuat original mengikuti kisi-kisi resmi — bukan soal CPNS asli dan bukan bocoran. Tidak berafiliasi dengan BKN, KemenPANRB, atau panitia seleksi mana pun.</p>
          <p>Akun tersimpan lokal di browser Anda (localStorage). Password di-hash SHA-256 sebelum disimpan. Jangan memakai ulang password akun penting di sini.</p>
        </div>
      </footer>
    </div>
  )
}

function HomeScreen({ user, paket, pickPaket, mode, setMode, drillSub, setDrillSub, pkgObj, resume, resumeExam, startExam, go, history, onReview }) {
  return (
    <div>
      <section className="hero"><div className="wrap">
        <h1>Latihan SKD seperti ujian asli. <span className="twk">TWK</span> <span className="tiu">TIU</span> <span className="tkp">TKP</span> — 110 soal, timer 100 atau 110 menit, langsung tahu lulus atau tidak.</h1>
        <p>Simulasi Computer Assisted Test (CAT) Seleksi Kompetensi Dasar: tiga jalur, satu tujuan. Pilih dengan timer seperti ujian asli, atau tanpa timer untuk latihan santai. Navigasi soal, tandai ragu-ragu, hasil dibanding passing grade, plus pembahasan tiap soal.</p>
        <div className="hero-cta">
          {user ? <button className="btn" onClick={() => startExam(mode, paket, drillSub)}>Mulai {MODES[mode].label}</button> : <button className="btn" onClick={() => go('auth')}>Buat Akun &amp; Mulai Latihan</button>}
          <button className="btn ghost" onClick={() => go('rumus')}>Lihat Rumus &amp; Materi</button>
        </div>
        <div className="map-card">
          <JourneyMap />
          <div className="map-legend">
            <span className="twk"><i />TWK — 30 soal</span>
            <span className="tiu"><i />TIU — 35 soal</span>
            <span className="tkp"><i />TKP — 45 soal</span>
            <span className="pass"><i />LULUS — ketiga jalur di atas passing grade</span>
          </div>
        </div>
      </div></section>
      <div className="wrap">
        <div className="timetable" role="table" aria-label="Papan jadwal SKD">
          <div><b>{TOTAL_SOAL}</b><span>soal di bank soal</span></div>
          <div><b>7</b><span>paket soal (A–G)</span></div>
          <div><b>110</b><span>soal per simulasi penuh</span></div>
          <div><b>100/110 mnt</b><span>timer SKD penuh (pilih)</span></div>
        </div>

        {resume && user && (
          <div className="card resume-card">
            <h2>Lanjutkan simulasi Anda</h2>
            <p className="muted">{resume.label} — progress tersimpan otomatis. {resume.timed === false ? 'Tanpa timer — lanjutkan kapan saja.' : 'Sisa waktu berjalan dari timer saat Anda berhenti.'}</p>
            <button className="btn" onClick={resumeExam}>Lanjutkan Ujian</button>
          </div>
        )}

        <div className="card">
          <h2>Cara mengerjakan</h2>
          <ol className="muted" style={{ lineHeight: 1.9 }}>
            <li><b>Buat akun / masuk</b> — soal hanya muncul setelah login.</li>
            <li><b>Pilih paket</b> A–G dan mode: SKD Penuh atau latihan per kategori / subtopik.</li>
            <li><b>Pilih dengan timer atau tanpa timer</b> — timer seperti ujian asli, tanpa timer untuk latihan santai. Klik jawaban, tandai ragu-ragu, pindah soal lewat palet nomor.</li>
            <li><b>Selesai</b> — lihat skor TWK/TIU/TKP dibanding passing grade (simulasi penuh), lalu pelajari Pembahasan. Pembahasan tiap hasil tersimpan di Riwayat dan bisa dibuka lagi kapan saja.</li>
          </ol>
          <div className="notice"><b>LATIHAN / SIMULASI.</b> Soal dibuat original mengikuti kisi-kisi resmi — bukan soal CPNS asli dan bukan bocoran. Tidak berafiliasi dengan BKN, KemenPANRB, atau panitia seleksi mana pun.</div>
        </div>

        <div className="card">
          <h2>Paket soal — {pkgObj.huruf} • {pkgObj.tingkat}</h2>
          <p className="muted">{pkgObj.ket} Masing-masing paket berisi 110 soal berbeda (TWK 30 + TIU 35 + TKP 45). Paket A–E memakai bank soal latihan TA 2026 dari github.com/nurhidayat1234/cat-cpns; paket F–G soal original tambahan.</p>
          <div className="paket-grid">
            {PACKAGES.map((p) => (
              <button key={p.huruf} className={`paket ${paket === p.huruf ? 'sel' : ''}`} onClick={() => pickPaket(p.huruf)}>
                <b>Paket {p.huruf}</b><span>{p.tingkat}</span><span>110 soal</span>
              </button>
            ))}
          </div>
          <h3>Pilih mode</h3>
          <div className="mode-list">
            {Object.entries(MODES).filter(([k]) => k !== 'drill').map(([k, m]) => (
              <div key={k} className={`mode-row ${mode === k ? 'sel' : ''}`}>
                <span className="line-dot" style={{ background: k === 'TWK' ? LINES.TWK.color : k === 'TIU' ? LINES.TIU.color : k === 'TKP' ? LINES.TKP.color : '#1e7a46' }} aria-hidden="true" />
                <div><b>{m.label}</b><span>{m.ket} • {k === 'full' ? '100/110' : m.menit} menit</span></div>
                <button className="btn small" onClick={() => { setMode(k); startExam(k, paket, drillSub) }}>{user ? 'Mulai' : 'Masuk dulu'}</button>
              </div>
            ))}
          </div>
          <h3>Latihan per subtopik (10 soal, 15 menit)</h3>
          <div className="field"><label>Pilih subtopik</label>
            <select value={drillSub} onChange={(e) => setDrillSub(e.target.value)}>
              {DRILL_SUBTOPICS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <button className="btn" onClick={() => { setMode('drill'); startExam('drill', paket, drillSub) }}>{user ? `Mulai Latihan: ${drillSub}` : 'Masuk dulu untuk mulai'}</button>
          {!user && <p className="muted" style={{ marginTop: 10 }}>Tamu hanya bisa melihat beranda. Buat akun gratis untuk mengerjakan tes, menyimpan hasil, dan melihat pembahasan.</p>}
        </div>

        <div className="card">
          <h2>Format ujian yang ditiru</h2>
          <table className="table"><thead><tr><th>Kategori</th><th>Soal</th><th>Skor maks.</th><th>Passing grade</th></tr></thead>
            <tbody>
              <tr><td>TWK — Tes Wawasan Kebangsaan</td><td>30</td><td>150</td><td>65</td></tr>
              <tr><td>TIU — Tes Intelegensia Umum</td><td>35</td><td>175</td><td>80</td></tr>
              <tr><td>TKP — Tes Karakteristik Pribadi</td><td>45</td><td>225</td><td>166</td></tr>
              <tr><td><b>Total SKD</b></td><td><b>110</b></td><td><b>550</b></td><td><b>Lulus jika ketiga kategori di atas PG</b></td></tr>
            </tbody></table>
          <p className="muted">TWK/TIU: jawaban benar 5, salah 0. TKP: tiap opsi bernilai 1–5, jawaban paling tepat bernilai 5. Waktu habis = otomatis selesai.</p>
        </div>

        {user && history.length > 0 && (
          <div className="card"><h2>Riwayat Saya — {history.length} hasil terakhir</h2>
            <div className="table-scroll"><table className="table"><thead><tr><th>Tanggal</th><th>Mode</th><th>Total</th><th>Status</th><th>Pembahasan</th></tr></thead>
              <tbody>{history.slice(0, 5).map((h) => (
                <tr key={h.id}><td>{new Date(h.tanggal).toLocaleDateString('id-ID')}</td><td>{h.mode}</td><td>{h.total}</td><td>{h.lulus == null ? '—' : h.lulus ? 'LULUS' : 'TIDAK LULUS'}</td><td><button className="btn ghost small" disabled={!h.answers} onClick={() => onReview(h)}>Lihat</button></td></tr>
              ))}</tbody></table></div>
            <p className="muted" style={{ marginTop: 10 }}>Tombol Lihat yang aktif hanya untuk hasil setelah update ini — pembahasan hasil lama tidak tersimpan, hanya skornya.</p>
            <button className="btn ghost small" onClick={() => go('history')}>Lihat semua riwayat</button>
          </div>
        )}

        <div className="card timetable-card">
          <h2>Formasi CPNS 2026 — ringkas</h2>
          <p className="muted">Total 154.052 formasi. Pendaftaran 27 November–21 Desember 2026, SKD 2–21 Februari 2027, SKB CAT 30 Maret–6 April 2027. Kehutanan 70.000, dosen &amp; tenaga kependidikan 26.614, tenaga kesehatan 13.362.</p>
          <button className="btn dark small" onClick={() => go('formasi')}>Lihat info formasi</button>
        </div>

        <div className="card">
          <h2>Pertanyaan yang sering ditanya</h2>
          <h3>Apakah soal di sini soal CPNS asli?</h3><p className="muted">Bukan. Semua soal dibuat original mengikuti kisi-kisi resmi. Ini latihan, bukan bocoran.</p>
          <h3>Apakah saya harus login?</h3><p className="muted">Ya, untuk mengerjakan tes, menyimpan hasil, dan melihat pembahasan. Akun tersimpan lokal di browser Anda.</p>
          <h3>Bagaimana kalau halaman tertutup saat ujian?</h3><p className="muted">Progress tersimpan otomatis. Masuk lagi dengan akun yang sama, lalu pilih “Lanjutkan Ujian” di beranda.</p>
          <h3>Berapa passing grade-nya?</h3><p className="muted">TWK 65, TIU 80, TKP 166 — berlaku untuk simulasi SKD Penuh 110 soal. Lulus hanya jika ketiga kategori mencapai passing grade masing-masing. Latihan per kategori dan drill subtopik tidak dinilai lulus/tidak lulus.</p>
        </div>
      </div>
    </div>
  )
}

function AuthScreen({ setUser, go }) {
  const [tab, setTab] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true)
    const r = tab === 'login' ? await login(email, password) : await register(name, email, password)
    setBusy(false)
    if (!r.ok) { setError(r.error); return }
    setUser(r.user); go('home')
  }
  return (
    <div className="wrap"><div className="auth-box card">
      <h2>{tab === 'login' ? 'Masuk' : 'Buat Akun'}</h2>
      <p className="muted">Soal hanya muncul setelah login. Hasil, riwayat, dan progress disimpan per akun di browser ini.</p>
      <div className="filter-row">
        <button className={tab === 'login' ? 'on' : ''} onClick={() => setTab('login')}>Masuk</button>
        <button className={tab === 'register' ? 'on' : ''} onClick={() => setTab('register')}>Buat Akun</button>
      </div>
      {error && <div className="error">{error}</div>}
      <form onSubmit={submit}>
        {tab === 'register' && <div className="field"><label>Nama lengkap</label><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Anda" /></div>}
        <div className="field"><label>Email</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" /></div>
        <div className="field"><label>Password (min. 6 karakter)</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" /></div>
        <button className="btn block" disabled={busy}>{busy ? 'Memproses…' : tab === 'login' ? 'Masuk' : 'Buat Akun'}</button>
      </form>
      <p className="muted" style={{ fontSize: 13, marginTop: 14 }}>Password di-hash SHA-256 di browser sebelum disimpan. Sesi berlaku 7 hari. Ini akun lokal, bukan keamanan tingkat produksi — jangan pakai ulang password akun penting.</p>
    </div></div>
  )
}

function ExamScreen({ exam, setExam, saveProgress, submitExam, now }) {
  const q = exam.questions[exam.current]
  const timed = exam.timed !== false
  const remaining = timed ? Math.max(0, Math.floor((exam.endsAt - now) / 1000)) : 0
  const elapsed = timed ? 0 : Math.max(0, Math.floor((now - (exam.startedAt || now)) / 1000))
  function update(patch) {
    const next = { ...exam, ...patch }
    setExam(next); saveProgress(next)
  }
  function answer(i) {
    update({ answers: { ...exam.answers, [exam.current]: i } })
  }
  function toggleFlag() {
    const flags = exam.flags.includes(exam.current) ? exam.flags.filter((x) => x !== exam.current) : [...exam.flags, exam.current]
    update({ flags })
  }
  const [dir, setDir] = useState(0)
  function goTo(i) {
    setDir(i >= exam.current ? 1 : -1)
    update({ current: i })
  }
  const letters = ['A', 'B', 'C', 'D', 'E']
  return (
    <div className="wrap" style={{ paddingTop: 20 }}>
      <ExamTrace exam={exam} />
      <div className="exam">
        <div className="exam-card">
          <div className="qmeta">
            <span className="chip">{exam.label}</span>
            <span className={`chip ${q.kategori.toLowerCase()}`}>{q.kategori} • {q.subtopik}</span>
            <span className="chip">Soal {exam.current + 1} dari {exam.questions.length}</span>
            {timed
              ? <span className={`timer ${remaining > 600 ? 'ok' : ''}`} style={{ marginLeft: 'auto' }}>Sisa waktu {fmtTime(remaining)}</span>
              : <span className="timer ok" style={{ marginLeft: 'auto' }}>Tanpa timer • {fmtTime(elapsed)}</span>}
          </div>
          <div key={exam.current} className={dir >= 0 ? 'q-slide-fwd' : 'q-slide-back'}>
          <h2 style={{ fontSize: 18, lineHeight: 1.6, whiteSpace: 'pre-line' }}>{q.soal}</h2>
          {q.figure && <FigureSVG figure={q.figure} />}
          {q.pilihan.map((opt, i) => (
            <button key={i} className={`opt ${exam.answers[exam.current] === i ? 'sel' : ''}`} onClick={() => answer(i)}>
              <span className="opt-letter">{letters[i]}.</span>
              {q.pilihanFigural ? <span className="opt-fig"><FigCell cell={opt} size={44} /></span> : opt}
              {q.kategori === 'TKP' && exam.answers[exam.current] === i && <span className="chip tkp" style={{ marginLeft: 8 }}>dipilih</span>}
            </button>
          ))}
          </div>
          <div className="exam-actions">
            <button className="btn ghost" disabled={exam.current === 0} onClick={() => goTo(exam.current - 1)}>← Sebelumnya</button>
            <button className="btn ghost" onClick={toggleFlag}>{exam.flags.includes(exam.current) ? 'Hapus tanda ragu-ragu' : 'Tandai ragu-ragu'}</button>
            {exam.current < exam.questions.length - 1
              ? <button className="btn primary" onClick={() => goTo(exam.current + 1)}>Berikutnya →</button>
              : <button className="btn primary" onClick={() => { if (window.confirm('Selesaikan ujian dan lihat hasil?')) submitExam(exam) }}>Selesaikan Ujian</button>}
          </div>
          <p className="muted" style={{ fontSize: 13 }}>{timed ? 'Progress tersimpan otomatis. Waktu habis = ujian otomatis selesai dan jawaban yang sudah diisi tetap dinilai.' : 'Tanpa batas waktu — progress tersimpan otomatis. Selesaikan kapan saja lewat tombol Selesaikan Ujian.'}</p>
        </div>
        <aside className="side">
          <h3 style={{ marginTop: 0 }}>Palet Soal</h3>
          <p className="legend"><i style={{ background: '#1e7a46' }} />Sudah dijawab<br /><i style={{ background: '#ffb020' }} />Ragu-ragu (pindah jalur)<br /><i style={{ background: '#fff', border: '2px solid #2e6be6' }} />Stasiun saat ini</p>
          <div className="palette">
            {exam.questions.map((_, i) => (
              <button key={i} className={`${exam.answers[i] != null ? 'done' : ''} ${exam.flags.includes(i) ? 'flag' : ''} ${i === exam.current ? 'cur' : ''}`} onClick={() => goTo(i)}>{i + 1}</button>
            ))}
          </div>
          <p className="muted" style={{ fontSize: 13, marginTop: 12 }}>Dijawab: {Object.keys(exam.answers).length} / {exam.questions.length} • Ragu-ragu: {exam.flags.length}</p>
          <button className="btn block" onClick={() => { if (window.confirm('Selesaikan ujian dan lihat hasil?')) submitExam(exam) }}>Selesaikan Ujian</button>
        </aside>
      </div>
    </div>
  )
}

function ResultScreen({ result, go, review }) {
  const r = result.rec
  // modeKey: 'full' | 'TWK' | 'TIU' | 'TKP' | 'drill' (hasil lama tanpa
  // modeKey ditebak dari label). Vonis LULUS/TIDAK LULUS hanya untuk 'full'.
  const modeKey = r.modeKey || (r.mode.includes('SKD Penuh') ? 'full' : r.mode.includes('Subtopik') ? 'drill' : r.mode.includes('TWK') ? 'TWK' : r.mode.includes('TIU') ? 'TIU' : 'TKP')
  const isFull = modeKey === 'full'
  const catKey = ['TWK', 'TIU', 'TKP'].includes(modeKey) ? modeKey : null
  const catMax = { TWK: 150, TIU: 175, TKP: 225 }
  const drillMax = r.jumlah * 5
  const drillPct = drillMax ? Math.round((r.total / drillMax) * 100) : 0
  const drillCat = result.questions[0]?.kategori
  return (
    <div className="wrap" style={{ paddingTop: 20 }}>
      <div className="card" style={{ background: '#071426', color: '#fff', borderColor: '#071426' }}>
        <h2 style={{ color: '#fff' }}>Perjalanan selesai</h2>
        <JourneyMap done lulus={r.lulus} />
      </div>
      <div className="card">
        {isFull
          ? <h2 className="verdict-in">{r.lulus ? <span className="lulus">LULUS</span> : <span className="gagal">TIDAK LULUS</span>}</h2>
          : <h2 className="verdict-in">Hasil Latihan</h2>}
        <p className="muted">{r.mode} • Dijawab {r.dijawab} dari {r.jumlah} soal • {new Date(r.tanggal).toLocaleString('id-ID')}</p>
        {isFull ? (
          <table className="table"><thead><tr><th>Kategori</th><th>Skor</th><th>Passing grade</th><th>Status</th></tr></thead>
            <tbody>
              <tr className="score-row" style={{ animationDelay: '0ms' }}><td>TWK</td><td><b>{r.twk} / 150</b></td><td>65</td><td>{r.twk >= PG.TWK ? 'Lulus' : 'Belum lulus'}</td></tr>
              <tr className="score-row" style={{ animationDelay: '40ms' }}><td>TIU</td><td><b>{r.tiu} / 175</b></td><td>80</td><td>{r.tiu >= PG.TIU ? 'Lulus' : 'Belum lulus'}</td></tr>
              <tr className="score-row" style={{ animationDelay: '80ms' }}><td>TKP</td><td><b>{r.tkp} / 225</b></td><td>166</td><td>{r.tkp >= PG.TKP ? 'Lulus' : 'Belum lulus'}</td></tr>
              <tr className="score-row" style={{ animationDelay: '120ms' }}><td><b>Total</b></td><td><b>{r.total} / 550</b></td><td>—</td><td>Benar TWK/TIU: {result.benar}</td></tr>
            </tbody></table>
        ) : catKey ? (
          <>
            <table className="table"><thead><tr><th>Kategori</th><th>Skor</th><th>Passing grade</th><th>Status</th></tr></thead>
              <tbody>
                <tr className="score-row"><td>{catKey}</td><td><b>{r[catKey.toLowerCase()]} / {catMax[catKey]}</b></td><td>{PG[catKey]}</td><td>{r[catKey.toLowerCase()] >= PG[catKey] ? 'Di atas passing grade' : 'Di bawah passing grade'}</td></tr>
              </tbody></table>
            <p className="muted" style={{ marginTop: 12 }}>Latihan kategori — tidak ada vonis lulus/tidak lulus. Passing grade SKD hanya berlaku untuk simulasi penuh 110 soal.</p>
          </>
        ) : (
          <>
            <table className="table"><thead><tr><th>Ukuran</th><th>Nilai</th></tr></thead>
              <tbody>
                <tr className="score-row"><td>Skor</td><td><b>{r.total} / {drillMax} ({drillPct}%)</b></td></tr>
                {drillCat !== 'TKP' && <tr className="score-row"><td>Benar</td><td><b>{result.benar} dari {r.jumlah} soal</b></td></tr>}
                <tr className="score-row"><td>Dijawab</td><td><b>{r.dijawab} dari {r.jumlah} soal</b></td></tr>
              </tbody></table>
            <p className="muted" style={{ marginTop: 12 }}>Latihan subtopik — tidak ada penilaian lulus/tidak lulus. Passing grade SKD hanya berlaku untuk simulasi penuh 110 soal.</p>
          </>
        )}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
          <button className="btn" onClick={() => go('review')}>Lihat Pembahasan</button>
          <button className="btn ghost" onClick={() => go('history')}>Riwayat Saya</button>
          <button className="btn ghost" onClick={() => go('home')}>Kembali ke Beranda</button>
        </div>
      </div>
    </div>
  )
}

function ReviewScreen({ review, go }) {
  const [filter, setFilter] = useState('semua')
  const letters = ['A', 'B', 'C', 'D', 'E']
  const items = review.questions.map((q, i) => ({ q, i, ans: review.answers[i], flag: review.flags.includes(i) }))
  const filtered = items.filter(({ ans, flag, q }) => {
    if (filter === 'salah') return ans != null && scoreOf(q, ans) < (q.kategori === 'TKP' ? 5 : 5) && !(q.kategori !== 'TKP' && ans === q.kunci)
    if (filter === 'ragu') return flag
    if (filter === 'kosong') return ans == null
    return true
  })
  return (
    <div className="wrap" style={{ paddingTop: 20 }}>
      <div className="card">
        <h2>Pembahasan — {review.label}</h2>
        <p className="muted">Hasil simulasi terakhir akun Anda. Setiap soal menampilkan jawaban Anda, kunci, dan pembahasan. Rumus yang relevan ditampilkan di soal TIU terkait.</p>
        <div className="filter-row">
          {[['semua', 'Semua'], ['salah', 'Hanya yang salah'], ['ragu', 'Hanya ragu-ragu'], ['kosong', 'Hanya yang tidak dijawab']].map(([k, l]) => (
            <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>
        <p className="muted">Menampilkan {filtered.length} dari {items.length} soal.</p>
      </div>
      {filtered.map(({ q, i, ans, flag }) => {
        const benar = q.kategori !== 'TKP' ? ans === q.kunci : ans != null && q.skor && q.skor[ans] === 5
        const cls = ans == null ? 'unanswered' : benar ? 'correct' : 'wrong'
        const rm = q.rumus ? rumusById(q.rumus) : null
        return (
          <div key={q.id} className={`rev ${cls}`}>
            <div className="qmeta">
              <span className="chip">Soal {i + 1}</span>
              <span className={`chip ${q.kategori.toLowerCase()}`}>{q.kategori} • {q.subtopik}</span>
              {flag && <span className="chip flag">Ragu-ragu</span>}
              <span className="chip">{ans == null ? 'Tidak dijawab' : benar ? 'Benar' : 'Salah'}</span>
            </div>
            <p style={{ whiteSpace: 'pre-line', lineHeight: 1.6, fontWeight: 600 }}>{q.soal}</p>
            {q.figure && <FigureSVG figure={q.figure} />}
            <div>{q.pilihan.map((opt, j) => (
              <div key={j} style={{ padding: '6px 0', color: j === q.kunci ? '#15803d' : j === ans ? '#b91c1c' : 'inherit', fontWeight: j === q.kunci || j === ans ? 700 : 400 }}>
                {letters[j]}. {q.pilihanFigural ? <span className="opt-fig"><FigCell cell={opt} size={40} /></span> : opt}
                {q.kategori === 'TKP' && q.skor ? ` (skor ${q.skor[j]})` : ''}
                {j === q.kunci ? ' (kunci)' : ''}{j === ans && j !== q.kunci ? ' (jawaban Anda)' : ''}
              </div>
            ))}</div>
            <p className="muted"><b>Pembahasan:</b> {q.pembahasan}</p>
            {rm && <div className="formula"><b>Rumus terkait — {rm.judul}:</b> <code>{rm.rumus}</code><br /><span className="muted">{rm.ket}</span></div>}
          </div>
        )
      })}
      <button className="btn ghost" onClick={() => go('home')}>Kembali ke Beranda</button>
    </div>
  )
}

function HistoryScreen({ history, go, user, onReview }) {
  return (
    <div className="wrap" style={{ paddingTop: 20 }}>
      <div className="card">
        <h2>Riwayat Saya {user ? `— ${user.name}` : ''}</h2>
        <p className="muted">20 hasil terakhir akun ini. Riwayat tersimpan per akun, tidak tercampur dengan akun lain di browser yang sama. Ketuk Lihat untuk membuka lagi pembahasan hasil tersebut dan mempelajari ulang.</p>
        {history.length === 0 ? <p className="muted">Belum ada hasil. Kerjakan satu simulasi atau latihan dulu.</p> : (
          <>
            <div className="hist-table-wrap">
              <table className="table"><thead><tr><th>Tanggal</th><th>Mode</th><th>Paket</th><th>TWK</th><th>TIU</th><th>TKP</th><th>Total</th><th>Status</th><th>Pembahasan</th></tr></thead>
                <tbody>{history.map((h) => (
                  <tr key={h.id}><td>{new Date(h.tanggal).toLocaleString('id-ID')}</td><td>{h.mode}</td><td>{h.paket}</td><td>{h.twk}</td><td>{h.tiu}</td><td>{h.tkp}</td><td>{h.total}</td><td>{h.lulus == null ? '—' : h.lulus ? 'LULUS' : 'TIDAK LULUS'}</td><td><button className="btn ghost small" disabled={!h.answers} onClick={() => onReview(h)}>Lihat</button></td></tr>
                ))}</tbody></table>
            </div>
            <div className="hist-cards">{history.map((h) => (
              <div className="hist-card" key={h.id}>
                <div className="hist-card-top">
                  <div className="hist-card-mode">{h.mode}</div>
                  <div className="hist-card-date">{new Date(h.tanggal).toLocaleDateString('id-ID')}</div>
                </div>
                <div className="hist-card-scores">
                  <span className="chip twk">TWK {h.twk}</span>
                  <span className="chip tiu">TIU {h.tiu}</span>
                  <span className="chip tkp">TKP {h.tkp}</span>
                  <span className="chip">Total {h.total}</span>
                </div>
                <div className="hist-card-foot">
                  <span className={h.lulus == null ? 'status na' : h.lulus ? 'status ok' : 'status no'}>{h.lulus == null ? '—' : h.lulus ? 'LULUS' : 'TIDAK LULUS'}</span>
                  <button className="btn ghost small" disabled={!h.answers} onClick={() => onReview(h)}>Lihat Pembahasan</button>
                </div>
              </div>
            ))}</div>
            <p className="muted" style={{ marginTop: 10 }}>Tombol Lihat aktif untuk hasil setelah update ini — pembahasan hasil lama tidak tersimpan, hanya skornya.</p>
          </>
        )}
        <button className="btn ghost" onClick={() => go('home')} style={{ marginTop: 14 }}>Kembali ke Beranda</button>
      </div>
    </div>
  )
}

function RumusScreen() {
  return (
    <div className="wrap" style={{ paddingTop: 20 }}>
      <div className="card">
        <h2>Rumus TIU yang dipakai di soal</h2>
        <p className="muted">Pelajari dulu, lalu kerjakan soalnya. Rumus yang relevan juga muncul di Pembahasan soal terkait.</p>
        {RUMUS.map((r) => (
          <div key={r.id} className="formula"><b>{r.judul} ({r.kategori})</b><br /><code>{r.rumus}</code><br /><span className="muted">{r.ket}</span></div>
        ))}
      </div>
      <div className="card">
        <h2>Ringkasan materi TWK</h2>
        {MATERI_TWK.map((m) => (<div key={m.judul}><h3>{m.judul}</h3><p className="muted">{m.isi}</p></div>))}
      </div>
    </div>
  )
}

function FormasiScreen({ go }) {
  return (
    <div className="wrap" style={{ paddingTop: 20 }}>
      <div className="card">
        <h2>Formasi CPNS 2026</h2>
        <p className="muted">Total 154.052 formasi. Pendaftaran 27 November–21 Desember 2026 melalui SSCASN BKN. SKD 2–21 Februari 2027, SKB CAT 30 Maret–6 April 2027. Pendaftaran gratis — waspada pihak yang menjanjikan kelulusan.</p>
        <table className="table"><thead><tr><th>Bidang</th><th>Jumlah</th><th>Keterangan</th></tr></thead>
          <tbody>{FORMASI_2026.map((f) => (<tr key={f.bidang}><td>{f.bidang}</td><td>{f.jumlah.toLocaleString('id-ID')}</td><td>{f.ket}</td></tr>))}</tbody></table>
        <p className="muted">Satu pelamar hanya boleh memilih satu instansi dan satu jabatan. Periksa kesesuaian kualifikasi pendidikan dan lokasi penempatan sebelum memilih.</p>
        <button className="btn ghost" onClick={() => go('home')}>Kembali ke Beranda</button>
      </div>
    </div>
  )
}
