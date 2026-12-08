# 006 — Add a brief directional slide when changing questions

- **Status**: TODO
- **Commit**: 05163b1
- **Severity**: LOW
- **Category**: 8. Missed opportunities
- **Estimated scope**: 2 files (src/App.jsx ~15 lines, src/styles.css ~10 lines)

## Problem

In `ExamScreen`, moving to the next or previous question only changes `exam.current` — the question content swaps instantly with no directional cue, up to 110 times per exam.

```jsx
/* src/App.jsx:507-508 — current */
function ExamScreen({ exam, setExam, saveProgress, submitExam, now }) {
  const q = exam.questions[exam.current]
```

```jsx
/* src/App.jsx:538-545 — current: question text and options render directly, no wrapper */
<h2 style={{ fontSize: 18, lineHeight: 1.6, whiteSpace: 'pre-line' }}>{q.soal}</h2>
{q.figure && <FigureSVG figure={q.figure} />}
{q.pilihan.map((opt, i) => (
  <button key={i} className={`opt ${exam.answers[exam.current] === i ? 'sel' : ''}`} onClick={() => answer(i)}>
    <span className="opt-letter">{letters[i]}.</span>
    {q.pilihanFigural ? <span className="opt-fig"><FigCell cell={opt} size={44} /></span> : opt}
    {q.kategori === 'TKP' && exam.answers[exam.current] === i && <span className="chip tkp" style={{ marginLeft: 8 }}>dipilih</span>}
  </button>
))}
```

The three call sites that change `current` are the nav buttons and the palette:

```jsx
/* src/App.jsx — current call sites (inside ExamScreen) */
<button className="btn ghost" disabled={exam.current === 0} onClick={() => update({ current: exam.current - 1 })}>← Sebelumnya</button>
...
<button className="btn" onClick={() => update({ current: exam.current + 1 })}>Berikutnya →</button>
...
<button key={i} className={...} onClick={() => update({ current: i })}>{i + 1}</button>
```

Frequency tension, stated plainly: this transition fires up to 110 times per full exam, so per the playbook, motion hit tens of times a day must be drastically reduced. The resolution is a SHORT transition (150ms maximum) that never blocks interaction — it is a directional cue, not a page turn.

## Target

The exact end state. Every value spelled out:

```jsx
/* src/App.jsx — target: direction state + a goTo helper inside ExamScreen, directly after the toggleFlag function */
const [dir, setDir] = useState(0)
function goTo(i) {
  setDir(i >= exam.current ? 1 : -1)
  update({ current: i })
}
```

```jsx
/* src/App.jsx — target: the three call sites use goTo instead of update */
<button className="btn ghost" disabled={exam.current === 0} onClick={() => goTo(exam.current - 1)}>← Sebelumnya</button>
<button className="btn" onClick={() => goTo(exam.current + 1)}>Berikutnya →</button>
<button key={i} className={...} onClick={() => goTo(i)}>{i + 1}</button>
```

```jsx
/* src/App.jsx — target: wrap ONLY the question text, figure, and options in a keyed div */
<div key={exam.current} className={dir >= 0 ? 'q-slide-fwd' : 'q-slide-back'}>
  <h2 style={{ fontSize: 18, lineHeight: 1.6, whiteSpace: 'pre-line' }}>{q.soal}</h2>
  {q.figure && <FigureSVG figure={q.figure} />}
  {q.pilihan.map((opt, i) => ( ...unchanged... ))}
</div>
```

```css
/* src/styles.css — target, placed in the exam section after the .opt-letter rule */
@keyframes q-in-fwd { from { opacity: 0; transform: translateX(12px); } }
@keyframes q-in-back { from { opacity: 0; transform: translateX(-12px); } }
.q-slide-fwd { animation: q-in-fwd 150ms var(--ease-out); }
.q-slide-back { animation: q-in-back 150ms var(--ease-out); }
@media (prefers-reduced-motion: reduce) {
  .q-slide-fwd, .q-slide-back { animation: none; }
}
```

- Forward (next question, palette jump ahead, or same index) slides in from `translateX(12px)`; backward slides in from `translateX(-12px)`. Both end at `translateX(0)` + `opacity: 1` (the natural state, so only the `from` keyframe is declared). Duration 150ms on `var(--ease-out)` (`cubic-bezier(0.23, 1, 0.32, 1)`, created by plan 001) — 150ms maximum, never longer.
- `key={exam.current}` remounts the wrapper per question, so the entrance replays on every question change, including palette jumps.
- The offset is 12px — a cue, not a journey. No hardcoded pixel offset beyond this 12px is used.
- The animation touches transform/opacity only, adds no `pointer-events` change, and never blocks interaction: the user can tap an answer or "Berikutnya" again mid-animation and the next question still renders immediately.

## Repo conventions to follow

- Motion tokens live in `:root` in `src/styles.css:2-11`. This plan uses `var(--ease-out)` — created by plan 001. If plan 001 was skipped, create the token first: add `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` inside `:root` before doing anything else in this plan.
- `ExamScreen` already has the `update(patch)` helper (`src/App.jsx:512-515`) that writes state and saves progress. `goTo` wraps it — it does not replace it. `answer()` and `toggleFlag()` keep calling `update()` directly; only the three `current`-changing call sites switch to `goTo`.
- The question content lives inside `.exam-card` (`src/App.jsx:524`). The animated wrapper goes inside `.exam-card`, wrapping only the `<h2>`, the `{q.figure && ...}`, and the `{q.pilihan.map(...)}` block. The `.qmeta` row (chips + timer), the nav buttons, the footer note, the `<aside className="side">` palette, and `<ExamTrace>` stay OUTSIDE the wrapper and never animate.

## Steps

1. If `--ease-out` does not exist in `:root` (plan 001 skipped), add `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` inside `:root` first.
2. In `src/App.jsx`, inside `ExamScreen` directly after the `toggleFlag` function, add the `dir` state and the `goTo` helper from the Target section verbatim (`useState` is already imported at `src/App.jsx:1`).
3. In `src/App.jsx`, change the three `current`-changing call sites to use `goTo`: the "← Sebelumnya" button (`update({ current: exam.current - 1 })` → `goTo(exam.current - 1)`), the "Berikutnya →" button (`update({ current: exam.current + 1 })` → `goTo(exam.current + 1)`), and the palette button (`update({ current: i })` → `goTo(i)`).
4. In `src/App.jsx`, wrap the `<h2>`, the `{q.figure && <FigureSVG figure={q.figure} />}` line, and the `{q.pilihan.map(...)}` block in `<div key={exam.current} className={dir >= 0 ? 'q-slide-fwd' : 'q-slide-back'}> ... </div>`. The `key` must be on this wrapper div, not on the `<h2>`.
5. In `src/styles.css`, in the exam section directly after the `.opt-letter` rule, add the keyframes, the two classes, and the `@media (prefers-reduced-motion: reduce)` block from the Target section verbatim.
6. Do not change `answer()`, `toggleFlag()`, `update()`, the scoring, or the saved progress shape.

## Boundaries

- Do NOT animate the palette, the timer, `<ExamTrace>`, the `.qmeta` chips, the nav buttons, or the footer note — only the question content wrapper animates.
- Do NOT use a duration above 150ms. Do NOT use a slide offset above 12px.
- Do NOT block interaction: no `pointer-events: none`, no disabling buttons during the animation, no `animation-fill-mode` that hides content.
- Do NOT change the question data, scoring, or the `exam` object shape — `dir` is local component state only and is never saved to progress.
- Do NOT add new dependencies.
- If a step doesn't match the code you find (drift since the commit stamp), STOP and report instead of improvising.

## Verification

- **Mechanical**: run `npm run build` in `/home/hatch/workspace/cat-tryout`. Expected: build succeeds (`✓ built in ...s`); the pre-existing chunk-size warning about the 788 kB JS bundle is expected and unrelated. Run `git diff --stat` — expected: `src/App.jsx` and `src/styles.css` changed, no other files.
- **Feel check**: run the app, log in, start any exam, and confirm:
  - Tapping "Berikutnya →" slides the new question in from the right (12px + fade) in 150ms; "← Sebelumnya" slides it in from the left; a palette jump forward slides from the right and a jump backward from the left.
  - The timer, the trace bar, the palette, and the chips do NOT move — only the question text, figure, and options slide.
  - Tapping "Berikutnya →" twice in rapid succession never blocks: the second question renders immediately, and no question is ever hidden or stuck mid-animation.
  - Answering a question does NOT replay the slide (only `current` changes trigger it).
  - In DevTools, set playback to 10% (Animations panel) and confirm the slide is `translateX(12px)`/`translateX(-12px)` + `opacity 0` → `translateX(0)` + `opacity 1` over 150ms on `var(--ease-out)`.
  - Toggle `prefers-reduced-motion` (Rendering panel) and confirm question changes are instant (no slide) while everything else still works.
- **Done when**: question changes play a ≤150ms directional slide (12px max) on the question content only, interaction is never blocked, and the build passes.
