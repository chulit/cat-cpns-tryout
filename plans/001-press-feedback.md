# 001 — Add press feedback to all pressable elements

- **Status**: TODO
- **Commit**: 05163b1
- **Severity**: MEDIUM
- **Category**: 3. Physicality & origin
- **Estimated scope**: 1 file (src/styles.css), ~10 lines added

## Problem

No press feedback exists anywhere in the app. A grep for `:active` across `src/` returns zero matches, and no element has a `transform: scale(...)` press state. The sharpest instance is the answer button `.opt` — tapped up to 110 times per full exam — whose only state change is an instant border/background swap on `.sel`, with no transition and no press state.

```css
/* src/styles.css:138-140 — current */
.opt{display:block;width:100%;text-align:left;border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:8px 0;background:#fff;font-size:15px;line-height:1.5}
.opt:hover{border-color:var(--midnight)}
.opt.sel{border-color:var(--midnight);background:var(--tint-blue)}
```

The same absence affects the other pressable elements:

```css
/* src/styles.css:34 — current */
.btn{border:0;border-radius:999px;padding:11px 20px;font-weight:700;font-size:14px;background:var(--midnight);color:#fff}
```

```css
/* src/styles.css:100-102 — current */
.paket{border:2px solid var(--line);border-radius:16px;padding:14px;background:#fff;text-align:left;position:relative}
.paket.sel{border-color:var(--midnight);background:var(--tint-blue)}
```

```css
/* src/styles.css:143-147 — current */
.palette button{border:1px solid var(--line);background:#fff;border-radius:50%;width:38px;height:38px;padding:0;font-weight:700;font-variant-numeric:tabular-nums}
.palette button.done{background:var(--green);border-color:var(--green);color:#fff}
.palette button.flag{box-shadow:0 0 0 3px var(--amber-b)}
.palette button.cur{outline:3px solid var(--cobalt);outline-offset:1px}
```

Per the audit playbook, pressable elements with no press feedback are a finding. The target is `transform: scale(0.97)` on `:active` with `transition: transform 160ms var(--ease-out)`. Keep it subtle (0.95–0.98).

## Target

The exact end state. Every value spelled out:

```css
/* src/styles.css — :root gains one token (add as the last line inside :root, before the closing brace) */
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
```

```css
/* target — one shared rule, placed directly after the .btn rule (src/styles.css:34) */
.btn, .paket, .opt, .palette button { transition: transform 160ms var(--ease-out); }
.btn:active, .paket:active, .opt:active, .palette button:active { transform: scale(0.97); }
```

Pressing any button, package card, answer option, or palette number now dips to 97% scale for 160ms on the strong ease-out curve, then returns. The `.opt.sel` selected state is unchanged — it still swaps border/background instantly on selection; only the press moment animates.

## Repo conventions to follow

- Motion tokens live in `:root` in `src/styles.css:2-11`, alongside the colour tokens. Add new curves there, e.g. `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);`. There are no easing tokens in the repo yet — this plan creates the first one, and plans 002, 004, 005, 006, 007 all reuse it.
- The repo's only existing transition is the hamburger morph at `src/styles.css:49` (`.hamb span{...transition:transform .2s,opacity .2s}`). Imitate its shape (transition on `transform`/`opacity` only, never `transition: all`), but with the tokenised curve and the 160ms press duration from the playbook.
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

1. In `src/styles.css`, add `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` as a new line inside the `:root` block (after the `--tint-amber` line, before the closing `}`).
2. In `src/styles.css`, directly after the `.btn` rule (line 34), add the two shared rules from the Target section verbatim:
   - `.btn, .paket, .opt, .palette button { transition: transform 160ms var(--ease-out); }`
   - `.btn:active, .paket:active, .opt:active, .palette button:active { transform: scale(0.97); }`
3. Do not touch anything else in the file. In particular, do not add a transition to `.opt.sel`, `.paket.sel`, `.palette button.done`, or any `:hover` rule — the press feedback is the only change.

## Boundaries

- Do NOT touch `src/App.jsx` or any other file — CSS only.
- Do NOT change markup/structure — motion properties only.
- Do NOT change the `.opt.sel` selected state, `.paket.sel`, or any `:hover` rule.
- Do NOT add new dependencies.
- Do NOT add press feedback to non-pressable elements (`.card`, `.chip`, `.table`, `.timetable`).
- If a step doesn't match the code you find (drift since the commit stamp), STOP and report instead of improvising.

## Verification

- **Mechanical**: run `npm run build` in `/home/hatch/workspace/cat-tryout`. Expected: build succeeds (`✓ built in ...s`); the pre-existing chunk-size warning about the 788 kB JS bundle is expected and unrelated. Run `git diff --stat` — expected: only `src/styles.css` changed, ~10 lines added, 0 lines removed.
- **Feel check**: run the app (`npm run preview` or `npm run dev`), log in, start any exam, and confirm:
  - Pressing and holding an answer option visibly dips it to 97% scale, and it springs back on release within ~160ms.
  - Pressing a palette number, a package card, and a "Mulai" button shows the same dip.
  - Selecting an answer still swaps border/background instantly (the `.sel` state is not slowed down by the new transition).
  - In DevTools, set playback to 10% (Animations panel) and confirm the press is a clean scale to 0.97 with no fade, no layout shift, and no movement of neighbouring elements.
- **Done when**: every pressable element (`.btn`, `.paket`, `.opt`, `.palette button`) shows a 160ms `scale(0.97)` press on `:active` using the `--ease-out` token, and the build passes.
