# Quill & Crumb: a bakery and café website (concept)

*Concept project by Emphaino. Quill & Crumb is invented.*

**The problem.** Most small café sites are a photo carousel and a PDF menu. Visitors come to answer three questions: what's good today, when are you open, can I get a table. The page should answer all three without scrolling far.

**What we built.**
- **A full-screen photo hero** with the headline rising in word by word, and a live "Open now / Opens at 7:00" badge worked out from the visitor's clock.
- **Today's bakes** as photo cards: what came out of the oven and when, marked *Sold out*, *Last six* or *In the oven*.
- **A story section** with layered photos that drift as you scroll, a moving strip of the day's bakes, and a gallery you can drag.
- **A menu** with breakfast, lunch and coffee tabs: a sliding indicator, and a photo that cross-fades with each tab.
- **Visit details** with today's hours highlighted and a drawn street map whose pin drops in.
- **Booking** with guests, the next seven days and a time, a live summary ("Table for 2, today at 12:30") and a clear demo confirmation.

**Design decisions.** Warm espresso, cream and a baked-crust accent, Fraunces for a soft, modern serif voice and DM Sans for reading. Motion is smooth and purposeful (staggered reveals, gentle parallax, image zoom on hover) and switches off for visitors who prefer reduced motion.

**Checks.** Tested in Chrome at desktop and phone widths: no horizontal scrolling, no console errors, the booking flow and its validation work, and every control can be used with a keyboard.

**Honest limits.** The booking form validates but sends nothing, and says so. On a client build it would connect to email or the café's booking system.
