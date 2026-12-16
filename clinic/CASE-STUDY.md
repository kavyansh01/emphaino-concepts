# Ferngate Dental: an AI enquiry assistant (concept)

*Concept project by Emphaino. Ferngate Dental is invented; the assistant on this page is scripted.*

**The problem.** Clinics lose patients after hours. Someone with a question at 23:00 finds a phone number that rings out and books elsewhere. Reception spends its mornings answering the same questions: are you open Saturday, is there parking, how much is a check-up.

**What we built.** A complete website for a modern practice, with the assistant built in:
- **A hero with a working assistant**: the headline rises in word by word, the "Open now" badge reads the visitor's clock, and floating cards show the next free slot.
- **Treatments** as cards with custom icons and starting prices, plus an urgent-care card with a phone number.
- **"Asked at midnight, booked by eight"**: the three steps, and a late-night message turning into a tidy note for reception as you scroll.
- **The practice, prices and visit**: a calm interior photo, price tabs with a sliding indicator, today's hours highlighted, and a drawn map whose pin drops in.
- **An "Ask us" button** that appears once you scroll, and every "Book" button opens the booking chat.
- **Safety first.** Pain, swelling, bleeding, a lost filling and similar words stop the conversation and give the clinic's number, NHS 111 and 999. It never gives dental advice. These rules are covered by automated tests.

**Design decisions.** Soft mint and deep green on warm paper, Plus Jakarta Sans, and gentle motion (drifting light, staggered reveals, lifting cards). It feels like a calm, modern practice rather than a cold clinical portal.

**Checks.** Assistant tests pass; tested in Chrome at desktop and phone widths: the booking chat and the urgent reply work, no horizontal scrolling, no console errors.

**On a client build.** The scripted replies are swapped for a real AI model (Gemini or Claude) limited to the clinic's own information, with the same urgent-word guard in front of it, and requests go to the clinic's email or booking system.
