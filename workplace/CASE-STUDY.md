# Halden & Rowe: a workplace design firm's website (concept)

*Concept project by Emphaino. Halden & Rowe is invented; its projects, prices and phone number are examples.*

**The problem.** A firm that designs and builds offices sells six-figure projects, yet most of its leads arrive as a one-line contact form: "we need an office, can you help?". The first call is spent working out basic numbers, and serious buyers can't see what a project would cost before they talk to anyone.

**What we built.**
- **A poster hero**: the headline rises word by word, a large office photograph is revealed behind orange measuring lines, and a "quick scope" card shows a real estimate.
- **How a project runs**: four stages with their weeks, and an orange guide that fills as you scroll.
- **The office scoping tool** (the centrepiece): team size, office days, how the team works and the finish level go in. A to-scale floor plan redraws live with desks, meeting rooms, phone booths, a kitchen and a reception, alongside floor area, budget and timeline.
- **Example spaces** as an index that opens into the brief, with a photo that follows the pointer.
- **A studio section** in the Loop, and a **brief form** that carries the estimate, with intro-call slots in Chicago time and a clear demo receipt.

**Design decisions.** Drafting-paper white with a dot grid, crop marks on every photograph and card, and one cadmium orange for the action and the construction lines. Hedvig Letters Serif for headings and Geist for reading. It should feel like a firm that measures before it draws.

**Checks.** The scoping arithmetic has automated tests: more office days never means fewer desks, a richer finish costs more and takes longer, and bad input is clamped. Tested in Chrome at 375, 768, 1280, 1440 and 1920 px:
- no horizontal scrolling and no console errors;
- the keyboard reaches every control with a visible focus ring;
- the form validates;
- it works with reduced motion and with scripts off.

**On a client build.** The rates and rules of thumb come from the firm's own past projects. The brief goes to their CRM or inbox, and the intro-call slots come from a real calendar.
