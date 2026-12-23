# Booking rules for JR Climate Solutions

Version 2 • 23 December 2026 • Proposed, the owner confirms the values

This file is the only source for booking rules. If the plan, the PDF or the research report says something different, follow this file. Customer and owner screens follow these rules through the server and database. Email alerts and deadline reminders to the owner work. Messages to customers are not built.

## 1. The owner controls the business details

Prices, services, visit lengths, reply times and contact numbers are settings. Never write them into code, designs or sample data. The owner changes them from his phone, previews the customer page and publishes.

### Services and prices

| Setting | Choices |
| --- | --- |
| Service | Name and description in Spanish and English, on or off. The owner adds, edits and deletes services. |
| Price type | Fixed, starting at, per unit, quoted after the visit, or free |
| Amount | Typed by the owner |
| IVU | Included or added. The owner chooses, with no default. |
| What it covers | Short text, plus whether the visit fee is credited to the job |
| Visit length | Minutes, plus extra minutes for each additional unit |

Price rules:

- **Empty price:** the customer sees "El precio se determina según la cotización." Never show $0 or "Gratis" because a field is blank.
- **Free:** shown only when the owner chooses it. It must mean no charge under any condition.
- **Where it appears:** the service card, the review step, the visit page and the prepared WhatsApp messages. All of them read the same setting.
- **Price changes:** each request keeps the price the customer saw when sending it. A new price applies to new requests only.
- **Change during booking:** if the price changes before the customer sends, show the new one on the review step and ask them to accept it.
- **Per unit:** show the calculation as an estimate. The final amount comes from the owner's quote.
- **Rebates:** never subtract one from a price.
- **History:** save who changed a price and when.

- **Deleting a service:** customers stop seeing it at once. Jobs that used it keep its name, time and price.

## 2. The week

- The owner's hours change every week (confirmed December 23, 2026). There are no fixed days and no closing hour. Any day can have hours, from 6 AM to 8 PM.
- **Hoy** reminds the owner when next week has no published hours.
- The hours of one day can go to other days of the same draft. Times that hold a visit stay as they are.
- The owner publishes **arrival windows**. Each one has a date, start and end, work length and status.
- Each window takes **one visit**. The customer sees the arrival range. The owner also sees the time reserved.
- Copying a week brings over the windows. It leaves out customers, blocks and one-time closures.
- A draft stays private until the owner previews and publishes it. Publishing never changes a held or confirmed visit.
- Default booking range: one working day's notice, up to three weeks ahead. A day with published hours is a working day, even on a weekend.

### Spacing between windows

The arrival window absorbs delays. Don't add it to every visit as dead time.

- **Space window starts by work time plus travel time.** For 60 minutes of work and 30 of travel, starts need at least 90 minutes between them.
- **Suggested day:** 8–9, 10–11, 1–2 and 3–4. That fits four estimate visits with lunch. The old rule fit three.
- **Example:** with windows at 9–10 and 11–12, he arrives at 10:00, the latest time allowed. He works 60 minutes, drives 25 and arrives at 11:25, inside the second window.
- **Before a fixed start,** such as an installation at 1:00, reserve through the end of the arrival window plus work and travel.
- **Last visit:** customers see every window the owner publishes, even for a long job at the end of the day. The owner sees the length of the work before confirming, and can suggest another time.
- Hours and prices are the same in every town. The town is part of the customer's address.

### Jobs with several units

Ask for the number of units: 1, 2, 3 or 4 or more. Work out the length from the owner's settings. If the job needs more than one window, show only starts with enough open windows in a row and reserve all of them. If none fit, offer a call.

## 3. Request statuses

| Status | Slot | Customer sees | Leads to |
| --- | --- | --- | --- |
| Requested | Held | Not confirmed yet, with the reply deadline | Confirmed, Offer sent, Late reply, Declined, Withdrawn |
| Late reply | Released | "Aún no hemos confirmado su visita. Puede esperar nuestra respuesta o elegir otra hora." | Confirmed if still free, Offer sent, Requested with a new time |
| Offer sent | One offered time held | The new time, with accept and reject buttons and a deadline | Confirmed, Needs follow-up |
| Confirmed | Booked | Visit confirmed | Completed, Moved, Canceled, Customer not available |
| Needs follow-up | None | Choose another time or contact us | Requested, Offer sent, Closed |
| Call requested | None | We will call. No visit is reserved. | Requested, Confirmed, Closed |
| Completed | Finished | Visit complete | Quote result |

### Reply deadline

Default: reply by 7 PM for requests before 4 PM, otherwise by noon the next working day. Remind the owner one hour before, unless he already answered. The owner can change both times.

### Late reply

1. At the deadline, release the slot so other customers can take it.
2. Keep the request at the top of the owner's Today screen.
3. Tell the customer on the visit page. They can wait or choose another time.
4. **Slot still free:** Confirm books it again and confirms it in one step.
5. **Slot taken:** turn Confirm off and open Suggest another time.
6. **Customer already chose another time:** show only the new request.
7. **After 6 PM the day before the visit:** Confirm turns off, and the owner must call the customer.

### Suggest another time

- **One time per offer, and hold it.** Holding several would tie up a one-person calendar.
- **Deadline:** four hours, counted from 8 AM to 8 PM. An offer sent at 7 PM ends at 11 AM the next day. It never runs past 6 PM the day before the offered visit.
- **For a request that isn't confirmed,** release the original time when the offer goes out.
- **For a confirmed visit,** keep the original time until the customer accepts the new one.
- **Customer accepts:** confirm at once. The owner doesn't approve his own offer.
- **Offer expired or time taken:** say so clearly, then show open times and a WhatsApp button.

## 4. Quick block and quick visit

Most double bookings will start with a WhatsApp message or a call, so these are the most important owner actions.

- Tap an open window, then choose **Bloquear** or **Visita rápida**.
- Bloquear needs nothing else. A reason is optional.
- Visita rápida needs a name or a phone number. Everything else can wait.
- Goal: under 15 seconds, with one hand.
- Mark quick visits as incomplete until they have an address.
- With a weak signal, show "Sin guardar" until the server confirms. Never show a block as saved when it isn't.

An exported calendar feed won't stop customers from booking over his personal appointments. If he uses Google Calendar, plan to read his busy times into the site. Confirm this with him before the build.

## 5. What the customer enters

| Step | Fields |
| --- | --- |
| Service | Service. Units for cleaning, repair and installation. Unit type, optional: Mini split, Central, Consola o ventana, No sé. |
| Time | Day, arrival window, or "Ninguna me sirve" |
| Details | Name, phone, address, town, urbanización or barrio. Optional: landmark, floor, and gate or access control. |
| Review | Everything above, the price text and how the business uses the data |
| After sending | Optional photos and location pin |

- **Floor choices:** Primer piso, Segundo piso o techo, Apartamento.
- **Location pin:** ask "¿Está en la casa ahora?" before using the phone's location. Directions uses the pin when there is one. A pin sent by WhatsApp stays in the chat, so give the owner a place to paste it.
- **Photos:** shrink them on the phone before upload, keep the unit label readable and remove hidden location data. A failed photo never affects the request.
- **Phone numbers:** save every number in one format, +1 and ten digits, so the limit on open requests can't be avoided with spaces or dashes.
- **Spam:** use a hidden trap field and request limits first. Add a challenge only if spam gets through. Proposed limits: 5 new requests an hour and 12 a day from one connection, 12 an hour and 30 a day in total. Past that, ask the customer to call.
- **Urgent help:** if the owner offers repairs, show "¿Emergencia o unidad botando agua? Llame o escriba por WhatsApp." Show hours only when the owner types them in **Ajustes**.

## 6. The day of the visit

- **Prepared WhatsApp messages:** Confirm, Suggest another time, On my way with arrival time, and Resend visit link. Opening one isn't proof it was sent, so the owner marks it as sent.
- **Mover visitas de hoy:** for storms and power cuts. The owner picks which visits to move, and the site prepares a message for each. Those customers choose first from the next openings, at no charge.
- **Customer changes:** free by private link. For a visit that day, ask them to call.
- **Result:** one tap after each visit: Cotización enviada, Aprobada, Perdida or Sin respuesta. Show a reminder when a sent quote has no answer after two days.
- **Installation:** only the owner books it, after the customer accepts the quote and the equipment, access and cancellation period are checked.

## 7. Technical rules

- Visits, quick visits and blocks share one table, so one database rule covers all of them.
- The database rejects overlapping times for the same crew when the status is held, confirmed or blocked.
- Compare **different job numbers** in that rule. This lets one job keep its original time while holding a replacement that overlaps it.
- Give every block its own job number. In testing, a block without one didn't stop an overlapping visit.
- The rule doesn't stop two confirmed times on the same job. Mark the old one as replaced in the same transaction that confirms the new one.
- The database can't watch the clock. Each booking first releases holds past their deadline, then saves.
- Give each submission a retry key, so a dropped connection can't create two requests.
- Private links are long, random, limited to one job and can be canceled. Opening a link never changes a visit, because chat apps open links to build previews.
- Save an action history: who changed what, and when.
- Use Atlantic time for every date shown.

I tested these database rules on 23 December 2026 in a temporary PostgreSQL 16 database:

| Case | Result |
| --- | --- |
| Move a visit onto part of its own time | Works |
| Hold an overlapping replacement for the same job, without comparing job numbers | Rejected |
| The same, comparing job numbers | Works |
| Late confirm, slot still free | Works |
| Late confirm, slot taken by another customer | Rejected |
| Visit over a block that has a job number | Rejected |
| Visit over a block with no job number | **Allowed, so every block needs one** |

## 8. Owner access and alerts

- Sign in with a passkey. Keep an email link as backup for a lost phone, and protect that email account with two-step sign-in.
- Email the owner about each request, change and cancellation. If he hasn't opened Today or answered after 30 minutes, email him again. A text message could replace that second email later.
- Alert the person maintaining the site when an email fails. The Today screen always shows every request, even if messages fail.
- Say on a privacy page what the site keeps and who sees it. Puerto Rico's Ley 39-2012 requires it.
- The owner chooses how long to keep customer details: 6 months, 1, 2 or 5 years after the last activity. He can also erase one customer when the job is closed. The service, town, date, price and quote stay.
- Back up the database daily and test restoring it before launch.
