# 004 — Animate the start-confirmation modal entrance

- **Status**: TODO
- **Commit**: 05163b1
- **Severity**: LOW
- **Category**: 8. Missed opportunities
- **Estimated scope**: 1 file (src/styles.css), ~15 lines added; 0 lines changed in src/App.jsx

## Problem

The start-confirmation modal appears instantly. It is spatially connected to the "Mulai" trigger and fires only occasionally — the exact frequency the playbook allows a standard modal animation for (modals may use 200–500ms). No motion explains where it came from.

```css
/* src/styles.css:118-119 — current */
.modal-backdrop{position:fixed;inset:0;z-index:40;background:rgba(7,20,38,.6);display:flex;align-items:center;justify-content:center;padding:16px}
.modal{max-width:520px;width:100%;margin:0}
```

```jsx
/* src/App.jsx:324-325 — current (inside the {confirmStart && (...)} block, lines 323-338) */
<div className="modal-backdrop" onClick={() => setConfirmStart(null)}>
  <div className="card modal" role="dialog" aria-modal="true" aria-label="Konfirmasi mulai ujian" onClick={(e) => e.stopPropagation()}>
```

The modal mounts fresh on every open (conditional render), so a mount-time entrance is the right mechanism. There is no `scale(0)` anywhere to fix and no existing transition to extend — this is purely additive.

## Target

The exact end state. Every value spelled out:

```css
/* src/styles.css — target: backdrop fades, modal enters from scale(0.97) + opacity 0 */
.modal-backdrop{position:fixed;inset:0;z-index:40;background:rgba(7,20,38,.6);display:flex;align-items:center;justify-content:center;padding:16px;transition:opacity 300ms var(--ease-out)}
.modal{max-width:520px;width:100%;margin:0;transition:opacity 300ms var(--ease-out),transform 300ms var(--ease-out)}
@starting-style {
  .modal-backdrop { opacity: 0; }
  .modal { opacity: 0; transform: scale(0.97); }
}
```

- Duration 300ms on `var(--ease-out)` (`cubic-bezier(0.23, 1, 0.32, 1)`, created by plan 001). Modals may use up to 500ms; 300ms is used here because the modal is small and the choice (timer or no timer) is the point — it must not feel like a wait.
- The modal never scales from nothing: it starts at `scale(0.97)` + `opacity: 0` and ends at `scale(1)` + `opacity: 1`, per the playbook (never `scale(0)`).
- The modal is centred, so `transform-origin: center` is correct and is left as the default — do not add a `transform-origin` rule.
- Reduced motion: under `prefers-reduced-motion: reduce`, the movement is dropped but the fade stays:

```css
/* src/styles.css — target, directly after the @starting-style block */
@media (prefers-reduced-motion: reduce) {
  .modal-backdrop, .modal { transition: opacity 200ms ease; transform: none; }
}
```

## Repo conventions to follow

- Motion tokens live in `:root` in `src/styles.css:2-11`. This plan uses `var(--ease-out)` — created by plan 001. If plan 001 was skipped, create the token first: add `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` inside `:root` before doing anything else in this plan.
- Modal styles live in the `/* --- start confirmation modal --- */` section (`src/styles.css:118-119`). All new rules go in that section, directly after the existing two rules.
- The repo has no `@starting-style` precedent. Follow the playbook shape exactly: `@starting-style` for entry without JS. Legacy fallback (only if the executor's target browsers lack `@starting-style` support — check before adding): a `data-mounted` attribute set in `useEffect` on the modal element, with the starting styles keyed off `:not([data-mounted])`. Do not add the fallback speculatively — `@starting-style` alone is the default.

## Steps

1. If `--ease-out` does not exist in `:root` (plan 001 skipped), add `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` inside `:root` first.
2. In `src/styles.css`, in the modal section, change the `.modal-backdrop` rule to add `;transition:opacity 300ms var(--ease-out)` at the end (inside the braces, after `padding:16px`).
3. In `src/styles.css`, in the modal section, change the `.modal` rule to add `;transition:opacity 300ms var(--ease-out),transform 300ms var(--ease-out)` at the end (inside the braces, after `margin:0`).
4. In `src/styles.css`, directly after the `.modal` rule, add the `@starting-style` block from the Target section verbatim.
5. In `src/styles.css`, directly after the `@starting-style` block, add the `@media (prefers-reduced-motion: reduce)` block from the Target section verbatim.
6. Do not change `src/App.jsx` at all — no markup change, no new state, no new props.

## Boundaries

- Do NOT touch `src/App.jsx` — CSS only.
- Do NOT change the modal's markup, buttons, copy, or backdrop click-to-close behaviour (`onClick={() => setConfirmStart(null)}` on the backdrop and `e.stopPropagation()` on the modal stay exactly as they are).
- Do NOT change the backdrop colour, z-index, padding, or the modal's max-width.
- Do NOT use `scale(0)` or any scale below 0.9 as a starting value.
- Do NOT add new dependencies.
- If a step doesn't match the code you find (drift since the commit stamp), STOP and report instead of improvising.

## Verification

- **Mechanical**: run `npm run build` in `/home/hatch/workspace/cat-tryout`. Expected: build succeeds (`✓ built in ...s`); the pre-existing chunk-size warning about the 788 kB JS bundle is expected and unrelated. Run `git diff --stat` — expected: only `src/styles.css` changed.
- **Feel check**: run the app, log in, click any "Mulai" button, and confirm:
  - The backdrop fades in from transparent and the modal card rises from `scale(0.97)` + transparent to full size and opacity over 300ms — it reads as coming from the "Mulai" trigger, not teleporting in.
  - Clicking "Batal" or the backdrop still closes the modal immediately (no exit animation is required by this plan; the close path is unchanged).
  - Reopening the modal replays the entrance every time (it mounts fresh on each open).
  - In DevTools, set playback to 10% (Animations panel) and confirm the modal starts at `scale(0.97)` — never `scale(0)` — and ends at `scale(1)`.
  - Toggle `prefers-reduced-motion` (Rendering panel) and confirm the modal only fades (no scale movement) while still appearing.
- **Done when**: the modal entrance is a 300ms `var(--ease-out)` fade + `scale(0.97)`→`scale(1)` rise driven by `@starting-style`, the close behaviour is unchanged, and the build passes.
