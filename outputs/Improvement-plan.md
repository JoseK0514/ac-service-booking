# JR Climate Solutions booking site: assessment and plan

23 December 2026 • Proposal, no app code written

## Summary

The prototype has a sound base: a short booking flow, a private draft week for the owner and a clear difference between "requested" and "confirmed". It isn't ready to show customers. It is in English only, carries the wrong brand, and leaves the owner unable to call, get directions or suggest another time.

Recommended order:

1. Get answers to the first six owner questions at the end of this plan, plus the original logo file.
2. Redesign the prototype in Spanish and English with the JR brand, and fix the gaps below.
3. Test it with the owner and five customers.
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
| Database, owner login, messages, privacy notice | None | All of it |

## Design critique

### Problems found

| Finding | Severity | Fix |
| --- | --- | --- |
| English only. Most Puerto Rico customers speak Spanish at home. | Critical | Write Spanish first. Put an "English" switch at the top right that keeps the customer's place. |
| After the owner confirms a visit, the request offers no actions. | Critical | Add Call, WhatsApp, Directions, Move visit and Cancel visit. |
| The phone's Back button leaves the site and loses the form. | Critical | Give each step its own address and save progress. |
| A call request drops the service the customer chose. Once marked complete, it can't become a visit. | Major | Carry the service over and add "Schedule visit". |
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
| Start | Services first. Below them: visit fee, towns, license, veteran-owned line, reviews and real photos. Three ways to start: request online, WhatsApp, call. |
| Services | Install, replace, repair and cleaning. Publish only the ones the owner offers. |
| Time | Pick town, then day, then arrival window. Always show "None of these work". |
| Details | Name, phone, address, urbanización or barrio, optional landmark. One line explains how you use the data. |
| Request sent | "Recibimos tu solicitud. Todavía no está confirmada." Show the reply deadline and ask for optional photos of the unit and its label. |
| Visit page | A private link with progress, change, cancel, calendar and WhatsApp. |

### Owner

| Screen | Change |
| --- | --- |
| Hoy (Today) | Next stop first, with large Call, WhatsApp and Directions buttons. Then requests, sorted by deadline. |
| Request | Everything on one page, including nearby visits that day. Confirm, suggest another time or decline. |
| Semana (Week) | Move between weeks, block part of a day, see held and booked times. |
| Trabajos (Jobs) | Search by name, town or phone. Each job shows its next step. |
| Add job | Always within thumb reach, for calls and WhatsApp messages. |

### Components from 21st.dev

You picked the Time Slot Picker. I would take the structure and restyle each one.

| Component | Use |
| --- | --- |
| [Time Slot Picker](https://21st.dev/@klyv-ui/components/time-slot-picker) | Day and arrival window |
| [Order Tracking](https://21st.dev/@emiralbayrak038/components/order-tracking) | Customer's visit page |
| [Tasks & Events Timeline](https://21st.dev/@emiralbayrak038/components/tasks-events-timeline) | Owner's day |
| [Image Grid](https://21st.dev/@elements-/components/uploadthing-image-grid) | Optional photos |
| [Drawer](https://21st.dev/@coss.com/components/drawer) | Day editing and confirmations on phones |

I would skip the seven-column [Weekly Availability grid](https://21st.dev/@cnippet-dev/components/v-checkbox-11). It gets cramped on a phone, and the current day list reads better.

## Business rules to change

These are proposed defaults. The owner decides.

| Rule | Now | Proposed | Why |
| --- | --- | --- | --- |
| Reply deadline | Two working hours | Same day by 7 PM for requests before 4 PM. Otherwise noon the next working day. | One person on a roof can't promise two hours. The report starts at two, so set the final number from his real reply times. |
| Late reply | The customer loses the time | Remind the owner before the deadline. If he misses it, keep the hold, tell the customer and let them choose again. Release it at 6 PM the day before the visit. | The customer shouldn't pay for our delay. |
| Travel time | 15 minutes | 30 minutes, one town per half day | Fifteen leaves little room for traffic. |
| Visit length | 45 minutes for everything | Set per service | A cleaning and an estimate differ. |
| Booking range | One week | One working day's notice, up to three weeks ahead | Customers can plan. The owner stays flexible. |
| Visit fee | "Free" | Set per service. Show the amount, what it covers and IVU before the customer sends. | Repair visits often carry a fee. "Free" must mean no cost at all. |
| Online payment | Undecided | None at launch | Only about half of local internet users feel safe paying online. |
| Power cuts and storms | No rule | Move the visit free and give it priority | Outages are common on the island. |
| Accepting a quote | One step | Separate from the visit request. No installation until the cancellation period has been checked. | A contract signed at home can carry a three-business-day right to cancel. |
| Installation date | Owner books | Keep. Require an accepted quote, equipment and access first. | Avoids wasted trips. |

**Leave out of the first release:** quote versions, payments, several crews, route planning and automatic messages. The current rules describe more than one person needs on day one.

## Check before launch

This is orientation, not legal advice. A lawyer, CPA or the agency should confirm it.

- **License:** don't launch until the owner confirms it. AC installation requires a licensed technician, and advertising without a license carries a $500 to $1,000 fine. A customer who hires without proof can also be fined $500, so show the number.
- **Contractor registry:** I found conflicting information on whether DACO requires registration for this work.
- **Electrical work:** new circuits belong to a licensed electrician. Say who does it.
- **Veteran owned:** fine to say if it is true and provable. Avoid "certified" without the SBA certification.
- **Rebates:** LUMA lists $250 to $750 for qualifying mini splits. Don't advertise a federal tax credit, because the 25C credit ended in 2025.
- **Privacy:** the site needs a clear policy, and marketing messages need separate consent.

## Build or buy

I recommend building it. None of the products reviewed clearly covered weekly times by town, owner approval and one job from estimate to installation. Jobber is the closest, but its help pages say estimate visits [don't support arrival windows](https://help.getjobber.com/en/articles/arrival-windows/). I also couldn't confirm Spanish booking pages.

| Option | Cost found | Trade-off |
| --- | --- | --- |
| Custom site | About $23 to $40 a month for hosting, plus domain and any SMS | Fits the workflow. Someone must maintain it. |
| Jobber | $49 a month, or $29 billed yearly | Ready now. No arrival windows on estimate visits, less control over language. |
| Cal.com trial | Free for one person | Approves and holds times. It schedules meetings and keeps no job record. |

If nobody can maintain a custom site after launch, choose Jobber.

The research report suggests a Cal.com trial first. I would skip it, because testing the redesigned prototype answers the same question in Spanish and with your brand.

**Technical base:** Next.js, Tailwind and Postgres. The database must block double bookings itself. In a local database test, 20 requests for one slot arrived at once and exactly one succeeded.

**Messages:** start with the owner's WhatsApp, using prepared messages he sends himself, and email him about each new request. Automate after the pilot.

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

The second task matters most. I found no solid research on how to word a pending booking, so your own test decides it.

## Roadmap

| Phase | Work | Done when |
| --- | --- | --- |
| 1. Decide | Owner answers, logo files, real photos, build or buy | The first six questions have answers |
| 2. Redesign | JR brand, Spanish and English, fixes above, still with sample data | All critical and major findings are closed |
| 3. Test | Owner session and five customers | Everyone understands "not confirmed yet" |
| 4. Build | Bookings, approval, week, private link, add job, owner login, alerts, privacy notice | Double booking, lost signal and expired hold tests pass |
| 5. Pilot | One crew, real customers, two to four weeks | No double bookings or lost requests |
| 6. Extend | Quotes, installations, cleaning reminders, review requests, automatic messages | The owner asks for them |

During the pilot, track time to first reply, missed deadlines, confirmed visits and estimates won.

## Questions for the owner

The first six block the redesign.

| # | English | Español |
| --- | --- | --- |
| 1 | Which services do you offer: install, replace, repair, cleaning? | ¿Qué servicios ofreces: instalar, reemplazar, reparar, limpieza? |
| 2 | Which towns do you cover? | ¿Qué pueblos cubres? |
| 3 | Do you charge for the visit? How much, and do you credit it? | ¿Cobras la visita? ¿Cuánto, y la acreditas al trabajo? |
| 4 | How long does each type of visit take? | ¿Cuánto dura cada tipo de visita? |
| 5 | How soon can you reply on a busy day? | En un día ocupado, ¿en cuánto tiempo puedes contestar? |
| 6 | Where do customers contact you now, and at what number? | ¿Por dónde te contactan hoy y a qué número? |
| 7 | Where do you keep your calendar? | ¿Dónde llevas tu calendario? |
| 8 | What are your license numbers and expiration dates? | ¿Cuáles son tus números de licencia y cuándo vencen? |
| 9 | Who does the electrical work? | ¿Quién hace el trabajo eléctrico? |
| 10 | Are you the veteran owner, and do you want that public? | ¿Eres el dueño veterano y quieres que se publique? |
| 11 | What deposit, warranty and cancellation terms do you use? | ¿Qué depósito, garantía y términos de cancelación usas? |
| 12 | Do you have the original logo, job photos and reviews we can use? | ¿Tienes el logo original, fotos de trabajos y reseñas que podamos usar? |
