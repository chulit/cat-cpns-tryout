# 005 — Add a crossfade to screen swaps

- **Status**: TODO
- **Commit**: 05163b1
- **Severity**: LOW
- **Category**: 8. Missed opportunities
- **Estimated scope**: 2 files (src/App.jsx ~4 lines, src/styles.css ~10 lines)

## Problem

Every screen swap teleports — home ↔ exam ↔ result ↔ review with zero transition. A brief crossfade would prevent the jarring change.

```jsx
/* src/App.jsx:220 — current */
function go(s) { setScreen(s); setMenuOpen(false); window.scrollTo(0, 0) }
```

```jsx
/* src/App.jsx:320, 338-342 — current (conditionals render directly under the header) */
{screen === 'home' && (
  <>
  <HomeScreen ... />
  ...
  </>
)}
{screen === 'auth' && <AuthScreen setUser={setUser} go={go} />}
{screen === 'exam' && exam && <ExamScreen exam={exam} setExam={setExam} saveProgress={saveProgress} submitExam={submitExam} now={now} />}
{screen === 'result' && result && <ResultScreen result={result} go={go} setReview={setReview} review={review} />}
{screen === 'review' && review && <ReviewScreen review={review} go={go} />}
{screen === 'history' && <HistoryScreen history={history} go={go} user={user} />}
{screen === 'rumus' && <RumusScreen />}
{screen === 'formasi' && <FormasiScreen go={go} />}
```

There is no `transition`, `animation`, or `@keyframes` anywhere in `src/` — this is purely additive. A jarring crossfade that shows two overlapping states can be masked with subtle `filter: blur(2px)` during the transition, per the playbook.

## Target

The exact end state. Every value spelled out:

```jsx
/* src/App.jsx — target: wrap all screen conditionals in a remounting <main> */
<main className="screen" key={screen}>
  {screen === 'home' && ( ...unchanged... )}
  {screen === 'auth' && <AuthScreen setUser={setUser} go={go} />}
  {screen === 'exam' && exam && <ExamScreen exam={exam} setExam={setExam} saveProgress={saveProgress} submitExam={submitExam} now={now} />}
  {screen === 'result' && result && <ResultScreen result={result} go={go} setReview={setReview} review={review} />}
  {screen === 'review' && review && <ReviewScreen review={review} go={go} />}
  {screen === 'history' && <HistoryScreen history={history} go={go} user={user} />}
  {screen === 'rumus' && <RumusScreen />}
  {screen === 'formasi' && <FormasiScreen go={go} />}
</main>
```

```css
/* src/styles.css — target, placed in a new section after the modal section */
.screen { animation: screen-in 200ms var(--ease-out); }
@keyframes screen-in { from { opacity: 0; filter: blur(2px); } }
@media (prefers-reduced-motion: reduce) {
  .screen { animation: none; }
}
```

- `key={screen}` makes the `<main>` remount on every navigation, so the entrance animation replays per screen. Duration 200ms on `var(--ease-out)` (`cubic-bezier(0.23, 1, 0.32, 1)`, created by plan 001) — inside the under-300ms UI budget.
- Blur is 2px maximum, per the playbook's crossfade-mask guidance. The `to` state is the element's natural state (opacity 1, no blur), so only the `from` keyframe is declared.
- Under `prefers-reduced-motion: reduce`, the animation is removed entirely — the swap returns to an instant teleport, which is the correct reduced-motion behaviour for a full-screen change.

## Repo conventions to follow

- Motion tokens live in `:root` in `src/styles.css:2-11`. This plan uses `var(--ease-out)` — created by plan 001. If plan 001 was skipped, create the token first: add `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` inside `:root` before doing anything else in this plan.
- The screen conditionals live in `App()`'s return, directly under `</header>` and directly above `<footer>` (`src/App.jsx:320-342`). The `<main>` wrapper goes exactly there: opening tag immediately before `{screen === 'home' && (` and closing tag immediately after the `{screen === 'formasi' && <FormasiScreen go={go} />}` line. The `<header>` and `<footer>` stay OUTSIDE the wrapper — only the swapping screens animate.
- The repo has no `@keyframes` precedent. Follow the playbook shape exactly: a `from`-only keyframe whose `to` state is the natural state.

## Steps

1. If `--ease-out` does not exist in `:root` (plan 001 skipped), add `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` inside `:root` first.
2. In `src/App.jsx`, insert `<main className="screen" key={screen}>` on the line immediately before `{screen === 'home' && (` (line 320).
3. In `src/App.jsx`, insert `</main>` on the line immediately after `{screen === 'formasi' && <FormasiScreen go={go} />}` (the last screen conditional, before `<footer>`).
4. In `src/styles.css`, after the modal section (after the `.modal .btn.block` rule, line ~120), add the three rules from the Target section verbatim: `.screen`, `@keyframes screen-in`, and the `@media (prefers-reduced-motion: reduce)` block.
5. Do not change `go()` (line 220), any screen component, or any conditional expression — only the wrapper is added.

## Boundaries

- Do NOT change routing logic (`go()`, `screen` state) or any screen component (`HomeScreen`, `ExamScreen`, `ResultScreen`, `ReviewScreen`, `HistoryScreen`, `RumusScreen`, `FormasiScreen`, `AuthScreen`) — the wrapper is the only JSX change.
- Do NOT put `<header>` or `<footer>` inside the animated wrapper.
- Do NOT use a blur above 2px. Do NOT use a duration above 300ms.
- Do NOT add new dependencies.
- Known side effect, accepted: because the wrapper remounts per screen, local state inside a screen component resets when navigating away and back (e.g. `ReviewScreen`'s filter state, `AuthScreen`'s tab). This matches the previous behaviour in practice (those components already unmounted on navigation) — do not "fix" it.
- If a step doesn't match the code you find (drift since the commit stamp), STOP and report instead of improvising.

## Verification

- **Mechanical**: run `npm run build` in `/home/hatch/workspace/cat-tryout`. Expected: build succeeds (`✓ built in ...s`); the pre-existing chunk-size warning about the 788 kB JS bundle is expected and unrelated. Run `git diff --stat` — expected: `src/App.jsx` and `src/styles.css` changed, no other files.
- **Feel check**: run the app and navigate Beranda → Rumus & Materi → Formasi CPNS → back to Beranda, and start an exam and finish it to reach the result screen, and confirm:
  - Each screen fades in from transparent with a barely-perceptible 2px blur that clears within 200ms — the swap no longer teleports, and no two screens are ever visible overlapping.
  - Navigation still works exactly as before (same screens, same scroll-to-top behaviour from `go()`).
  - The header and footer do NOT animate — only the screen content between them.
  - In DevTools, set playback to 10% (Animations panel) and confirm the entrance is `opacity 0 → 1` with `blur(2px) → 0` over 200ms on `var(--ease-out)`.
  - Toggle `prefers-reduced-motion` (Rendering panel) and confirm screen swaps are instant again (no fade, no blur).
- **Done when**: every screen swap plays a 200ms `var(--ease-out)` crossfade with at most 2px blur, header/footer are unaffected, routing is unchanged, and the build passes.
