# 007 — Celebrate the result verdict

- **Status**: TODO
- **Commit**: 05163b1
- **Severity**: LOW
- **Category**: 8. Missed opportunities
- **Estimated scope**: 2 files (src/App.jsx ~10 lines, src/styles.css ~15 lines)

## Problem

`ResultScreen` renders the LULUS / TIDAK LULUS verdict, scores, and the `JourneyMap` TERMINUS pill with zero motion — the app's one rare, high-emotion moment (pass/fail verdict after up to 100 minutes of work) gets none of the delight budget the playbook allows for rare moments. The verdict, scores, and terminus pill all just appear.

```jsx
/* src/App.jsx:572-586 — current */
function ResultScreen({ result, go, review }) {
  const r = result.rec
  return (
    <div className="wrap" style={{ paddingTop: 20 }}>
      <div className="card" style={{ background: '#071426', color: '#fff', borderColor: '#071426' }}>
        <h2 style={{ color: '#fff' }}>Perjalanan selesai</h2>
        <JourneyMap done lulus={r.lulus} />
      </div>
      <div className="card">
        <h2>{r.lulus ? <span className="lulus">LULUS</span> : <span className="gagal">TIDAK LULUS</span>}</h2>
        <p className="muted">{r.mode} • Dijawab {r.dijawab} dari {r.jumlah} soal • {new Date(r.tanggal).toLocaleString('id-ID')}</p>
        <table className="table"><thead><tr><th>Kategori</th><th>Skor</th><th>Passing grade</th><th>Status</th></tr></thead>
          <tbody>
            <tr><td>TWK</td><td><b>{r.twk} / 150</b></td><td>65</td><td>{r.twk >= PG.TWK ? 'Lulus' : 'Belum lulus'}</td></tr>
            <tr><td>TIU</td><td><b>{r.tiu} / 175</b></td><td>80</td><td>{r.tiu >= PG.TIU ? 'Lulus' : 'Belum lulus'}</td></tr>
            <tr><td>TKP</td><td><b>{r.tkp} / 225</b></td><td>166</td><td>{r.tkp >= PG.TKP ? 'Lulus' : 'Belum lulus'}</td></tr>
            <tr><td><b>Total</b></td><td><b>{r.total} / 550</b></td><td>—</td><td>Benar TWK/TIU: {result.benar}</td></tr>
          </tbody></table>
```

The TERMINUS pill itself is an SVG group in `JourneyMap`, rendered only when `lulus` is true or false (i.e. only on this screen):

```jsx
/* src/App.jsx:58-59 — current */
{lulus === true && <g><rect x="560" y="2" width="140" height="24" rx="12" fill="#34d17b" /><text x="630" y="18" textAnchor="middle" fill="#071426" fontSize="12" fontWeight="800">TERMINUS: LULUS</text></g>}
{lulus === false && <g><rect x="540" y="2" width="160" height="24" rx="12" fill="#ff5a5a" /><text x="620" y="18" textAnchor="middle" fill="#071426" fontSize="12" fontWeight="800">TERMINUS: TIDAK LULUS</text></g>}
```

This fires once per exam, so the delight budget applies: a 300ms verdict entrance and a 40ms-step stagger are allowed here, unlike the 110-times-per-exam question transition (plan 006).

## Target

The exact end state. Every value spelled out:

```jsx
/* src/App.jsx — target: verdict heading gains a class (line 581) */
<h2 className="verdict-in">{r.lulus ? <span className="lulus">LULUS</span> : <span className="gagal">TIDAK LULUS</span>}</h2>
```

```jsx
/* src/App.jsx — target: each score row gains the class and its delay (lines 583-586) */
<tr className="score-row" style={{ animationDelay: '0ms' }}><td>TWK</td><td><b>{r.twk} / 150</b></td><td>65</td><td>{r.twk >= PG.TWK ? 'Lulus' : 'Belum lulus'}</td></tr>
<tr className="score-row" style={{ animationDelay: '40ms' }}><td>TIU</td><td><b>{r.tiu} / 175</b></td><td>80</td><td>{r.tiu >= PG.TIU ? 'Lulus' : 'Belum lulus'}</td></tr>
<tr className="score-row" style={{ animationDelay: '80ms' }}><td>TKP</td><td><b>{r.tkp} / 225</b></td><td>166</td><td>{r.tkp >= PG.TKP ? 'Lulus' : 'Belum lulus'}</td></tr>
<tr className="score-row" style={{ animationDelay: '120ms' }}><td><b>Total</b></td><td><b>{r.total} / 550</b></td><td>—</td><td>Benar TWK/TIU: {result.benar}</td></tr>
```

```jsx
/* src/App.jsx — target: TERMINUS pill groups gain a class (lines 58-59) */
{lulus === true && <g className="terminus-pop"><rect x="560" y="2" width="140" height="24" rx="12" fill="#34d17b" /><text x="630" y="18" textAnchor="middle" fill="#071426" fontSize="12" fontWeight="800">TERMINUS: LULUS</text></g>}
{lulus === false && <g className="terminus-pop"><rect x="540" y="2" width="160" height="24" rx="12" fill="#ff5a5a" /><text x="620" y="18" textAnchor="middle" fill="#071426" fontSize="12" fontWeight="800">TERMINUS: TIDAK LULUS</text></g>}
```

```css
/* src/styles.css — target, placed after the .lulus/.gagal rules */
@keyframes verdict-in { from { opacity: 0; transform: scale(0.97); } }
.verdict-in { animation: verdict-in 300ms var(--ease-out); }
@keyframes row-in { from { opacity: 0; } }
.score-row { animation: row-in 200ms var(--ease-out) both; }
@keyframes terminus-pop { from { opacity: 0; transform: scale(0.9); } }
.terminus-pop { transform-box: fill-box; transform-origin: center; animation: terminus-pop 300ms var(--ease-out); }
@media (prefers-reduced-motion: reduce) {
  .verdict-in, .score-row, .terminus-pop { animation: none; }
}
```

- Verdict: `opacity 0` + `scale(0.97)` → `opacity 1` + `scale(1)` over 300ms `var(--ease-out)` (`cubic-bezier(0.23, 1, 0.32, 1)`, created by plan 001). Never `scale(0)`.
- Score rows: fade in with 40ms steps (0ms, 40ms, 80ms, 120ms) — inside the playbook's 30–80ms stagger range. `both` fill mode keeps each row at `opacity: 0` until its delay elapses, so rows appear in order TWK → TIU → TKP → Total instead of all at once.
- TERMINUS pill: pops from `scale(0.9)` + `opacity: 0` over 300ms `var(--ease-out)`. `transform-box: fill-box; transform-origin: center;` is required — without it, the SVG `<g>` would scale from the SVG viewport origin (top-left corner) instead of from its own centre.
- Stagger is decorative and must never block interaction: the buttons below the table ("Lihat Pembahasan", "Riwayat Saya", "Kembali ke Beranda") are outside the animated rows and remain clickable from the first frame.
- The pill animation only ever fires on this screen: the pill `<g>` is rendered only when `lulus` is `true` or `false`, and `JourneyMap` is called with `lulus` only from `ResultScreen` (the home hero calls `<JourneyMap />` with no `lulus`, so no pill exists there to animate).

## Repo conventions to follow

- Motion tokens live in `:root` in `src/styles.css:2-11`. This plan uses `var(--ease-out)` — created by plan 001. If plan 001 was skipped, create the token first: add `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` inside `:root` before doing anything else in this plan.
- The verdict text styles live at `src/styles.css` (`.lulus` / `.gagal`, directly above the `.filter-row` rule). Place the new keyframes and classes directly after them.
- The result table uses the shared `.table` class — do not add animation to `.table` itself; the `score-row` class goes on the four `<tr>` elements only, so no other table in the app is affected.

## Steps

1. If `--ease-out` does not exist in `:root` (plan 001 skipped), add `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` inside `:root` first.
2. In `src/App.jsx:581`, add `className="verdict-in"` to the verdict `<h2>` so it reads `<h2 className="verdict-in">{r.lulus ? <span className="lulus">LULUS</span> : <span className="gagal">TIDAK LULUS</span>}</h2>`. Change nothing else on that line.
3. In `src/App.jsx`, add `className="score-row"` and the `style={{ animationDelay: '...' }}` prop to each of the four `<tr>` rows in the result table (TWK `0ms`, TIU `40ms`, TKP `80ms`, Total `120ms`), exactly as in the Target section. Change no cell content.
4. In `src/App.jsx:58-59`, add `className="terminus-pop"` to both TERMINUS pill `<g>` elements (the `lulus === true` one and the `lulus === false` one). Change no coordinates, fills, or text.
5. In `src/styles.css`, directly after the `.lulus` / `.gagal` rules, add the keyframes, classes, and `@media (prefers-reduced-motion: reduce)` block from the Target section verbatim.
6. Do not change scoring, verdict text, table content, button behaviour, or the `JourneyMap` routes/stations.

## Boundaries

- Do NOT change scoring, verdict text, table content, or layout.
- Do NOT animate the "Perjalanan selesai" card, the `JourneyMap` routes/stations, or the action buttons — only the verdict, the four score rows, and the TERMINUS pill.
- Do NOT use `scale(0)` or any scale below 0.9 as a starting value. Do NOT use a stagger step outside 30–80ms. Do NOT use a duration above 300ms for the verdict or the pill.
- Do NOT add a `transform-origin` other than `center` for the pill, and do NOT omit `transform-box: fill-box` — the pill is an SVG `<g>` and scales from the wrong point without it.
- Do NOT add new dependencies.
- If a step doesn't match the code you find (drift since the commit stamp), STOP and report instead of improvising.

## Verification

- **Mechanical**: run `npm run build` in `/home/hatch/workspace/cat-tryout`. Expected: build succeeds (`✓ built in ...s`); the pre-existing chunk-size warning about the 788 kB JS bundle is expected and unrelated. Run `git diff --stat` — expected: `src/App.jsx` and `src/styles.css` changed, no other files.
- **Feel check**: run the app, log in, start a short drill exam, answer it, and submit to reach the result screen, and confirm:
  - The LULUS / TIDAK LULUS verdict rises from `scale(0.97)` + transparent to full size over 300ms.
  - The score rows fade in one by one in order — TWK, then TIU, then TKP, then Total — 40ms apart, instead of all appearing at once.
  - The green "TERMINUS: LULUS" pill (or red "TERMINUS: TIDAK LULUS" pill) pops from its own centre — it grows in place and does not fly in from a corner.
  - The buttons below the table are clickable immediately, before the stagger finishes.
  - The home hero map is unchanged: its `JourneyMap` has no pill and no animation.
  - In DevTools, set playback to 10% (Animations panel) and confirm the verdict starts at `scale(0.97)` (never `scale(0)`), the rows stagger at 0/40/80/120ms, and the pill scales from `0.9` around its own centre.
  - Toggle `prefers-reduced-motion` (Rendering panel) and confirm the verdict, rows, and pill all appear instantly with no motion.
- **Done when**: the verdict enters over 300ms from `scale(0.97)`, the four score rows stagger in at 40ms steps, the TERMINUS pill pops from `scale(0.9)` around its own centre, scoring/text/layout are unchanged, and the build passes.
