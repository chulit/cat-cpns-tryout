# Animation Plans — CAT CPNS Tryout

Audit of the animation surface in `/home/hatch/workspace/cat-tryout` (React 18 + Vite 5, plain CSS), run with the `improve-animations` skill (Emil Kowalski's animation philosophy). Commit audited: `05163b1`.

Recon finding: the entire motion surface was one CSS transition (the hamburger morph). Everything else was static. The audit therefore produced 3 corrective findings and 4 missed opportunities — 7 plans total.

## Plans

| # | Title | Severity | Status |
|---|-------|----------|--------|
| 001 | Add press feedback to all pressable elements | MEDIUM | TODO |
| 002 | Fix hamburger easing to ease-in-out | LOW | TODO |
| 003 | Respect prefers-reduced-motion on the hamburger morph | LOW | TODO |
| 004 | Animate the start-confirmation modal entrance | LOW | TODO |
| 005 | Add a crossfade to screen swaps | LOW | TODO |
| 006 | Add a brief directional slide when changing questions | LOW | TODO |
| 007 | Celebrate the result verdict | LOW | TODO |

## Recommended execution order

001 → 002 → 003 → 004 → 005 → 006 → 007

Execute in number order. Each plan is self-contained and written for a zero-context executor: exact file paths, verbatim current-code excerpts, exact target values, ordered steps, hard scope boundaries, and mechanical + feel-check verification.

## Dependencies

- **003 after 002**: plan 003 edits the same hamburger lines (src/styles.css:49-52) as plan 002. Execute 002 first.
- **004 / 005 / 006 / 007 use the `--ease-out` token created in 001**: each of those plans references `var(--ease-out)` (`cubic-bezier(0.23, 1, 0.32, 1)`). If 001 is skipped, the executor must create that token first — every one of those plans states this as its step 1.
- **002 also uses the `--ease-out` token** (for the hamburger's opacity transition) alongside its own `--ease-in-out` token. If 001 was skipped, 002 creates both tokens (stated in its step 1).
- No other dependencies between plans. Plans 004, 005, 006, and 007 are independent of each other and may be executed in any order after 001.

## Notes for the executor

- Do not execute a plan whose "Commit" stamp (`05163b1`) no longer matches the code you find. If a step doesn't match the code, STOP and report instead of improvising.
- After each plan, run `npm run build` in `/home/hatch/workspace/cat-tryout` and perform the plan's feel check before moving to the next plan.
- Plans change motion properties only, except where a plan explicitly says otherwise (005 adds a `<main>` wrapper; 006 adds a question-content wrapper div and a `goTo` helper; 007 adds classes to existing elements). No plan changes scoring, question data, auth, or copy.
