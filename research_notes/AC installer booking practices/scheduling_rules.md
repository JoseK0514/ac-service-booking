# Scheduling and booking rules for a one-crew residential AC installer

Research date: 23 December 2026. Evidence labels used on each finding:

- **[DOC]** vendor's own help page describing product behaviour. Reliable for "the product does X", not for "X works".
- **[PRIMARY]** regulator text, study text or a systematic review.
- **[TRADE]** trade press or a survey by a neutral-ish party.
- **[VENDOR]** marketing, or a survey run by a company selling to contractors. Directional only.
- **[EXAMPLE]** one named company's published terms. Shows a practice exists, not that it is typical.
- **(snippet)** read only as a search-result extract; the page itself was not opened.

Most help pages were read through an automated page extractor, so check exact wording before quoting. The business's state or territory is unknown, so legal items are examples to check locally, not advice.

## How do the main platforms handle request vs instant booking, windows, buffers, service areas, notice, holds and approval?

### Takeaway
Owner approval is a documented, normal mode in this market, not a workaround: Jobber has an approval toggle specifically for assessments, Housecall Pro has a "Manual" request mode, and Cal.com holds the slot by default while approval is pending. Published defaults are sparse. Most vendors document options, not recommended values.

### Cited Findings

**Request vs instant**
- [DOC] Jobber: a form holds either an assessment booking or a job booking, not both. If a client picks both kinds of service, it is scheduled as an assessment. — [Jobber online booking](https://help.getjobber.com/en/articles/online-booking/)
- [DOC] Jobber: "Require assessment booking approval" is offered on assessment forms. When on, the client sees that the request was sent and awaits confirmation, and gets a confirmation after the owner accepts. When off, the booking is confirmed on submission. The page describes no equivalent toggle for job bookings. — [Jobber online booking](https://help.getjobber.com/en/articles/online-booking/)
- [DOC] Housecall Pro has three preferences: *Flexible Scheduling* (customer picks from slots inside booking hours), *Specific start time* (only fixed start times), and *Manual* (customer picks a service and leaves contact details; an unscheduled job or estimate is created for the pro to schedule). — [Housecall Pro settings](https://help.housecallpro.com/en/articles/7034474-new-online-booking-settings)
- [DOC] Housecall Pro: when no time is available the customer can "Send request", which creates a Lead rather than a booking. — [Housecall Pro settings](https://help.housecallpro.com/en/articles/7034474-new-online-booking-settings)
- [DOC] Cal.com can require approval always, or only for bookings made with less than a set notice; bookings further ahead then confirm automatically. — [Cal.com requires confirmation](https://cal.com/help/event-types/how-to-requires.md)
- [DOC] Google Local Services Ads: customers can book from the ad through a supported scheduling partner. Rescheduling, cancelling and availability are managed in the partner account. The feature is opt-out capable and US only. — [Google booking leads](https://support.google.com/localservices/answer/12059717?hl=en)
- [TRADE] (snippet) Google reportedly expanded LSA booking partners from about 20 to more than 500 in August 2026, and enables booking automatically where the Business Profile already has an active partner booking link. — [Search Engine Land](https://searchengineland.com/google-expands-direct-booking-for-local-services-ads-485807)

**Holds**
- [DOC] Cal.com: "while a booking is waiting for your approval, that time is held and not offered to other bookers." This is the default and can be turned off. Rejecting notifies the booker, with an optional reason. — [Cal.com requires confirmation](https://cal.com/help/event-types/how-to-requires.md)

**Arrival windows**
- [DOC] Jobber: default is "none". Options are 15 min, 30 min, 1, 2, 3 or 4 hours, starting at or centred on the scheduled time. Windows appear in client hub, confirmations and reminders. **Assessments do not support arrival windows.** — [Jobber arrival windows](https://help.getjobber.com/en/articles/arrival-windows/)
- [DOC] Housecall Pro: one company-wide window; changing it in booking settings changes it for all jobs and estimates. "None" disables it. — [Housecall Pro settings](https://help.housecallpro.com/en/articles/7034474-new-online-booking-settings). Options run from 30 minutes to 4 hours (snippet). — [Housecall Pro arrival window](https://help.housecallpro.com/en/articles/918018-setting-your-arrival-window)
- [DOC] ServiceTitan defines a window as the time range communicated to a customer for when a technician will arrive, and offers an Arrival Windows mode or a Business Hours mode; it advises against mixing them. — [ServiceTitan capacity setup](https://help.servicetitan.com/docs/set-up-capacity-and-availability-with-scheduling-pro-in-servicetitan-max.md)

**Travel and buffers**
- [DOC] Jobber offers three modes: a drive-time limit (only slots within a set drive of that day's other bookings; needs the client's address), a fixed buffer (examples 30 min or 1 hour, ignores location), or no restriction. — [Jobber online booking](https://help.getjobber.com/en/articles/online-booking/)
- [DOC] ServiceTitan separates "buffer time" (minutes added to every job) from minimum lead time. — [ServiceTitan release note](https://help.servicetitan.com/release-hub/docs/set-a-minimum-booking-lead-time-to-prevent-last-minute-arrival-window-bookings.md)
- Housecall Pro's two booking pages reviewed do not mention a drive-time or buffer setting. — [settings](https://help.housecallpro.com/en/articles/7034474-new-online-booking-settings), [FAQ](https://help.housecallpro.com/en/articles/8330061-new-online-booking-faqs)

**Notice and horizon**
- [DOC] Jobber "Earliest availability": example of 1 business day. — [Jobber online booking](https://help.getjobber.com/en/articles/online-booking/)
- [DOC] Housecall Pro "Earliest availability": same day, 1, 2 or 3 days, or 1 week. — [Housecall Pro settings](https://help.housecallpro.com/en/articles/7034474-new-online-booking-settings)
- [DOC] ServiceTitan online scheduler: buffers set in days or hours, scoped by area, job type and dates. The bookable range defaults to 3 months; the guide says most contractors prefer 2 to 3 months. — [ServiceTitan capacity setup](https://help.servicetitan.com/docs/set-up-capacity-and-availability-with-scheduling-pro-in-servicetitan-max.md)
- [DOC] ServiceTitan's staff-side minimum lead time (July 2026) is off by default, with 15 to 30 minutes suggested. It protects dispatch, so it is not comparable to public booking notice. — [ServiceTitan release note](https://help.servicetitan.com/release-hub/docs/set-a-minimum-booking-lead-time-to-prevent-last-minute-arrival-window-bookings.md)
- [DOC] (snippet) Workiz has business hours, availability preference, advance notice and appointment length. Slots can use one default length or follow each job type. Assigned jobs, leads, tasks, events and time off reduce availability when based on tech availability. — [Workiz portal](https://help.workiz.com/hc/en-us/articles/27355514111761-Customizing-your-booking-portal), [Workiz slot duration](https://help.workiz.com/hc/en-us/articles/39148105097105-Adjusting-the-slot-duration-for-Online-Booking)

**Service area**
- [DOC] Jobber: with the limit on, zip code is the first step, and outsiders are told to call or email. — [Jobber online booking](https://help.getjobber.com/en/articles/online-booking/) The limit is off by default (snippet, older help page). — [Jobber help](https://help.getjobber.com/hc/en-us/articles/13808363916951)
- [DOC] Housecall Pro: zip-code list; outsiders see that the company does not operate there and are given the phone number. — [Housecall Pro service areas](https://help.housecallpro.com/en/articles/9037360-service-areas-in-online-booking)

**Fees, files, self-service changes**
- [DOC] ServiceTitan: optional dispatch-fee display (flat, range or variable), terms of service text, custom question, and customer media upload via the Additional Details toggle. — [ServiceTitan advanced settings](https://help.servicetitan.com/docs/scheduling-pro-onboarding-part-2-set-up-advanced-settings)
- [DOC] Jobber bookings accept up to 4 files (10MB each; JPEG, PNG, HEIC, PDF). Request forms accept up to 10 images. — [Jobber online booking](https://help.getjobber.com/en/articles/online-booking/)
- [DOC] Housecall Pro: "Currently, customers cannot cancel jobs they've booked through Online Booking." The page is undated, so recheck. — [Housecall Pro FAQ](https://help.housecallpro.com/en/articles/8330061-new-online-booking-faqs)

### Inferences
- Approval for estimate visits, with a slot hold and a visible "request sent" state, matches Jobber plus Cal.com behaviour. The project's proposed model is conventional.
- Cal.com's notice-based approval is a good later step: auto-confirm visits several days out, keep approval for short-notice ones.
- A "none of these times work" path that creates a lead (Housecall Pro) prevents a full calendar from ending the conversation.
- Self-service change and cancel links would exceed at least one major product's documented customer experience.

### Gaps
- No vendor page reviewed documents an automatic *expiry* for a pending request. The project's review deadline is a design choice without a vendor precedent found here.
- Workiz help pages returned 403. Approval, service-area and buffer behaviour there is unverified.
- Default values for Jobber booking interval, Jobber and Housecall Pro notice, and Calendly or Cal.com notice were not stated on the pages read.

## What is the evidence on speed-to-lead, arrival-window length, reminders and no-shows?

### Takeaway
Shorter windows and pre-arrival contact have decent home-visit evidence. Reminders have strong evidence, but from healthcare. The famous "5 minutes / 21x" lead statistic is real but old, vendor-run and phone-sales based. No reliable no-show rate for HVAC estimates was found.

### Cited Findings

**Speed to lead**
- [VENDOR study, original text read] InsideSales.com with James Oldroyd (MIT), 2007: three years of data, six companies, over 15,000 leads and 100,000 call attempts. Odds of contacting a lead fell 100-fold, and of qualifying it 21-fold, when first called at 30 minutes rather than 5. It "did not address close ratios". Data came from InsideSales.com's own system. — [Study PDF](https://www.mortech.com/hs-fs/hub/25649/file-13535879-pdf/docs/mit_study.pdf)
- HBR, March 2011 (Oldroyd, McElheran, Elkington). As summarised by a secondary source: 2,241 US companies each got one test lead; 37% replied within 1 hour, 16% in 1 to 24 hours, 24% later, 23% never; mean 42 hours among those replying within 30 days. In a separate set of 1.25 million leads at 42 companies, contact within an hour was nearly 7 times as likely to qualify the lead as waiting an hour longer. — [Cience summary and critique](https://www.cience.com/programmable-revenue/issue-01/the-42-hour-problem/); [HBR page, paywalled, no figures visible](https://hbr.org/2011/03/the-short-life-of-online-sales-leads)
- Limits: observational, fast responders may differ in other ways, no baseline rate or revenue outcome. — [Cience critique](https://www.cience.com/programmable-revenue/issue-01/the-42-hour-problem/) Co-author Elkington was CEO of InsideSales.com. — [Study PDF](https://www.mortech.com/hs-fs/hub/25649/file-13535879-pdf/docs/mit_study.pdf)
- [DOC] Google LSA ranking considers responsiveness and average response time, and warns that missed calls may hurt. — [Google ad rankings](https://support.google.com/localservices/answer/7527305?hl=en) Displayed response estimates range from "a few minutes" to "one day". — [Google manage leads](https://support.google.com/localservices/answer/6224859?hl=en)
- [VENDOR] Housecall Pro survey, 1,040 US homeowners, October 2025: about 97% value fast response and pricing; 80% consider online booking when choosing. No time threshold given. — [Housecall Pro](https://www.housecallpro.com/resources/home-service-customer-service-report-trends-statistics/)
- [VENDOR] Modernize (a lead seller), August to October 2026, claims 240,000+ homeowners: 51% prefer text for first contact (29% in 2025); 62% plan to compare three or more quotes (40% in 2025). Not HVAC specific. — [Modernize](https://modernize.com/pros/homeowner-insights-report-key-trends)

**Arrival-window length**
- [PRIMARY, agency-run survey, original text read] Zion & Zion, 2018, 1,044 US homeowners aged 25+, plumbing scenario. Mean first-impression satisfaction (1 to 10): 1-hour 8.01, 2-hour 7.18, 3-hour 6.25, 4-hour 5.52. About 0.85 lower per added hour with controls. City residents were less tolerant. Stated reaction to a promised window, not behaviour. — [Zion & Zion](https://www.zionandzion.com/research/waiting-for-the-plumber-how-consumer-satisfaction-is-affected-by-wait-time)
- [TRADE] J.D. Power 2018 telecom technician study, 3,744 responses, December 2017 to January 2018. Scheduling satisfaction was 49 points higher for windows of 1 hour or less than for 2 hours, and 104 points higher than for 4 hours. Contact before arrival: +138 points. Overall satisfaction: on time 871, early 819, late 683. — [ISE Magazine](https://www.isemag.com/professional-development-leadership/article/14268380/punctuality-key-to-telecom-in-home-service-satisfaction)

**Reminders**
- [PRIMARY] Cochrane review (2013), healthcare. Text vs no reminder: 7 trials, 5,841 people, risk ratio 1.14 (95% CI 1.03 to 1.26). Attendance: none 67.8%, text 78.6%, phone 80.3%. Text and phone did not differ meaningfully (RR 0.99). Low to moderate certainty. — [Cochrane](https://www.cochrane.org/evidence/CD007458_mobile-phone-messaging-reminders-attendance-healthcare-appointments)
- [PRIMARY] (snippet) 2016 meta-analysis of clinic notifications: no-shows 15% vs 21% (RR 0.75), and multiple notifications beat one. — [PubMed](https://pubmed.ncbi.nlm.nih.gov/27798006/)
- [TRADE anecdote] One Florida HVAC firm calls the day before and/or an hour before and says cancellations fell 21% in a year. — [ACHR News, February 2019](https://www.achrnews.com/articles/140637-service-cancellations-affecting-hvac-contractors-bottom-lines)

**No-shows and cancellations**
- [VENDOR data] Workiz, 300,000 HVAC jobs from 1,500 profiles over six months: state-level cancellation rates of 18% (New York), 30% (Colorado) and 42% (Maryland), higher where average prices were lower. Correlation only; mixes all job types and reasons. — [ACHR News, February 2019](https://www.achrnews.com/articles/140637-service-cancellations-affecting-hvac-contractors-bottom-lines)
- [VENDOR, unreliable] Blogs quote no-show rates of 5 to 15% without a traceable study. — [PipelineOn](https://pipelineon.com/blog/contractor-no-show-rate/) (snippet)

**Texting rules (US)**
- [PRIMARY] FCC rule published 26 October 2026, effective 30 days later. Callers may designate an exclusive opt-out method if disclosed in each message; a reply-text method must accept "stop", "quit", "end", "revoke", "opt out", "cancel" and "unsubscribe". Without a designated method, any reasonable request counts and must be honoured within ten business days. — [Federal Register document](https://public-inspection.federalregister.gov/2026-21821.pdf)
- An opt-out can be limited to one category of informational message, but a marketing opt-out covers all marketing. — [McGuireWoods](https://www.mcguirewoods.com/client-resources/alerts/2026/10/the-fccs-new-tcpa-rules-give-businesses-opt-out-control/)

### Inferences
- Use the speed evidence as "same hour beats same day", not as a promise of 21x more sales. An instant on-screen receipt with an exact reply deadline is cheap; the owner's real reply still matters.
- A customer replying "cancel" to a visit reminder is ambiguous: it is now a listed opt-out word. Send people to a link to cancel a *visit*.
- Offer windows of 1 to 2 hours. **Capacity warning:** if the calendar reserves the whole window plus visit plus travel (the project's safe default), wide windows cost real slots. For a 60-minute visit, 30 minutes of travel and an 08:00 to 17:00 day, a 2-hour window blocks 3.5 hours (2 visits a day) and a 1-hour window blocks 2.5 hours (3 visits). Under that rule, narrow windows are better for both sides.
- Two touches (day before, and on the way) fit the reminder and pre-arrival evidence.

### Gaps
- No independent study of response time and *won jobs* for small HVAC installers, and none on no-shows for free in-home estimates. Measure both from day one.
- The healthcare reminder effect may not transfer in size to home visits.

## Which services should be bookable, and how do small AC firms treat repair and maintenance vs install estimates?

### Takeaway
Installs are sold through an estimate visit, usually free. Repairs are sold through a paid diagnostic, usually credited to the work. Maintenance is the best candidate for fixed-duration, fixed-price instant booking.

### Cited Findings
- [TRADE] Survey by myCLEARpinion (sister company of ACHR News), May 2025, sample not stated: 70% of contractors offer free visits and 30% charge, averaging $114. Only 14% of homeowners were likely to get a quote from a contractor charging a visit fee; 61% probably or definitely would not. Contractors quoted say replacement estimates are "customarily free" while repair visits often carry a fee. — [ACHR News](https://www.achrnews.com/articles/164603-to-fee-or-not-to-fee-new-study-reveals-pushback-on-visit-fees)
- [VENDOR] ServiceTitan, April 2025: diagnostic fee typically $75 to $150, usually charged regardless, and usually credited if the customer proceeds. — [ServiceTitan](https://www.servicetitan.com/blog/hvac-diagnostic-fee)
- [PRIMARY] ENERGY STAR tells homeowners to expect a home evaluation before a new system: sizing from house size, insulation and windows, plus duct inspection. "A bigger system isn't always better." It also advises written, itemised estimates. — [ENERGY STAR](https://www.energystar.gov/saveathome/heating-cooling/10-tips-hiring)
- [PRIMARY] ENERGY STAR recommends yearly pre-season checks, cooling in spring and heating in fall, booked early because contractors get busy in summer and winter. — [ENERGY STAR maintenance](https://www.energystar.gov/saveathome/heating-cooling/maintenance-checklist)
- [DOC] Jobber lets each service be marked bookable as an assessment or a job, with durations from 15 minutes to 12 hours. — [Jobber online booking](https://help.getjobber.com/en/articles/online-booking/)
- [TRADE anecdote] An Ohio contractor adjusts for weather so trouble calls do not displace booked maintenance. — [ACHR News, 2019](https://www.achrnews.com/articles/140637-service-cancellations-affecting-hvac-contractors-bottom-lines)

### Inferences

| Service | Online behaviour | Why |
| --- | --- | --- |
| New install or replacement estimate | Request a window; owner approves | Needs routing and fit check; free visit is the norm |
| Maintenance or cleaning | Request at first; instant once durations are proven | Known scope, price and duration |
| Repair or diagnostic | Only if the owner does repairs. Show the fee; offer "call now" for no cooling | Urgent, variable duration, fee expected |
| Installation day | Never public. Owner books after acceptance, equipment and access checks | Uses the whole crew |
| Not sure | Callback request, no slot consumed | Saves the lead |

- One crew on an install cannot also run estimates. The owner should block install days first, then publish estimate windows around them.

### Gaps
- No neutral data on typical estimate-visit length or install duration for small firms. Ask the owner.
- Whether this owner takes repair or maintenance work is unconfirmed.

## What information should be collected before an estimate visit, and how much friction does it add?

### Takeaway
Require only what is needed to route and approve the visit. Ask for photos and technical details after the request is saved. Form-length evidence is mixed, so relevance and wording matter more than a strict field count.

### Cited Findings

**What installers need**
- [PRIMARY] Bonneville Power's installer guide for ductless systems: review the existing system, layout, occupancy and use with the customer; dedicated electrical circuit; stable level surface for the outdoor unit; condensate must slope to a suitable end point away from crawl spaces and walkways. — [BPA guide](https://www.eweb.org/documents/Customer%20Programs/energy-efficiency/BPA%20Installer-BestPractices-Guide.pdf)
- [PRIMARY, one city] Alameda, CA requires a breaker sized to the nameplate, a disconnect within sight, a labelled panel circuit and at least 1% condensate slope. — [City of Alameda](https://www.alamedaca.gov/Departments/Planning-Building-and-Transportation/Permit-Center/FormsHandoutsVer2/Air-ConditionerDuctless-Mini-Split-Permit-Requirements)
- [VENDOR] (snippet) A retailer's remote-quote checklist asks for equipment data plates, duct connections, electrical panel, thermostat and unusual conditions. — [The Furnace Outlet](https://thefurnaceoutlet.com/blogs/news/remote-hvac-quotes-made-easy-step-by-step-photo-checklist-for-accurate-estimates)

**Permission and access**
- [EXAMPLE] Rest Assured HVAC (Illinois): customer confirms they own the property or are authorised, obtains any HOA, condo or landlord approval, has an adult present or arranges access, clears the equipment area and secures pets. — [Terms](https://pro.housecallpro.com/RestAssuredHVAC/381114/terms)
- [EXAMPLE] Lair Mechanical (Illinois law): adult 18+ present, clear access, working utilities; extra charge possible if access fails. — [Terms](https://pro.housecallpro.com/LairMechanicalLLC/842449/terms)
- [PRIMARY] (snippet) Washington State lets condo associations require an application before a heat pump is installed, and requires approval if reasonably possible and conditions are met. — [RCW 64.32.350](https://lawfilesext.leg.wa.gov/law/RCWPDF/RCW%20%2064%20%20TITLE/RCW%20%2064%20.%2032%20%20CHAPTER/RCW%20%2064%20.%2032%20.350.pdf)

**Friction**
- [VENDOR data] (snippet) Paperform, 7,193 forms: completion 55.1% where phone was required, 62.4% where not. Correlation, not a test. — [Paperform](https://paperform.co/blog/insights-from-7k-forms)
- [Test, one site] Cutting a form from 9 to 6 fields *lowered* conversion 14%, because it removed the fields people engaged with. Keeping 9 and rewriting labels raised it 19.2%. — [CXL](https://cxl.com/blog/reduce-form-fields/)

### Inferences

| When | Fields |
| --- | --- |
| Required to request | Service, town or zip, window, name, phone, address |
| One-tap, optional ("not sure" allowed) | House, apartment or condo; own or rent; existing AC (none, window, mini-split, central); number of rooms |
| After submission, optional | Photos: rooms, likely outdoor spot, electrical panel, existing unit label; floor and stairs; gate code; pets |
| On site only | Voltage, panel capacity, load calculation, line route, drain route |

- Phone is worth its friction because the owner must call or text to approve. Say why beside the field.
- Do not ask for voltage or panel amps on the form. Most customers cannot answer reliably; a photo is easier and useful.
- For renters and condos, do not block the request. Show "you may need written permission before we install" and flag it to the owner. Require confirmation before the install is booked.
- Add "Will the person who decides be there?" as an optional prompt. This is an inference; no reliable evidence was found for its effect.

### Gaps
- No measured cost of asking for photos in HVAC booking forms, and no Baymard or peer-reviewed result found.
- No authoritative mini-split pre-visit questionnaire found from ACCA, Mass Save or NEEP.

## What are the norms for fees, deposits, cancellation, estimate validity and equipment orders?

### Takeaway
Common published pattern: free replacement estimate, paid diagnostic, estimates valid 30 days, deposit before ordering equipment. A 50% deposit is common in posted terms but unlawful in some states, so the deposit must be a setting checked against local law.

### Cited Findings

**Fees**
- See the ACHR News and ServiceTitan figures above: 70% free visits; $114 average among those who charge; $75 to $150 diagnostic.
- [EXAMPLE] Rest Assured HVAC service call: $130 office hours, $180 weekday evenings, $260 nights, weekends and holidays, disclosed before dispatch. — [Terms](https://pro.housecallpro.com/RestAssuredHVAC/381114/terms)

**Cancellation, reschedule, no-show**
- [EXAMPLE] Rest Assured: free with 72+ hours' notice; half the fee at 24 to 72 hours; full fee under 24 hours or for no access. First reschedule free with 24+ hours. No charge if the company changes it. — [Terms](https://pro.housecallpro.com/RestAssuredHVAC/381114/terms)
- [EXAMPLE] Comfort Union (Alberta, Canada): 10% of the price if a residential install is cancelled within 5 business days; 25% restocking on pre-ordered materials. — [Terms](https://pro.housecallpro.com/ComfortUnion/490417/terms)
- [EXAMPLE] Lair Mechanical: restocking, shipping and labour costs may apply after equipment is ordered; customers told to expect a three-hour arrival window. — [Terms](https://pro.housecallpro.com/LairMechanicalLLC/842449/terms)

**Validity and deposit**
- [EXAMPLE] Validity 30 days: [Lair](https://pro.housecallpro.com/LairMechanicalLLC/842449/terms), [Comfort Union](https://pro.housecallpro.com/ComfortUnion/490417/terms). 15 days, then price held 60 days after approval: [Rest Assured](https://pro.housecallpro.com/RestAssuredHVAC/381114/terms).
- [EXAMPLE] Lair requires 50% before equipment is ordered or the install is scheduled. — [Terms](https://pro.housecallpro.com/LairMechanicalLLC/842449/terms)
- [PRIMARY] California: down payment may not exceed $1,000 or 10% of the contract price, whichever is less, and it is unlawful to collect for undelivered materials. — [CSLB bulletin, 2022](https://www.cslb.ca.gov/Resources/IndustryBulletins/2022/Industry_Bulletin_Progress_Payment_Restrictions.pdf)
- [PRIMARY] (snippet) Maryland: no payment before the contract is signed; deposit capped at one-third. — [Md. Bus. Reg. 8-617](https://mgaleg.maryland.gov/2026RS/Statute_Web/gbr/8-617.pdf)
- [PRIMARY] FTC: some states cap down payments; do not pay in full up front or make the final payment before work is done. — [FTC](https://consumer.ftc.gov/articles/how-avoid-home-improvement-scam)

**Federal cooling-off rule**
- [PRIMARY] Sales of $25+ made at the customer's home can be cancelled until midnight of the third business day (Saturday counts), even if the customer invited the seller. The seller must give a dated contract or receipt and two cancellation forms in the language of the sales talk. Emergency sales, requested repair or maintenance visits, and sales made entirely online or by phone are exempt. — [FTC](https://consumer.ftc.gov/articles/buyers-remorse-ftcs-cooling-rule-may-help)

**Product support**
- [DOC] (snippet) Jobber quotes can require a deposit, and the client can approve, sign and pay in client hub or request changes. — [Jobber deposits](https://help.getjobber.com/en/articles/deposits-on-quotes/)

### Inferences
- If a contract is signed at the kitchen table, avoid ordering non-returnable equipment until the three business days pass, unless local counsel confirms an exemption.
- Do not charge or threaten a cancellation fee on a *free* estimate. An easy cancel link returns the slot sooner. Reserve fees for paid diagnostics and ordered equipment.
- Show the estimate or diagnostic fee before asking for contact details. Homeowner resistance to fees is strong, and surprise fees waste trips.

### Gaps
- The three companies' terms are illustrations, not a sample. No representative survey of HVAC cancellation terms or deposits was found.
- State licensing, contract and deposit rules for the actual business location were not researched.

## What happens after the estimate: follow-up, install scheduling, maintenance, reviews and warranty?

### Takeaway
Products support two quote reminders and auto-archiving but publish no evidence-based cadence. The hardest date after installation is warranty registration: 60 days for Trane and 90 for Carrier.

### Cited Findings

**Quote follow-up**
- [DOC] Jobber: two automated follow-ups for quotes "awaiting response", each set as days after sending (maximum 90), sent by the same channel and at the same time of day as the quote. No default days listed. Separate automations archive stale quotes and requests. — [Jobber automations](https://help.getjobber.com/en/articles/automations/)
- [VENDOR] (snippet) Housecall Pro advises follow-ups stop when an estimate is approved, declined or cancelled. — [Housecall Pro](https://www.housecallpro.com/resources/how-to-automate-customer-follow-ups-home-services)
- [VENDOR, weak] (snippet) Claims that same-day quotes close at 60 to 65% and fall below 30% after 48 hours have no visible method. Do not cite as fact. — [Appendment](https://appendment.com/blog/automating-estimate-follow-up-to-close-more-home-service-job/)

**Proposal content**
- [PRIMARY] ENERGY STAR: signed written proposal listing costs, model numbers, schedule and warranty terms. — [ENERGY STAR](https://www.energystar.gov/saveathome/heating-cooling/10-tips-hiring)
- [PRIMARY] FTC: contractor name, address, phone, licence number, start and completion dates, promises in writing, cancellation right. — [FTC](https://consumer.ftc.gov/articles/how-avoid-home-improvement-scam)

**Warranty records**
- [DOC] Trane: register within 60 days of installation for the registered warranty (typically 10 years, vs 5 base). Needs owner name, install address, dealer, serial numbers and install date. Owner or dealer can register. — [Trane](https://www.trane.com/residential/en/resources/product-registration/)
- [DOC] Carrier: register within 90 days or fall back to 5-year parts; some jurisdictions get 10 years without registration. — [Carrier](https://www.carrier.com/residential/en/us/homeowner-resources/warranty/)
- [EXAMPLE] Workmanship warranties: 1 year on installs at [Lair](https://pro.housecallpro.com/LairMechanicalLLC/842449/terms) and [Rest Assured](https://pro.housecallpro.com/RestAssuredHVAC/381114/terms); 30 days at [Comfort Union](https://pro.housecallpro.com/ComfortUnion/490417/terms), which also voids its extended cover without yearly service.

**Reviews**
- [PRIMARY] FTC staff Q&A: the reviews rule has no specific ban on asking only happy customers, but doing so could violate the FTC Act. Incentives are allowed only without requiring a positive view. — [FTC Q&A](https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers)

**Maintenance**
- [PRIMARY] Cooling check each spring; filters inspected monthly. — [ENERGY STAR maintenance](https://www.energystar.gov/saveathome/heating-cooling/maintenance-checklist)

### Inferences
- Close-out checklist: model and serial for each indoor and outdoor unit, install date, photos of labels, registration done by whom and when, workmanship warranty end date, next service month.
- Create a "register warranty" task due 14 days after installation, well inside the shortest deadline found (Comfort Union's own terms ask for 30 days).
- Ask every completed customer for a review with the same message.

### Gaps
- No independent evidence for the best quote follow-up cadence or review-request timing.
- Goodman and Mitsubishi deadlines were seen only on third-party sites. Check each brand the owner installs.

## What default rules follow for this one-crew company? (assignment objective)

### Takeaway
Start with approval-based estimate requests, 1-hour or at most 2-hour windows, one-business-day notice, a 2 to 3 week horizon and a visible reply deadline. Every value below is a recommendation to confirm with the owner, not an industry standard.

### Cited Findings
- Basis: approval ([Jobber](https://help.getjobber.com/en/articles/online-booking/)); hold ([Cal.com](https://cal.com/help/event-types/how-to-requires.md)); window length ([Zion & Zion](https://www.zionandzion.com/research/waiting-for-the-plumber-how-consumer-satisfaction-is-affected-by-wait-time)); reminders ([Cochrane](https://www.cochrane.org/evidence/CD007458_mobile-phone-messaging-reminders-attendance-healthcare-appointments)); free estimates ([ACHR News](https://www.achrnews.com/articles/164603-to-fee-or-not-to-fee-new-study-reveals-pushback-on-visit-fees)).

### Inferences

| Rule | Suggested default | Strength |
| --- | --- | --- |
| Bookable online | Estimate; maintenance if offered; callback for anything else | Medium |
| Confirmation | Owner approves; slot held while pending | Strong product precedent |
| Reply deadline | 2 working hours, shown as an exact time | Judgment; direction supported by speed evidence |
| If the deadline passes | Release the slot, keep the lead at the top of the owner's list, tell the customer | Judgment; no vendor precedent found |
| Arrival window | 1 hour; 2 hours maximum | Medium |
| Minimum notice | 1 business day | Product option in Jobber and Housecall Pro |
| Booking horizon | 2 to 3 weeks, matching weekly publishing | Judgment; ServiceTitan's 3 months suits larger teams |
| Travel | Fixed 30 minutes; show neighbouring visits at approval | Jobber example value |
| Service area | Ask town or zip first; outsiders get a contact path | Strong product precedent |
| Full calendar | "None of these work" creates a callback request | Housecall Pro precedent |
| Reminders | Day before, and on the way with ETA | Medium; healthcare and telecom evidence |
| Estimate fee | Free, and say so; if charged, show it first and credit it | Medium |
| Changes | Free any time by link; ask for 24 hours | Judgment |
| Estimate validity | 30 days, printed on the quote | Example terms only |
| Deposit | Off until local cap is checked; collect after signed acceptance | Legal check needed |
| Quote follow-up | Day 2 and day 7, then a close-out message near day 30 | Judgment; two touches matches Jobber |
| Install booking | Owner only, after acceptance, any cancellation period, permission, equipment and access checks | Medium |

- Track from launch: time to first reply, requests expired, visits confirmed, no-access visits, estimates sent, estimates won. This replaces the missing industry data with the owner's own.

### Gaps
- Questions for the owner that change these defaults: location and licence rules, repairs and maintenance offered or not, typical estimate length, free or paid estimates, brands installed, normal reply time, and whether condo or rental work is common.
