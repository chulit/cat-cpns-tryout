# 002 — Fix hamburger easing to ease-in-out

- **Status**: TODO
- **Commit**: 05163b1
- **Severity**: LOW
- **Category**: 2. Easing & duration
- **Estimated scope**: 1 file (src/styles.css), 2 lines changed + 1 token added

## Problem

The hamburger morph — the app's only animation — specifies no timing function, so it runs on the browser-default `ease`. A morph on screen must use `ease-in-out`, and built-in CSS easings are too weak for deliberate motion.

```css
/* src/styles.css:49 — current */
.hamb span{display:block;width:18px;height:2px;background:#fff;margin:3px 0;transition:transform .2s,opacity .2s}
```

The morph itself (bars → X) is at `src/styles.css:50-52`:

```css
/* src/styles.css:50-52 — current */
.hamb.open span:nth-child(1){transform:translateY(5px) rotate(45deg)}
.hamb.open span:nth-child(2){opacity:0}
.hamb.open span:nth-child(3){transform:translateY(-5px) rotate(-45deg)}
```

Duration 200ms is NOT a finding — it is within the under-300ms UI budget, so the duration stays at 200ms. Only the easing changes.

## Target

The exact end state. Every value spelled out:

```css
/* src/styles.css — :root gains one token (add as a new line inside :root, after --ease-out if plan 001 is done, otherwise after the --tint-amber line) */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
```

```css
/* src/styles.css:49 — target */
.hamb span{display:block;width:18px;height:2px;background:#fff;margin:3px 0;transition:transform 200ms var(--ease-in-out),opacity 200ms var(--ease-out)}
```

The morph now eases in-out on the transform (strong curve `cubic-bezier(0.77, 0, 0.175, 1)`) and eases out on the opacity, both over 200ms.

## Repo conventions to follow

- Motion tokens live in `:root` in `src/styles.css:2-11`, alongside the colour tokens. Add new curves there. Plan 001 creates `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` — if plan 001 has already been executed, place `--ease-in-out` directly after it; if plan 001 was skipped, create BOTH tokens in this plan (see step 1).
- Exemplar of the token block to extend (verbatim, `src/styles.css:2-11`):

```css
:root{
  --midnight:#0b1d3a; --midnight2:#071426; --panel:#10294f; --rail:#16386b;
  --porcelain:#f4f6f8; --card:#ffffff; --ink:#0b1d3a; --ink2:#1b2f4d;
  --muted:#44546e; --muted-d:#a9bcd6; --line:#d8dee8; --line-d:#24406e;
  --scarlet:#e03131; --scarlet-b:#ff5a5a; --cobalt:#2e6be6; --cobalt-b:#5b9bff;
  --amber:#e69a00; --amber-ink:#7a5200; --amber-b:#ffb020;
  --green:#1e7a46; --green-b:#34d17b; --red:#b91c1c;
  --tint-blue:#e8eef7; --tint-green:#e6f4ec; --tint-red:#fdecec; --tint-amber:#fdf3dc;
}
```

## Steps

1. In `src/styles.css`, add `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);` inside the `:root` block. If `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` is not already there (plan 001 not executed), add it on the line directly above `--ease-in-out` — the new transition in step 2 references both tokens.
2. In `src/styles.css:49`, replace the transition value only, so the rule reads exactly:
   `.hamb span{display:block;width:18px;height:2px;background:#fff;margin:3px 0;transition:transform 200ms var(--ease-in-out),opacity 200ms var(--ease-out)}`
   Do not change the `200ms` duration, the `width`/`height`/`background`/`margin`, or the `.hamb.open` rules at lines 50-52.

## Boundaries

- Do NOT touch `src/App.jsx` or any other file — CSS only.
- Do NOT change the 200ms duration.
- Do NOT change the morph geometry (`translateY(5px) rotate(45deg)` / `translateY(-5px) rotate(-45deg)`).
- Do NOT add new dependencies.
- If a step doesn't match the code you find (drift since the commit stamp), STOP and report instead of improvising.

## Verification

- **Mechanical**: run `npm run build` in `/home/hatch/workspace/cat-tryout`. Expected: build succeeds (`✓ built in ...s`); the pre-existing chunk-size warning about the 788 kB JS bundle is expected and unrelated. Run `git diff --stat` — expected: only `src/styles.css` changed.
- **Feel check**: run the app, shrink the viewport below 900px so the hamburger appears (see `@media(max-width:900px)` in `src/styles.css`), and toggle the menu open and closed several times, including rapidly mid-morph, and confirm:
  - The bars-to-X morph now moves with a deliberate ease-in-out (fast start, gentle settle) instead of the weak default `ease`.
  - The middle bar still fades out on the ease-out curve.
  - Rapid toggling mid-morph retargets smoothly from the current state (CSS transition behaviour) and never jumps or restarts from zero.
  - In DevTools, set playback to 10% (Animations panel) and confirm the transform runs 200ms on `cubic-bezier(0.77, 0, 0.175, 1)`.
- **Done when**: `.hamb span` transitions `transform 200ms var(--ease-in-out), opacity 200ms var(--ease-out)`, both tokens exist in `:root`, and the build passes.
