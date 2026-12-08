# Design — CAT CPNS tryout

<!-- impeccable:design-schema 1 -->

World: midnight transit map (`wayfinding-cartography-signage-midnight-transit-diagram`), chosen by the user 2026-12-08 over the assigned Arsip Negara direction. Replaces the previous slate #373A44 + orange #FF9500 world entirely; no token from it survives. Seed: seed:a8178692d3a10808. Surface brief: `.impeccable/surfaces/cat-cpns.md`.

## Tokens (as built)

| Token | Value | Use |
|---|---|---|
| `--midnight` | `#0b1d3a` | Shell ground: top bar, hero, footer, exam trace, primary buttons, selected states |
| `--midnight2` | `#071426` | Line strip under top bar; result journey card ground |
| `--panel` | `#10294f` | Panels on midnight (map card, chips, hover) |
| `--rail` | `#16386b` | Top-bar bottom rule, hover ground |
| `--porcelain` | `#f4f6f8` | Page ground for work boards |
| `--card` | `#ffffff` | Cards, exam card, side panel, options |
| `--ink` / `--ink2` | `#0b1d3a` / `#1b2f4d` | Text on light |
| `--muted` / `--muted-d` | `#44546e` / `#a9bcd6` | Secondary text on light / on dark |
| `--line` / `--line-d` | `#d8dee8` / `#24406e` | Borders on light / on dark |
| TWK scarlet | `#e03131` on light, `#ff5a5a` on dark | TWK line, chips, mode dot |
| TIU cobalt | `#2e6be6` on light, `#5b9bff` on dark | TIU line, focus ring, links |
| TKP amber | `#e69a00` stroke, `#7a5200` text on light, `#ffb020` on dark | TKP line, ragu-ragu flag, year-adjacent accents |
| Pass green | `#1e7a46` on light, `#34d17b` on dark | Answered stations, resume card, LULUS terminus |
| Fail red | `#b91c1c` | Timer under 10 minutes, wrong answers, TIDAK LULUS |

Type: humanist system stack — `'Segoe UI', 'Trebuchet MS', Verdana, system-ui, sans-serif`. No webfont is fetched. Numbers that are data (timer, scores, timetable) use `font-variant-numeric: tabular-nums`. Headings: 800 weight, 34px hero / 20px card / 18px question, balanced, no kicker above any heading.

Shape: flat enamel. Cards radius 20px, buttons pill (999px), station dots are circles, lines bend only at 45°/90°. No gradients, no glow, no offset block shadows.

## Components

- **Top bar (midnight):** logo with three line dots (scarlet/cobalt/amber), nav (Beranda, Formasi CPNS, Rumus & Materi, Pembahasan, Riwayat Saya), user chip + Masuk/Buat Akun/Keluar, hamburger ≤900px. A 3-line strip (scarlet/cobalt/amber) runs under it.
- **Journey map (`JourneyMap`, SVG):** three routes converge through one interchange circle into a shared trunk to the terminus. Stations are small circles; the terminus is a green pill (LULUS) or scarlet pill (TIDAK LULUS) on the result screen. Home legend names each line with its question count.
- **Exam trace (`ExamTrace`, SVG):** one polyline in three coloured segments with 45° elbows at TWK→TIU and TIU→TKP boundaries; a white marker with a line-coloured core rides it by question progress. Labels underneath name each line and the terminus.
- **Journey planner (home card):** package picker (A–G as stations, selected = midnight border + interchange dot), mode rows with a line dot per mode (full = green, TWK scarlet, TIU cobalt, TKP amber), subtopic drill select.
- **Timetable board:** 4-cell board (980 soal / 7 paket / 110 soal / 100–110 mnt) replacing the old stats strip.
- **Question palette:** station dots — circles, 38px. Answered = green fill, ragu-ragu = amber ring, current = cobalt outline.
- **Option buttons:** full-width, white, midnight border on hover/selected, selected fill is the blue tint `#e8eef7`. Letter prefix in midnight 800.
- **Result:** midnight journey card (map with all stations lit, terminus pill) above the score table (TWK/TIU/TKP vs passing grade, LULUS/TIDAK LULUS).
- **Review:** per-question cards with full border + tint by state (green correct, red wrong, amber unanswered); category chips coloured per line; year chip is plain porcelain with a line border.
- **Tables:** blue-tint header row (`#e8eef7`), tabular numerals, 14px.
- **States:** focus-visible is a 3px cobalt outline; `::selection` is midnight with white text; disabled buttons at 50% opacity; timer turns red under 10 minutes; empty history shows a plain muted sentence.

## Responsive

- ≤900px: nav hides, hamburger opens a midnight dropdown; exam grid collapses to one column, side panel goes static; package grid 2 columns; timetable 2×2.
- ≤480px: top bar 56px, logo 16px, timetable margin tightens.
- Top bar stays one line at all widths (nowrap + ellipsis).

## What was removed

Slate `#373A44`, orange `#FF9500`, Poppins (font link removed from `index.html`), lavender panel `#DCE0EC`, hero-metric strip, kicker labels, one-sided border bars, emoji as icons (timer and flags are text/SVG).

## Verification (2026-12-08)

- Detector: `impeccable detect --json src/App.jsx src/styles.css` → `[]` (0 findings).
- Build: `npm run build` passes (dist/index.html 0.60 kB, CSS 11.78 kB, JS 788.34 kB; chunk-size warning only, pre-existing from the 980-question bank).
- Preview served HTTP 200 at `localhost:4173/cat-cpns-tryout/`; built bundle contains the new map strings and midnight token, and zero occurrences of the old tokens.
- `impeccable shot` could not run: no Chrome/Chromium on this VM, so no screenshot was captured — visual check at desktop/mobile widths is still owed before the next deploy.
