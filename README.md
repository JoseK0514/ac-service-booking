# JR Climate Solutions booking site

Customers request an AC visit in Spanish or English. The owner confirms requests, plans the week and sets his own prices.

This is a working front end with example data. It has no database, owner sign-in or outgoing messages yet. Everything stays in one browser tab, and closing the tab clears it.

## Run it

```sh
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Opens the site and updates it as you edit |
| `npm test` | Checks the booking and price rules |
| `npm run build` | Checks types and writes one file, `dist/index.html` |

The bar at the top switches between **Cliente** and **Dueño**. **Datos de ejemplo** moves the preview clock, so you can see a late reply or an expired offer, and starts over.

## Where to change things

| To change | Edit |
| --- | --- |
| Colors, lettering and the slanted button | `src/styles.css`. The rules for the look are at the top. |
| Wording on a screen | That screen's file. Spanish and English sit side by side in `tx('...', '...')`. |
| WhatsApp messages | `src/messages.ts` |
| Example services, towns, hours and people | `src/domain/seed.ts` |
| Booking rules | `src/domain/`, then run `npm test` |
| Customer screens | `src/customer/` |
| Owner screens | `src/owner/` |
| Logo files | `src/assets/`, cut from a phone screenshot. Replace them with the original artwork. |

Prices are not in the code. The owner enters them in **Ajustes**, and every screen reads the same value.

## What is left before customers use it

- A database that blocks double bookings, owner sign-in and private links checked by a server.
- Email alerts for new requests, backups and a privacy notice.
- "Sin guardar" on a weak signal, spam protection and reading the owner's own calendar.
- The owner's real services, towns, hours, prices, phone and license.

`src/store.tsx` holds the example data. The database connection replaces that file.

## Project references

- [Improvement plan](outputs/Improvement-plan.md) assesses the prototype and proposes the next steps under the JR Climate Solutions brand.
- [Research report](reports/AC%20installer%20booking%20practices.md) gives the sources behind that plan.
- [Product brief](PRODUCT.md) records the owner's likely workflow and open decisions.
- [Booking rules](outputs/Booking-rules.md) describe the proposed scheduling and recovery behavior.
- [Eight-page design plan](outputs/AC-booking-plan.pdf) shows the earlier customer and owner screens.
- [First prototype](outputs/Alero-AC.html) is the earlier Alero AC design, kept for comparison.
- [Design review](outputs/Design-review.md) explains the original visual decisions and future checks.
- [Agent guidance](AGENTS.md) covers the scope for future development.
