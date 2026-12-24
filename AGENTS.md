# AC service booking

Prototype handoff • 12 December 2026

## Scope and status

Jose is designing a booking site for a friend's small AC installation business.
Customers choose a service. The owner decides which times to offer each week.
Use this file for orientation. Treat the design recommendations as proposals until the owner confirms them.
Use the development branch of JoseK0514/ac-service-booking for this project.
The current design is the React app in src/. Customer and owner screens save to Postgres through server/. npm run demo opens both with example data and no server.
outputs/Alero-AC.html is the first prototype, kept for comparison. The PDF plan and design review predate both.
Customers get only what customerView in src/domain/customer.ts returns. Test any new field for leaks in server/api.check.ts.
A test site runs at jrclimate.com on Vercel with the Neon development database. Anyone can open it, so treat what people send there as real. It sends real emails to the owner. See README.md.
The owner signs in with a passkey or a one-time link (server/auth.ts). Check the session before reading anything for the owner.
Each owner change is a named action in src/domain/owner.ts, checked in server/input.ts. Test it in server/owner.check.ts.
A customer change that the owner must hear about is an alert in src/domain/alerts.ts. Emails never carry contact details. Test in server/alerts.check.ts.
New requests pass the limits in server/limits.ts. A new place that stores customer details must also be cleared in src/domain/privacy.ts and named in src/customer/Privacy.tsx.
The assistant answers customers' questions with a Claude model through Neon's AI Gateway (server/assistant.ts, server/model.ts). It is off until the owner turns it on in Ajustes. It is told only what src/domain/assistant.ts builds from customerView without a private link, and it cannot book. Never save or log a question. Test in server/assistant.check.ts. Its AI key comes from a separate, empty Neon project, jrclimate-assistant. Keep data out of that project. The privacy text has a part that shows while it is on. Change both together.
Invoice rules live in src/domain/invoices.ts, with tests in invoices.test.ts. An issued invoice never changes: the owner voids it and makes another. The customer never gets a draft. Invoices and prices start without IVU; the owner types the percent and the payment method. Reminders are drafts that the owner sends.
Photos open only through createPhotoApi in server/api.ts. Test it in server/photos.check.ts.
The project has no production site, production calendar or outbound messages to customers.

## Where to look

| Question | Source |
| --- | --- |
| How do I run it, and which flows were checked? | README.md |
| Where is the current interactive design? | src/, started with npm run demo (both sides) or npm run dev (the real site with a database) |
| Where do the booking rules live in code? | src/domain/, with tests in rules.test.ts |
| How is a booking saved? | server/api.ts for requests, server/data.ts for saving, db/ for the tables |
| What did Jose tell us? | PRODUCT.md |
| How should both sides work? | outputs/AC-booking-plan.pdf |
| What are the booking and scheduling rules? | outputs/Booking-rules.md |
| Which prior design issues led to changes? | outputs/Design-review.md |
| Which values are examples? | The plan's walkthrough and owner decisions |
| What may be shared? | The PDF uses fictional examples and a generated photo |

Use only fictional details. Closing the tab clears the example preview.
In the example preview, the Dueño button switches roles in the same tab. It supplies no access control.
Write copy in Spanish and English together with tx(es, en). Address customers as usted and the owner as tú.
Keep the customer's view and the owner's draft and published hours distinct.

## Design context

Design for a person scheduling field visits from a phone and a customer using a shared link.
Give this business an independent identity. Jose rejected the visual overlap with Yavi and NEVORA.
Jose replaced the first hard-edged black look on 23 December 2026. The current look is calm and light: cool page, white cards, soft lines, normal-width Archivo.
The colors come from the logo since 24 December 2026: its night blue, its bright blue and the pale ice of its wave. This round is on the session branch and awaits Jose's approval before it goes to jrclimate.com.
The night blue belongs to the brand bar, the footer and the owner's sign-in page only. The name goes next to the mark, which reads "JRO" alone.
Blue marks what is chosen and what to press. A chosen thing always has the pale blue fill and blue border. The wave's light blue (`wave`) is only for drawings, never for words or anything to press. Red marks a problem. Booked time in the owner's week is gray.
The browser tab and home screen icon is a flat "JR" in public/. The full mark is too wide to read there.
Icons come from src/ui/Icon.tsx, service drawings from src/ui/ServiceArt.tsx and dates from src/ui/DayTile.tsx. Draw a missing one in the same style. Do not add an icon library.
The phone bar holds five places. Ajustes sits in the top bar on a phone.
Anything to press has the `edge` outline, which stays visible outdoors. A card holds content: soft line, no shadow. Corners are small. A paper the customer keeps (the visit, an invoice) divides its parts with dashed lines and ends with who issued it.
The services on the first page are one list, not separate cards. A service's drawing is off until it is chosen. Then its louver turns blue and its lamp lights.
The time step shows quiet days. A day speaks only when it is full or has one time left. Only open times show, large, under Mañana, Tarde or Noche. One line counts the taken ones.
The large heading (`text-display`) is for the first page and the answer on the visit page only.
Take colors, sizes and corners from the tokens in src/styles.css. Use its card, tile, field and press utilities.
Every control in a customer step fills the same column. The main button (Action) stays in view and is never cut.
Jose rejects generic or templated UI. No yellow or tinted alert boxes, gradients or pills. Write a notice as a plain sentence.
Show the phone number itself on the call button.
The privacy link always reads "Política de privacidad" / "Privacy policy". It stays a small line at the bottom of the page (Legal in src/customer/Privacy.tsx) and opens a panel that slides up from the bottom. #privacidad shows the same text as a page.
Every wait shows itself. A Button whose onClick returns a promise shows the thin moving line and ignores more taps; a form's button takes `busy`. Loading pages use the outlines in src/ui/Loading.tsx. Update them when a page's layout changes.
Motion stays under 0.3 seconds, with one exception that Jose asked for: the air that crosses the card once when a request is received or a visit is confirmed (src/customer/Breeze.tsx). It never delays the words. Snowflakes and a solid date only mean confirmed. All motion stops when the phone asks for less motion. Never put `enter` around the fixed main button.
The assistant is a panel with one question box at the top and the answers as plain text below, newest first (src/customer/Assistant.tsx). No bubbles, avatars or typing dots. It says that a program answers and keeps the phone number in view.
Jose also removed the line under "¿Qué necesita?", the promise to confirm the cost and the example emergency hours. A blank price reads "El precio se determina según la cotización".
Jose removed the towns and veteran lines from the first page. Do not add them back. The logo already says veteran owned.
The owner has no service towns and no hours or prices by town. The early prototype made those up. The town is only part of the address, in step 3. Do not build a rule on an example value before the owner confirms it.
Use service names the owner verifies. The sample mark, hours and installation photo are illustrative.
Use plain language about what the visit covers and who confirms it.
An estimate appointment and the later installation are separate commitments.

## Proposed booking rules

- The owner's hours change every week. Never assume fixed days or a closing hour. Services are the owner's to add, edit and delete. A deleted one that a job uses is only hidden (`removed`).
- The repository is public. The real phone number lives in the database only. The code keeps the 555 example.
- Never write prices into code, designs or sample data. The owner enters them in settings, and the booking pages show his values.
- Start with one schedule and an owner who confirms incoming requests.
- Publish available windows for a service. Keep drafts private.
- Let the owner copy open hours into a draft. Recheck exceptions and existing work before publication.
- Hold one chosen window on submission while the owner reviews it. Set an expiry.
- A customer request may become a confirmed visit, an alternate offer or a closed request.
- Store one job record across intake, estimate and installation, with separate visits.
- Capture calls and chat referrals through the same availability checks as public requests.
- Keep confirmed work when the owner edits the week. Move a visit in one transaction.
- Review the current plan for the release, expiry and retry cases before changing a state.
- Confirm WhatsApp usage with the owner. A message draft is not delivery evidence.

## Before implementation

Establish the real service menu, arrival windows, crew capacity and travel allowance.
Confirm the language, visit fee policy, normal reply time, cancellation terms and contact channel.
Ask which calendar contains current commitments before proposing synchronization.
Inspect the target repository and its local agreements before selecting libraries or running scripts.
Run npm test, npm run test:db, npm run build and npm run build:demo after a change. The repository has no CI.
Database changes go in a new numbered file in db/. Apply it to the Neon project ac-service-booking-dev too.

## Verification priorities

Exercise two requests for the last opening and a retry after a lost response.
Test copying a week containing a closed day, a blocked interval and a confirmed installation.
Check that expired offers and canceled visits cannot overwrite later decisions.
Keep contact details out of public availability. Scope the customer's access to one job.
Use fictional contacts, isolated data and simulated delivery when testing.
Check customer and owner layouts on a narrow phone, with large text and a keyboard.
Use the plan's pilot tasks as future acceptance checks with the owner and customers.
