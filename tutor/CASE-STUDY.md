# Tutor desk: lessons and payments for a private tutor (concept)

*Concept web app by Emphaino. The students are invented; the data lives in your browser.*

**The problem.** Private tutors run their business from a paper diary, a notes app and their memory of who has paid. Chasing money is awkward when you're not sure of the number.

**What we built.** A product page that leads into a working web app, not a mock-up.

The product page (`index.html`):
- A bold animated hero whose screenshot of the real app tilts flat as you scroll, with floating receipt and "lesson marked done" cards.
- Three feature sections, a fanned stack of numbered receipts, a mini demo where marking lessons done counts the total up and writes a receipt, how it works, and FAQs.

The app (`app.html`):
- **This week:** every lesson in a ruled table. Mark it done, cancel it (with undo) or add a new one.
- **Who owes what:** each student's balance, worked out from lessons marked done minus payments received. It is never shown in alarming red: an amount owed is a plain outlined tag.
- **Receipts:** recording a payment writes a numbered receipt (No. 0043, 0044 ...) that slides off the stub, and the balance updates at once.
- **Students:** rates, totals taught and paid, and adding a new student.
- **Built to be clicked:** tabs live in the web address, the app remembers your changes after a reload, and "Reset demo" puts everything back.

**Design decisions.** Taken from a carbon-copy receipt book rather than the usual dashboard of chart cards: cool duplicate-book paper, navy ink, one carbon blue for payments and the main action, Archivo with tabular figures so money lines up. Dense, fast and dry; the only motion is the receipt tearing off.

**Checks.** Unit tests for every calculation (balances, receipts, validation), a scripted Chrome run of every action, Hallmark app-screen lint (0 findings), unslop-anything scan (clean), genjutsu motion and accessibility audit, and an independent design review. Works on a 375 px phone, where the balances come first.

**On a client build.** Sign-in, a real database, emailed receipts and payment links (Razorpay or Stripe), and reminders for unpaid lessons.
