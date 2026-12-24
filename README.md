# JR Climate Solutions booking site

Customers request an AC visit in Spanish or English. The owner confirms requests, plans the week and sets his own prices.

Both sides save to one database through a server. The owner signs in with Face ID, a fingerprint or a one-time link. A test site runs on Vercel. The server emails the owner when a customer asks for something. It sends no messages to customers.

## Run it

```sh
npm install
npm run demo
```

| Command | What it does |
| --- | --- |
| `npm run demo` | Opens the example preview with both sides, customer and owner. Needs no database. |
| `npm run dev` | Opens the real site with its server and a database |
| `npm test` | Checks the booking, price and invoice rules |
| `npm run test:db` | Checks sign-in, double bookings, saving, photos, alerts, spam limits, the assistant, erasing and customer privacy on a temporary Postgres. Needs Postgres 15 or later installed. |
| `npm run build` | Checks types and writes the real site to `dist/` |
| `npm run build:demo` | Writes the example preview as one file, `dist-demo/index.html` |

`npm run dev` starts a temporary Postgres with example times and removes it when you stop. To use another database, put `DATABASE_URL` in `.env.local`. Git ignores that file.

To see the owner's side in `npm run dev`, add `#hoy` to the address and ask for a link as `dueno@example.com`. The link appears in the terminal.

In the example preview, the bar at the top switches between **Cliente** and **Dueño**. **Datos de ejemplo** moves the preview clock, so you can see a late reply or an expired offer, and starts over.

## Where to change things

| To change | Edit |
| --- | --- |
| Colors, lettering, corners and motion | `src/styles.css`. The rules for the look are at the top. |
| Wording on a screen | That screen's file. Spanish and English sit side by side in `tx('...', '...')`. |
| WhatsApp messages | `src/messages.ts` |
| Example services, hours and people | `src/domain/seed.ts` |
| Booking rules | `src/domain/`, then run `npm test` |
| Database tables | `db/`. Add a new numbered file for each change. |
| What a customer can do and see | `src/domain/customer.ts`, then run `npm run test:db` |
| What the owner can do | `src/domain/owner.ts`, then run `npm run test:db` |
| Who can sign in, and how | `server/auth.ts` and `server/site.ts`, then run `npm run test:db` |
| What the assistant is told, and its rules | `src/domain/assistant.ts`, then run `npm test` and `npm run test:db` |
| What erasing a customer removes | `src/domain/privacy.ts`, then run `npm run test:db` |
| Which changes the owner hears about, and the email text | `src/domain/alerts.ts`, then run `npm run test:db` |
| Saving and loading | `server/data.ts`, then run `npm run test:db` |
| What the server accepts from a browser | `server/input.ts` |
| Customer screens | `src/customer/` |
| Owner screens | `src/owner/` |
| Logo files | `src/assets/`, cut from a phone screenshot. Replace them with the original artwork. |

Prices are not in the code. The owner enters them in **Ajustes**, and every screen reads the same value.

## What is left before customers use it

- A public web address, and the production database it needs.
- The owner's real email and an email service. Until then, sign-in links and alerts only appear in the server log.
- The owner's choice of how long to keep customer details, in **Ajustes**. Until then nothing is erased by itself.
- Daily backups. Check that the notice still says how long they hold old details.
- Reading the owner's own calendar.
- The owner's real services, prices and license, entered in **Ajustes**, and the hours of the first weeks, published in **Semana**. The test database already has the real phone. Enter it again in the production one.

## How the customer side works

- Hours and prices are the same in every town. The customer chooses the town as part of the address, from the list in `src/domain/towns.ts`.
- The owner publishes hours for each week. No day or closing hour is fixed. A deleted service stays in the database, hidden, when a job uses it.
- The database still has the tables `towns` and `town_prices` and the `town` columns of the hours. Nothing uses them since `db/007_town_in_address.sql`.
- The browser talks to one address, `/api/booking`. The server code is in `server/api.ts`.
- Everyone gets the services, open times and busy times. Busy times carry no name or reason.
- A private link adds the one visit it belongs to. Owner notes, history and quotes stay on the server.
- After a lost answer, sending again returns the same visit.
- The screens are the same in both versions. `src/LiveStore.tsx` talks to the server, and `src/DemoStore.tsx` keeps example data.
- Files in `server/` and `src/domain/` write `.ts` in their imports, so Node can run them without a build.

## Photos

- A customer can add up to four photos after sending a request. The phone shrinks each one, which also removes its location.
- The pictures live in the `photos` table and leave with their visit. No public address opens them.
- `/api/photo` hands one out to the visit's private link or to the signed-in owner.
- All photos together stop at 250 MB, so they never fill the free database and block bookings. Raise `MAX_PHOTOS_SIZE` in `server/api.ts` on a larger plan.

## Emails to the owner

- The owner gets an email when a customer sends a request, asks for a call, asks for another time, accepts or rejects his time, or cancels.
- If the change needs an answer, a second email is scheduled for 30 minutes later. Opening **Hoy** or answering that job stops it.
- An email names the service, town and time. The customer's name, phone and address stay behind the sign-in.
- The alert is saved together with the customer's change, and leaves after the customer has an answer. If an email fails, the server tries three times, then again with the next customer action for 23 hours.
- When a request or a new time waits for an answer, a reminder is scheduled for one hour before the deadline. Looking does not stop it. Answering does.
- **Hoy** says so when the last email did not leave.

## Spam limits

- The details form and the call form have a hidden field. A program that fills it is refused.
- One connection can send 5 new requests an hour and 12 a day. All together, 12 an hour and 30 a day. Past that, the page asks the customer to call. The numbers are at the top of `server/limits.ts`.
- Sending the same request again and changing a visit do not count.
- The `request_counts` table holds a scrambled code of the connection's address for about a day, never the address.
- `npm run dev` runs without these limits.

## The assistant

Customers can ask a question on the booking pages and get a short answer, in Spanish or English. It is off until the owner turns it on in Ajustes, under "Editar negocio".

- It is told what any visitor can already see: the services, the owner's prices, the phone, the open times and the reply deadline. `src/domain/assistant.ts` writes that text and the rules it follows. It never learns anything about a customer or a visit.
- It cannot book, change or cancel. It names a service, and the page offers a link that chooses it.
- No question or answer is saved or written to the log. `server/assistant.check.ts` checks that.
- The answers come from a Claude model, reached through Neon's AI Gateway (`server/model.ts`). Neon's prepaid credits pay for each answer. Below $2 of credit, the panel says it could not answer and shows the phone number.
- The gateway belongs to a separate, empty Neon project, `jrclimate-assistant`, in the Neon organization that holds the AI credits. The booking database stays in its own project.
- `NEON_AI_GATEWAY_BASE_URL` is the branch's gateway address. `NEON_AI_GATEWAY_TOKEN` is a Neon credential with the `ai_gateway:invoke` scope only. `ASSISTANT_MODEL` picks another model of the gateway.
- One connection can ask 15 questions an hour and 30 a day. All together, 40 an hour and 120 a day. The numbers are at the top of `server/limits.ts`. Neon also stops at its own daily spending limit.
- The privacy text gains a part about the assistant while it is on. If who receives the questions changes, change that text in `src/customer/Privacy.tsx` too.
- `npm run demo` answers with one fixed sentence and sends nothing.

## Customer details and privacy

- `#privacidad` tells customers what the site keeps, who sees it and how to have it erased. Puerto Rico's Ley 39-2012 requires a notice and fines one that does not match what the site does. The text, including the lines about invoices, was approved on 23 December 2026. When you change what the site stores or shares, change `src/customer/Privacy.tsx` too, have it approved again and update its date.
- The owner can erase a customer from any closed job. The service, town, date, price and quote stay, and so do invoices and payments without the name. A customer with an unpaid invoice cannot be erased until the owner records the payment or voids it.
- After the time chosen in **Ajustes**, old customers are erased the next time anyone opens the site. The rules are in `src/domain/privacy.ts`.

## How the owner side works

- The owner opens `#hoy`, `#semana`, `#trabajos` or `#ajustes`. Without a session, each one shows the sign-in. Customers see no link to it.
- `#facturas` holds the invoices. See below.
- `/api/owner` checks the session on every request, before it reads anything. Signing out works at once.
- Each button sends one named action. The server checks it with the same rules as the example preview.
- Confirm, decline and cancel carry the time the owner was looking at. If the customer moved it, nothing is saved and the screen shows the new time.
- A repeated tap after a lost answer changes nothing twice.
- The page asks for news each minute and stops after ten minutes without a touch, so the database can sleep.
- A sign-in link lasts 10 minutes and works once. It opens a page with a button, because mail scanners open links by themselves.
- A session lasts 30 days. **Ajustes** lists the saved devices. Removing one signs out every other device.

| Setting | What it holds |
| --- | --- |
| `OWNER_EMAIL` | Who can sign in. Separate several emails with commas. Taking one out closes its access. |
| `AUTH_SECRET` | A random text of 32 characters or more, different for each site |
| `SITE_URL` | The public address. A test site on Vercel finds its own. Saved devices only work on this address, so changing it means saving them again. |
| `RESEND_API_KEY`, `EMAIL_FROM` | The email service, [Resend](https://resend.com), for sign-in links and alerts. Without them, a test site writes both to its private log. A live site sends no link, and **Hoy** says that alerts fail. |

## Invoices

- The owner makes an invoice from a finished job, from a confirmed one, or for a new customer. A draft has no number and the customer cannot see it.
- Issuing gives it the next number and copies the customer's name and address. After that it cannot change. A mistake is voided, and the number stays used.
- The customer opens it from the private link of the visit, `#factura-<visit>-<invoice>`, and can print it or save it as a PDF.
- The owner records each payment by hand. The site takes no payments.
- **Facturas** groups late invoices by customer and writes one WhatsApp reminder for each. Its tone depends on how that customer paid before. It holds the reminder back when the customer paid something in the last 14 days. The owner reads it and sends it.
- An invoice starts without IVU, because the owner works it out separately. They can add it and type the percent on the invoice. Service prices work the same way.
- The payment method is a line the owner types on each invoice.
- **Ajustes** can hold a percent and a payment method that new invoices start with. It also holds the merchant number, the time to pay and the first number. An accountant should confirm what an invoice must show and how long to keep the customer's name on it.
- The rules are in `src/domain/invoices.ts` and the messages in `src/messages.ts`.

## Database

The development database is the Neon project `ac-service-booking-dev`, on the Free plan in the organization VELANI Native Development. It holds example services, open times through 23 February 2027 and no prices. Use only made-up customers there.

Before real customers use the site, move the project to an organization for this business and put that organization on the Launch plan. Moving it keeps the same connection. Free keeps six hours of history and has no scheduled backups.

## Test site

The Vercel project is `ac-service-booking`. Each push to the development branch updates [the test site](https://jrclimate.com). Jose opened jrclimate.com to everyone on 23 December 2026, before launch. jrclimate.com is open through a Deployment Protection Exception, because it points at a branch. www.jrclimate.com forwards to it, and works because Vercel Authentication is set to Standard Protection. That also opens ac-service-booking.vercel.app, which only says "No hay conexión" until launch. Test addresses still ask for a Vercel sign-in. To close the site again, remove the exception.

- `api/` starts the server on Vercel. `vercel.json` sends every sign-in address to `api/auth.ts`.
- jrclimate.com is registered at GoDaddy and uses Vercel's nameservers, so its records are edited in Vercel. It is linked to the development branch. At launch, link it to the production site. `www` already forwards to it.
- Resend sends the owner's links and alerts from `agenda@jrclimate.com`. Nobody reads replies to that address.
- `OWNER_EMAIL` holds a temporary email for testing. Change it to the owner's before launch. A made-up email there would bounce and hurt the name's reputation.
- The settings are saved in Vercel for preview builds only. Use a new `AUTH_SECRET` and a new `RESEND_API_KEY` for launch. The production build has no database until launch, so it opens with "No hay conexión".
- The site signs in to Neon as `booking_site`. That role reads and writes rows, and cannot change or drop tables.

## Project references

- [Improvement plan](outputs/Improvement-plan.md) assesses the prototype and proposes the next steps under the JR Climate Solutions brand.
- [Research report](reports/AC%20installer%20booking%20practices.md) gives the sources behind that plan.
- [Product brief](PRODUCT.md) records the owner's likely workflow and open decisions.
- [Booking rules](outputs/Booking-rules.md) describe the proposed scheduling and recovery behavior.
- [Eight-page design plan](outputs/AC-booking-plan.pdf) shows the earlier customer and owner screens.
- [First prototype](outputs/Alero-AC.html) is the earlier Alero AC design, kept for comparison.
- [Design review](outputs/Design-review.md) explains the original visual decisions and future checks.
- [Agent guidance](AGENTS.md) covers the scope for future development.
