# Quill & Crumb: a bakery and café website (concept)

*Concept project by Emphaino. Quill & Crumb is invented.*

**The problem.** Most small café sites are a photo carousel and a PDF menu. Visitors come to answer three questions: what's good today, when are you open, can I get a table. The page should answer all three without scrolling far.

**What we built.**
- **Today's bake board** as the hero: a ruled day book of what came out of the oven and when, marked *On the shelf*, *Last six*, *Sold out* or *In the oven*. Only a bakery that bakes on site can show this, so it sets the café apart on the first screen.
- **Free tables as buttons** next to the board. One tap pre-fills the booking form with that time.
- **A menu switcher** (breakfast, lunch, loaves) that works with arrow keys, and shows everything in order if JavaScript is off.
- **Hours and directions** as a plain ledger, and a booking form on a single ultramarine band that summarises the table as you choose ("A table for 2, today at 12:30").
- **Phone first:** the board, the slots and every form control re-flow for a 375 px screen.

**Design decisions.** An old-printer look (parchment, umber ink, blackletter headings, one ultramarine pigment) instead of the usual cream-and-serif café template. No stock "latte art" shots: one photo of dough on the bench, one of the buns.

**Checks.** Hallmark render lint at five sizes (0 fails), unslop-anything static scan (clean), and an independent design review (7 findings, 6 fixed). Keyboard focus on every control, reduced-motion fallbacks.

**Honest limits.** The booking form validates but sends nothing, and says so. On a client build it would connect to email or the café's booking system.
