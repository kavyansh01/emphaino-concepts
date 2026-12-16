# Ferngate Dental: an AI enquiry assistant (concept)

*Concept project by Emphaino. Ferngate Dental is invented; the assistant on this page is scripted.*

**The problem.** Clinics lose patients after hours. Someone with a question at 23:00 finds a phone number that rings out and books elsewhere. Reception spends its mornings answering the same questions: are you open Saturday, is there parking, how much is a check-up.

**What we built.**
- **An assistant in the hero**, not a chat bubble in a corner. It answers hours, prices, directions and new-patient questions, and takes appointment requests in four short steps.
- **A note for reception.** A messy late-night message becomes a tidy, pharmacy-style label (what for, when, who, number), stamped and ready at 08:00. Reception confirms every booking; the assistant never books on its own.
- **Safety first.** Any mention of pain, swelling, bleeding, a lost filling and similar words stops the conversation and gives the clinic's number, NHS 111 and 999. It never gives dental advice. These rules are covered by automated tests.
- **Keyboard and phone ready:** press `/` to ask, every control has a focus state, and the layout works on a 375 px screen.

**Design decisions.** Warm daylight paper, one pharmacy green, moulded controls and a stamped label. It feels like a calm kitchen table, not a cold clinical blue portal. Missed and urgent states are never red.

**Checks.** Hallmark render lint (0 fails), unslop-anything scan (clean), a real browser run of the booking and urgent flows, and an independent design review (8 findings, all fixed).

**On a client build.** The scripted replies are swapped for a real AI model (Gemini or Claude) limited to the clinic's own information, with the same urgent-word guard in front of it, and requests go to the clinic's email or booking system.
