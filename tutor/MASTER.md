# Tutor desk: design system (genjutsu paint, MASTER)

Concept web app by Emphaino. A private tutor's week, students and payments in one screen.

## Theses (stated, not waited on: the owner said "plan it and proceed", so they are marked UNVALIDATED)

**Visual thesis.** A carbon-copy receipt book on cool duplicate paper: pale blue-grey ground, navy-black ink, one carbon blue that marks the primary action and the paid state (a payment is the action this tool exists for), Archivo throughout because its tabular figures set money and serial numbers in straight columns, sharp 4px corners, hairline rules, flat surfaces, dense.
First screen: this week's lessons as a ruled table beside the "who owes what" register, every balance a real figure computed from the lessons marked done and the receipts issued. On a phone the register comes first, then the week, each row keeping its name beside its amount.

**Interaction thesis.** Fast and dry: 120 to 220 ms, ease-out; hover tints a row; no scroll reveals, no parallax, no bounce, no confetti, no sliding toasts.
The one motion: recording a payment tears a receipt off the stub: the new receipt rises 8 px and fades in at the top of the receipt list while the student's balance updates. Reduced motion: it appears in place, no movement.

Allowed patterns: hairline rules; serial numbers (No. 0043) in tabular figures; a dashed tear line on receipts; a cool paper ground (it is duplicate-book paper, not editorial paper).

Set aside: KPI cards over a line chart with a sidebar; a blank minimal list; a school exercise book; a paper planner. Kept: the carbon-copy receipt book, with the attendance register.

## Tokens

| Role | Token | Value |
|---|---|---|
| Paper | `--color-paper` | oklch(97% 0.008 240) |
| Panel | `--color-paper-2` | oklch(94% 0.014 240) |
| Sunken | `--color-paper-3` | oklch(90% 0.02 240) |
| Ink | `--color-ink` | oklch(22% 0.03 255) |
| Ink 2 | `--color-ink-2` | oklch(34% 0.03 255) |
| Muted | `--color-muted` | oklch(47% 0.025 250) |
| Rule | `--color-rule` | oklch(84% 0.02 245) |
| Carbon (action, paid) | `--color-accent` | oklch(47% 0.16 262) |
| Carbon deep | `--color-accent-deep` | oklch(39% 0.14 262) |
| Carbon soft | `--color-accent-soft` | oklch(91% 0.04 262) |

- **Type:** Archivo 400/500/700, fixed app scale (ratio 1.2): 13, 14, 16, 19, 23, 28 px. Figures `tabular-nums` everywhere money or time appears.
- **Spacing:** 4 px base; controls 36 px tall with a 44 px hit area; table rows 48 px.
- **Radius:** 4 px on controls and receipts, 0 on tables. No shadows; one hairline per edge.
- **Owes state:** never red. An amount owed is ink with an outlined tag; paid is a carbon-filled tag.

## Data

Saved in the browser (localStorage key `tutor-desk-v1`). A reset rebuilds the demo week around today's date.
