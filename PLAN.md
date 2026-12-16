# Emphaino concept portfolio: plan

Three concept projects, each a live, clickable piece for the future "Work" section on emphaino.com.
Every page carries a plain sentence in body type: "Concept project by Emphaino, not a real client."
All business names are invented. No invented reviews, ratings, logos or customer counts.

## Shared approach

- **Folders:** `cafe/`, `clinic/`, `tutor/`, one shared `.hallmark/log.json` so the three never repeat a theme or layout.
- **Stack:** plain HTML, CSS and JavaScript per project, no build step. Free to host anywhere (Netlify), loads fast, nothing to maintain.
- **Process per project:**
  1. Plan the page from what a visitor comes to do (Hallmark anatomy), pick one memorable "signature" moment.
  2. Build the hero first, check it, then the rest.
  3. Hallmark `sloplint --render` (8 widths, contrast, focus, reduced motion) until clean.
  4. `unslop-anything` review/detect only, as a second, independent pass (Hallmark rules win on conflicts).
  5. Fresh-eyes review by a subagent, then fixes.
  6. Short case study (`CASE-STUDY.md`): problem, what was built, the decisions.
- **Accessibility floor:** keyboard focus on every control, 4.5:1 contrast, reduced-motion fallbacks, works on a 375 px phone.
- **Photos:** openly licensed library photos (credited in the footer) as stand-ins; swappable later.

## 2. Clinic AI enquiry assistant: "Ferngate Dental" (concept)

- **Shows:** Emphaino's practical-AI offer, a working AI demo clients can try.
- **Job:** a patient asks a question or wants an appointment; the assistant answers, offers slots, and hands reception a clean enquiry.
- **Signature:** the chat in the hero turns a messy patient message into a tidy enquiry card for reception, live.
- **Skill:** Hallmark, theme **Dose** (warm paper, one clinic green, moulded controls). genjutsu `cast` for the chat micro-interactions.
- **Safety:** answers cover admin only (hours, booking, what to bring, costs). Anything about pain, swelling or bleeding gets "call the clinic, or emergency services". No dental advice.
- **Handoff:** the enquiry card is built from the "form that posts nowhere yet" pattern and says it is a demo.
- **AI:** a scripted, on-page assistant (intent matching over a small clinic knowledge base). No API key, no running costs, no abuse risk. The page says so: "Demo runs on a scripted assistant; the client version uses a real AI model."

## 1. Café and bakery website: "Quill & Crumb" (concept)

- **Shows:** the bread-and-butter small-business site: menu, hours, location, table booking, excellent on phones.
- **Job:** visit / reserve a table.
- **Signature:** today's bake board: what came out of the oven this morning and what is already sold out.
- **Skill:** Hallmark, theme **Vellum** (parchment, umber ink, one ultramarine, blackletter heads).
- **Booking:** a reservation form that validates fully, built from the "form that posts nowhere yet" pattern and clearly says it is a demo. Prices on the menu are part of the fiction; no ratings or review counts.

## 3. Web app: "Tutor desk" (concept)

- **Shows:** Emphaino builds real software, not just pages.
- **What it is:** a dashboard for a private tutor: students, this week's lessons, who has paid and who owes, mark a lesson done, record a payment.
- **Skill:** genjutsu `paint` (thesis stated, not waited on; motion stays within the Hallmark Floor: transform/opacity only, reduced-motion fallbacks) (interaction thesis + design system), Hallmark app-screen gates for the sweep.
- **Data:** saved in the browser (localStorage) with a "reset demo data" button, so visitors can click everything and break nothing.

## Order

Café → clinic → tutor app, then a combined review and an index page linking all three.
