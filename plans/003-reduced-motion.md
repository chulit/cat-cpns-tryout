# 003 — Respect prefers-reduced-motion on the hamburger morph

- **Status**: TODO
- **Commit**: 05163b1
- **Severity**: LOW
- **Category**: 6. Accessibility
- **Estimated scope**: 1 file (src/styles.css), ~5 lines added

## Problem

The hamburger morph (the app's only movement) has no `prefers-reduced-motion` handling. A grep for `prefers-reduced-motion` across `src/` returns zero matches.

```css
/* src/styles.css:49-52 — current */
.hamb span{display:block;width:18px;height:2px;background:#fff;margin:3px 0;transition:transform .2s,opacity .2s}
.hamb.open span:nth-child(1){transform:translateY(5px) rotate(45deg)}
.hamb.open span:nth-child(2){opacity:0}
.hamb.open span:nth-child(3){transform:translateY(-5px) rotate(-45deg)}
```

Per the audit playbook, movement with no `prefers-reduced-motion` handling is a finding. Reduced motion means fewer and gentler animations, not zero — keep transitions that aid comprehension, remove position changes. Here the correct shape is: keep the state change (bars become an X), drop the movement.

Note: this plan depends on plan 002 — it edits the same lines (49-52). Execute AFTER 002. After 002, line 49 reads `transition:transform 200ms var(--ease-in-out),opacity 200ms var(--ease-out)`; this plan does not change that line, it only adds a media query after line 52.

Also verified during the audit and NOT a finding: all eight `:hover` rules in `src/styles.css` (lines 30, 35, 37, 45, 47, 66, 139 — e.g. `.opt:hover{border-color:var(--midnight)}`) change only color/border, never transform or position. There is no ungated hover motion to fix, so no `:hover` rule needs gating in this plan.

## Target

The exact end state. Every value spelled out:

```css
/* src/styles.css — target, placed directly after the .hamb.open rules (after line 52) */
@media (prefers-reduced-motion: reduce) {
  .hamb span { transition: none; }
}
```

With reduced motion on, toggling the hamburger swaps bars ↔ X instantly: the state change (including the middle bar disappearing via `opacity: 0`) still happens, but no bar travels or rotates through intermediate positions.

## Repo conventions to follow

- This is the first media query of its kind in the repo. The existing responsive queries sit at the bottom of `src/styles.css` (`@media(max-width:900px)` and `@media(max-width:480px)`), but this rule belongs next to the hamburger rules it governs (after line 52), not at the bottom — proximity beats grouping here because the rule is meaningless without the `.hamb` context.
- The repo has no reduced-motion precedent to imitate. Follow the playbook shape exactly: keep the state change, drop the movement, do not nuke all feedback.

## Steps

1. In `src/styles.css`, directly after the `.hamb.open span:nth-child(3)` rule (line 52), add the media query from the Target section verbatim:
   ```css
   @media (prefers-reduced-motion: reduce) {
     .hamb span { transition: none; }
   }
   ```
2. Do not change lines 49-52 themselves, and do not touch any `:hover` rule.

## Boundaries

- Do NOT touch `src/App.jsx` or any other file — CSS only.
- Do NOT add reduced-motion handling for the modal, screen swaps, question transitions, or result screen in this plan — those belong to plans 004-007, each of which carries its own reduced-motion step.
- Do NOT gate or change any `:hover` rule.
- Do NOT add new dependencies.
- Dependency: execute AFTER plan 002 (same lines). If plan 002 was skipped, this plan still works unchanged — it does not reference the easing tokens.
- If a step doesn't match the code you find (drift since the commit stamp), STOP and report instead of improvising.

## Verification

- **Mechanical**: run `npm run build` in `/home/hatch/workspace/cat-tryout`. Expected: build succeeds (`✓ built in ...s`); the pre-existing chunk-size warning about the 788 kB JS bundle is expected and unrelated. Run `git diff --stat` — expected: only `src/styles.css` changed, ~5 lines added.
- **Feel check**: run the app, shrink the viewport below 900px so the hamburger appears, and confirm:
  - With reduced motion OFF: the hamburger morph animates exactly as before (200ms ease-in-out, unchanged by this plan).
  - With reduced motion ON (DevTools → Rendering panel → Emulate `prefers-reduced-motion: reduce`): toggling the hamburger swaps bars ↔ X instantly — no bar visibly travels or rotates — while the menu itself still opens and closes and the middle bar still disappears.
- **Done when**: the `@media (prefers-reduced-motion: reduce)` block exists after the `.hamb.open` rules, toggling under reduced motion is instant but still changes state, and the build passes.
