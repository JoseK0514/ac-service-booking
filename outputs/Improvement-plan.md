# JR Climate Solutions booking site: assessment and plan

Version 2 • 23 December 2026 • Proposal, no app code written

## Summary

The prototype has a sound base: a short booking flow, a private draft week for the owner and a clear difference between "requested" and "confirmed". It isn't ready to show customers. It is in English only, carries the wrong brand, and leaves the owner unable to call, get directions or suggest another time.

**What changed in version 2:** the owner sets every price from his phone, and nothing in the site has a price written in. The same goes for services, towns, visit lengths and reply times. [Booking rules](Booking-rules.md) is now the only source for how booking works.

Recommended order:

1. Redesign the prototype in Spanish and English with the JR brand, using empty prices and editable settings.
2. Test it with the owner and five customers.
3. Decide whether to build or buy.
4. Build the real version and pilot it with one crew.

I tested 14 screens and one dialog at phone (390 px), small phone (320 px) and desktop width, plus two screens with text at 200%. The [research report](../reports/AC%20installer%20booking%20practices.md) has the sources.

## What exists and what is left

| Area | Today | Left to do |
| --- | --- | --- |
| Choose service, town and time | Works in the prototype | Add services, Spanish and better date picking |
| Send and withdraw a request | Works, one request at a time | Real storage, several requests, private link |
| Owner confirms or declines | Works | Add "Suggest another time", which the customer text already promises |
| Owner plans the week | Draft, copy, preview and publish work for one fixed week | Other weeks, blocking part of a day, adding phone jobs |
| Owner contacts the customer | Phone and address are plain text | Call, WhatsApp and Directions buttons |
| Jobs list | Read-only | Search, notes, next step, quote result, installation date |
| Customer changes a visit | Cancel only | Ask for a new time, add to calendar |
| Hold deadline | Written in the text, never happens | Real deadline and reminder to the owner |
| Prices | "Free" and "No charge" are written into the page | Remove them. The owner enters prices in settings. |
| Quick block and quick visit | Missing | Most important owner feature |
| Database, owner login, messages, privacy notice | None | All of it |

## Design critique

### Problems found

| Finding | Severity | Fix |
| --- | --- | --- |
| English only. Most Puerto Rico customers speak Spanish at home. | Critical | Write Spanish first. Put an "English" switch at the top right that keeps the customer's place. |
| After the owner confirms a visit, the request offers no actions. | Critical | Add Call, WhatsApp, Directions, Move visit and Cancel visit. |
| The phone's Back button leaves the site and loses the form. | Critical | Give each step its own address and save progress. |
| A call request drops the service the customer chose. Once marked complete, it can't become a visit. | Major | Carry the service over and add "Schedule visit". |
| The site promises a free estimate that the owner never approved. | Critical | Show only the price the owner enters. |
| Caguas is preselected, so a Carolina customer can pick the wrong town's times. | Major | Start with no town selected. |
| The form accepted "000-000-0000" as a phone and "zz" as an address. | Major | Check phone numbers. Add urbanización or barrio, plus an optional landmark. |
| The page shows no license, reviews, phone number or real work. | Major | Add them below the services, using only facts the owner can prove. |
| At 200% text, the progress steps run off the left edge. | Major | Replace them with "Step 2 of 4" on small screens. |
| Continue is grayed out with no explanation. | Minor | Keep it active and say what is missing. |
| The owner's tabs sit at the top, away from the thumb. | Minor | Move them to the bottom on phones. |

### Keep

- One main button per screen.
- Real buttons and labels, visible keyboard focus and large touch areas.
- The review step, with an Edit link for each item.
- Private drafts and the customer preview before publishing.
- Plain copy, such as "A call won't reserve a visit."

## New brand direction

**The logo needs simpler versions.** I tested the file you sent:

- The silver lettering fades on white, so the full logo needs a dark background.
- In a 48 px phone header, "Air Conditioning" is under 3 px tall and can't be read.
- The arc around the snowflake can look like a letter O, so "JR" may read as "JRO". Always set the company name beside the small mark.

| Version | Use |
| --- | --- |
| Full logo on black | Footer, estimates, truck, social media |
| Flat JR mark with "JR Climate Solutions" in text | Site header |
| Snowflake or JR alone | Browser tab, phone icon |

The file is a phone screenshot. Ask the designer for the original vector file (SVG, AI or PDF).

**Colors.** Blue replaces rust and cream.

| Color | Use | Contrast |
| --- | --- | --- |
| `#0A4FD6` blue | Buttons, links, selected items | 6.8 to 1 on white |
| `#12151A` near black | Text, header, footer | 18.3 to 1 on white |
| `#4B5563` gray | Supporting text | 7.6 to 1 on white |
| `#00A3FF` bright blue | Accents on black only | 2.7 to 1 on white, too weak for text there |

You rejected any overlap with Yavi and NEVORA. I haven't seen those brands, so tell me if either one uses blue on black.

### Rules against generic UI

- Keep chrome, glow and gradients inside the logo. The interface stays flat.
- Use one accent color. Mark status with words and an icon as well as color.
- Use the owner's real job photos, labeled by town. Remove the generated photo before launch.
- Skip stat counters, "#1" claims, rows of identical icon cards, badges above headlines and decorative animation.
- Keep Hanken Grotesk. It reads well at small sizes and avoids copying the logo's lettering.

## Screen by screen

### Customer

| Screen | Change |
| --- | --- |
| Start | Services first, with the owner's price text. Below them: towns, license, veteran-owned line, reviews and real photos. Three ways to start: request online, WhatsApp, call. |
| Services | Only the ones the owner turned on. Cleaning, repair and installation ask for the number of units. Repairs show an urgent contact line. |
| Time | Town, then day, then arrival window. Always show "Ninguna me sirve". |
| Details | Name, phone, address, urbanización or barrio. Optional: landmark, floor, gate or access control. |
| Request sent | "Recibimos su solicitud. Su visita todavía no está confirmada." Show the reply deadline, then ask for optional photos and a location pin. |
| Visit page | A private link with progress, offered times, change, cancel, calendar and WhatsApp. |

### Owner

| Screen | Change |
| --- | --- |
| Hoy (Today) | Next stop first, with large Call, WhatsApp and Directions buttons. Then late and new requests. Includes "Mover visitas de hoy" for storms and power cuts. |
| Request | Everything on one page, including nearby visits that day. Confirm, suggest another time or decline. |
| Semana (Week) | Tap an open window to block it or add a quick visit. Copy, preview and publish a week. |
| Trabajos (Jobs) | Search by name, town or phone. One-tap quote result and a follow-up reminder. |
| Ajustes (Settings) | Services and prices, towns, visit lengths, reply times and contact numbers. Preview as a customer before publishing. |
| Quick add | Always within thumb reach. Under 15 seconds. |

**How prices work:** the owner chooses fixed, starting at, per unit, quoted after the visit, or free. The customer sees the result on the service, review and visit pages. If a price is blank, the page says "Le confirmamos el costo antes de la visita."

### Components from 21st.dev

You picked the Time Slot Picker. I would take the structure and restyle each one.

| Component | Use |
| --- | --- |
| [Time Slot Picker](https://21st.dev/@klyv-ui/components/time-slot-picker) | Day and arrival window |
| [Order Tracking](https://21st.dev/@emiralbayrak038/components/order-tracking) | Customer's visit page |
| [Tasks & Events Timeline](https://21st.dev/@emiralbayrak038/components/tasks-events-timeline) | Owner's day |
| [Image Grid](https://21st.dev/@elements-/components/uploadthing-image-grid) | Optional photos |
| [Drawer](https://21st.dev/@coss.com/components/drawer) | Quick block, day editing and confirmations on phones |

I would skip the seven-column [Weekly Availability grid](https://21st.dev/@cnippet-dev/components/v-checkbox-11). It gets cramped on a phone, and the current day list reads better.

## Main rule decisions

The full rules are in [Booking rules](Booking-rules.md). These are the decisions that matter most:

| Topic | Decision | Why |
| --- | --- | --- |
| Late reply | Release the time at the deadline, but keep the request at the top of the owner's list. He can still confirm if the time is free. | Old requests don't block the week, and a reply 15 minutes late can still work. |
| Suggest another time | One held time per offer. The customer's yes confirms it. | Several held times would fill a one-person calendar. |
| Capacity | One visit per published window, spaced by work plus travel | Fits four estimate visits a day. My first version fit three. |
| Half-day groups | Not used | Customers get a one-hour window, and the database can protect each one. |
| Several units | Reserve enough windows in a row | Cleaning four units can take most of a morning. |
| Calls and WhatsApp | Quick block and quick visit in the first release | This is the likeliest cause of double booking. |
| Online payment | None at launch | About half of local internet users feel safe paying online. |
| Quotes | One-tap result only | Tracks jobs won without building a quoting system. |

**Leave out of the first release:** quote versions, payments, several crews, route planning and automatic messages.

## Check before launch

This is orientation, not legal advice. A lawyer, CPA or the agency should confirm it.

- **License:** don't launch until the owner confirms it. AC installation requires a licensed technician, and advertising without a license carries a $500 to $1,000 fine. A customer who hires without proof can also be fined $500, so show the number.
- **Contractor registry:** I found conflicting information on whether DACO requires registration for this work.
- **Electrical work:** new circuits belong to a licensed electrician. Say who does it.
- **Veteran owned:** fine to say if it is true and provable. Avoid "certified" without the SBA certification.
- **Rebates:** LUMA lists $250 to $750 for qualifying mini splits. Don't advertise a federal tax credit, because the 25C credit ended in 2025.
- **Privacy:** the site needs a clear policy, and marketing messages need separate consent.

## Build or buy

Your comparison found a tool my report missed. **Zenbooker is the strongest one to buy.** It costs [$29 a month for two service territories and $79 for eight](https://zenbooker.com/pricing). It takes requests instead of instant bookings, offers [arrival windows](https://help.zenbooker.com/en/articles/8452330-timeslot-templates) and [supports a Spanish booking page](https://help.zenbooker.com/en/articles/6947717-localizing-zenbooker).

| Option | Cost found | Trade-off |
| --- | --- | --- |
| Custom site | About $23 to $40 a month for hosting, plus domain and any SMS | Spanish and English on one page, weekly publishing by town, quick block and WhatsApp. Someone must maintain it. |
| Zenbooker | $29 a month, or $79 above two territories | Ready now. I haven't confirmed that customers can switch languages themselves, or that it supports weekly drafts. |
| Housecall Pro | [$79 a month, or $59 billed yearly](https://www.housecallpro.com/pricing/) | More quoting and invoicing. I found no proof of Spanish customer pages. |
| Jobber | $49 a month, or $29 billed yearly | Estimate visits [don't support arrival windows](https://help.getjobber.com/en/articles/arrival-windows/). |
| Workiz, FieldPulse | No public prices | Your comparison lists about $39. I couldn't confirm it. |

**Recommendation:** build it if someone commits to maintaining it. Otherwise buy Zenbooker. Before building, set up the owner's real week in Zenbooker once. If it handles his week and he likes it, buying is the better choice. Skip the Cal.com trial.

**Technical base:** Next.js, Tailwind and Postgres. A cheaper host is possible: [Railway](https://railway.com/pricing) starts at $5 a month plus usage. [Supabase's free plan](https://supabase.com/pricing) has no automatic backups and pauses after a week without use, so don't run the business on it. I would start with Vercel and Neon and revisit cost after the pilot.

**Web address:** choose something short for his WhatsApp greeting and Instagram. A `.pr` name is expensive: one registrar lists it at [$1,100 a year](https://www.dynadot.com/es/dominio/pr). A `.com` or [`.com.pr`](https://www.dynadot.com/es/dominio/com.pr) costs far less. I haven't checked which names are available.

**Messages:** start with prepared WhatsApp messages the owner sends himself. Email him about each request, with a second alert if he doesn't open it.

## User research

**Owner session, 45 minutes.** Ask him to rebuild last week from his phone and messages. Note each job's source, length, travel and what went wrong. Then watch him use the prototype.

**Customer test, five people, 20 minutes each.** Include someone over 60, someone who prefers English and someone who books by WhatsApp. Use made-up details on their own phones.

| Task | Goal |
| --- | --- |
| Request a visit to replace an AC in Carolina | Under 90 seconds, correct town |
| "Is someone coming on Tuesday?" after sending | All five say it isn't confirmed yet |
| None of the times work | They find the call request without help |
| Change a confirmed visit | They find it without help |
| Owner: copy a week, close a day, publish | Under two minutes |
| Owner: find the next stop and call | Under five seconds |
| Owner: block a time after a WhatsApp message | Under 15 seconds, one hand |
| Owner: change a price and see it as a customer | Under one minute, without help |

"Is someone coming on Tuesday?" matters most. I found no solid research on how to word a pending booking, so your own test decides it.

## Roadmap

| Phase | Work | Done when |
| --- | --- | --- |
| 1. Redesign | JR brand, Spanish and English, settings, quick block, empty prices, sample data | All critical and major findings are closed |
| 2. Test | Owner session and five customers | Everyone understands "not confirmed yet" |
| 3. Decide | Build or buy, license confirmed, real photos and prices from the owner | The owner has tried his real week |
| 4. Build | Booking rules version 2, settings, private link, owner login, alerts, backups, privacy notice | Double booking, lost signal, late reply and offer tests pass |
| 5. Pilot | One crew, real customers, two to four weeks | No double bookings or lost requests |
| 6. Extend | Full quotes, cleaning reminders, review requests, automatic messages | The owner asks for them |

During the pilot, track time to first reply, missed deadlines, confirmed visits and estimates won.

## Questions for the owner

None of these block the redesign, because the owner enters most of them in settings. Questions 1 to 8 must be answered before launch.

| # | English | Español |
| --- | --- | --- |
| 1 | Which services do you offer: install, replace, repair, cleaning? | ¿Qué servicios ofreces: instalar, reemplazar, reparar, limpieza? |
| 2 | Which towns do you cover? | ¿Qué pueblos cubres? |
| 3 | How do you want to show prices: fixed, starting at, per unit or after the visit? You will enter the amounts yourself. | ¿Cómo quieres mostrar los precios: fijo, desde, por unidad o después de la visita? Tú mismo pones las cantidades. |
| 4 | How long does each type of visit take? | ¿Cuánto dura cada tipo de visita? |
| 5 | How soon can you reply on a busy day? | En un día ocupado, ¿en cuánto tiempo puedes contestar? |
| 6 | Where do customers contact you now, and at what number? | ¿Por dónde te contactan hoy y a qué número? |
| 7 | Where do you keep your calendar: Google, Apple, paper? | ¿Dónde llevas tu calendario: Google, Apple, papel? |
| 8 | What are your license numbers and expiration dates? | ¿Cuáles son tus números de licencia y cuándo vencen? |
| 9 | Who does the electrical work? | ¿Quién hace el trabajo eléctrico? |
| 10 | Are you the veteran owner, and do you want that public? | ¿Eres el dueño veterano y quieres que se publique? |
| 11 | What deposit, warranty and cancellation terms do you use? | ¿Qué depósito, garantía y términos de cancelación usas? |
| 12 | Do you have the original logo, job photos and reviews we can use? | ¿Tienes el logo original, fotos de trabajos y reseñas que podamos usar? |
| 13 | Should the site speak to customers as usted or tú? I suggest usted. | ¿Quieres tratar a los clientes de usted o de tú? Sugiero usted. |
