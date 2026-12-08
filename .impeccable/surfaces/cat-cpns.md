# Surface brief — CAT CPNS tryout (home, exam, result, review, history, rumus, formasi)

Mode: Operate. Platform: web (React + Vite, GitHub Pages).

## Direction contract

THESIS: A tryout is a journey with three lines and one destination (LULUS). The UI is a midnight transit map, not a form with decoration. It refuses the category default of a grey exam screen with one accent, and it refuses the previous slate #373A44 + orange #FF9500 world entirely.

OWN-WORLD: Midnight-blue enamel ground (#0B1D3A, darker #071426) for the shell — top bar, hero, footer, exam header. Porcelain white (#F4F6F8) ground for work boards. Four line inks: scarlet #E03131 for TWK, cobalt #2E6BE6 for TIU, amber #E69A00 for TKP, green #1E7A46 for progress and the pass terminus. Lines bend only at 45° and 90°; interchange circles bloom where lines meet. Humanist transit sans from the system stack ('Segoe UI', 'Trebuchet MS', Verdana, system-ui) — no Poppins, no Inter as display. Flat enamel, no gradients, no glow, no shadow halos.

STORY: The visitor sees at once where they are on the journey, which line they are on, how far to the terminus, and what to do next. Every screen is a station on a line: home is the network map, the exam is riding one line station to station, the result is the completed journey map with the terminus reached or missed.

FIRST VIEWPORT: Shell first — a midnight-blue top bar carrying the three-line mark and a live line strip; then the home work areas on porcelain: the network map (three routes with stations = packages A–G and sections, interchange where the lines meet), a journey planner card (choose package + mode = choose route, primary action "Mulai Simulasi" is the terminus button on the chosen route), the timetable board (format, passing grades, counts), and the formasi line. No hero-metric template, no kicker above any heading.

FORM: Challenger world wayfinding-cartography-signage-midnight-transit-diagram, chosen by the user over the assigned Arsip Negara direction. seed: seed:a8178692d3a10808.

Signature interaction: the exam top bar traces the chosen line as you move station to station (question to question); answering a question lights its station; ragu-ragu flags a station for transfer; the result screen is the completed journey map with all three lines arrived and the LULUS / TIDAK LULUS terminus.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Scope and constraints

- All features and data stay identical: 980 questions (550 repo A–E + 220 F–G + 210 drill), local per-account auth, 100-minute timer, palette navigation, ragu-ragu, pembahasan + filters, riwayat, rumus & materi, formasi, passing grade TWK 65 / TIU 80 / TKP 166.
- The world lends only type, palette, density, and the one signature move. Navigation, buttons, inputs, tables, and timers stay standard web components. No costume: no train carriage, ticket machine, or platform bezel as chrome.
- Responsive mobile-first; hamburger at ≤900px; top bar stays one line.
- Old world is anti-reference: no slate #373A44, no orange #FF9500, no Poppins, no lavender panel.
