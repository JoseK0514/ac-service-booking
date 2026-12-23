# JR Climate Solutions booking site

Customers request an AC visit in Spanish or English. The owner confirms requests, plans the week and sets his own prices.

The customer screens save to a database through a server. The owner screens still run on example data in one browser tab, because there is no owner sign-in yet. A private test site runs on Vercel. No messages are sent.

## Run it

```sh
npm install
npm run demo
```

| Command | What it does |
| --- | --- |
| `npm run demo` | Opens the example preview with both sides, customer and owner. Needs no database. |
| `npm run dev` | Opens the real customer site with its server and a database |
| `npm test` | Checks the booking and price rules |
| `npm run test:db` | Checks double bookings, saving and customer privacy on a temporary Postgres. Needs Postgres 15 or later installed. |
| `npm run build` | Checks types and writes the real customer site to `dist/` |
| `npm run build:demo` | Writes the example preview as one file, `dist-demo/index.html` |

`npm run dev` starts a temporary Postgres with example times and removes it when you stop. To use another database, put `DATABASE_URL` in `.env.local`. Git ignores that file.

In the example preview, the bar at the top switches between **Cliente** and **Dueño**. **Datos de ejemplo** moves the preview clock, so you can see a late reply or an expired offer, and starts over.

## Where to change things

| To change | Edit |
| --- | --- |
| Colors, lettering and the slanted button | `src/styles.css`. The rules for the look are at the top. |
| Wording on a screen | That screen's file. Spanish and English sit side by side in `tx('...', '...')`. |
| WhatsApp messages | `src/messages.ts` |
| Example services, towns, hours and people | `src/domain/seed.ts` |
| Booking rules | `src/domain/`, then run `npm test` |
| Database tables | `db/`. Add a new numbered file for each change. |
| What a customer can do and see | `src/domain/customer.ts`, then run `npm run test:db` |
| Saving and loading | `server/data.ts`, then run `npm run test:db` |
| What the server accepts from a browser | `server/input.ts` |
| Customer screens | `src/customer/` |
| Owner screens | `src/owner/` |
| Logo files | `src/assets/`, cut from a phone screenshot. Replace them with the original artwork. |

Prices are not in the code. The owner enters them in **Ajustes**, and every screen reads the same value.

## What is left before customers use it

- A public web address, and the production database it needs.
- Owner sign-in, and the owner screens connected to the database.
- Customer photos. The real site hides that button until there is private storage for them.
- Email alerts for new requests, backups and a privacy notice.
- Spam protection. Today one phone number can hold two open requests, but nothing stops a program that invents numbers.
- Reading the owner's own calendar.
- The owner's real services, towns, hours, prices, phone and license.

## How the customer side works

- The browser talks to one address, `/api/booking`. The server code is in `server/api.ts`.
- Everyone gets the services, open times and busy times. Busy times carry no name, town or reason.
- A private link adds the one visit it belongs to. Owner notes, history and quotes stay on the server.
- After a lost answer, sending again returns the same visit.
- The screens are the same in both versions. `src/LiveStore.tsx` talks to the server, and `src/DemoStore.tsx` keeps example data.
- Files in `server/` and `src/domain/` write `.ts` in their imports, so Node can run them without a build.

## Database

The development database is the Neon project `ac-service-booking-dev`, on the Free plan in the organization VELANI Native Development. It holds example services, open times through 23 February 2027 and no prices. Use only made-up customers there.

Before real customers use the site, move the project to an organization for this business and put that organization on the Launch plan. Moving it keeps the same connection. Free keeps six hours of history and has no scheduled backups.

## Test site

The Vercel project is `ac-service-booking`. Each push to the development branch updates [the test site](https://ac-service-booking-git-claude-l-b003cb-josekarlo-5933s-projects.vercel.app). Every address asks for a Vercel sign-in with access to the team.

- `api/booking.ts` starts the server on Vercel.
- `DATABASE_URL` is saved in Vercel for preview builds only. The production build has no database until launch, so it opens with "No hay conexión".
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
