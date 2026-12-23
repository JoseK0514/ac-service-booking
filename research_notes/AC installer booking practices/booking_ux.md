# Booking UX for a phone-first AC installer site and a sole owner's schedule

Checked 23 December 2026. Evidence labels used throughout:

- **[Tested]** usability testing, eyetracking, experiment, field observation or large dataset. Sample or context limits are noted.
- **[Standard]** W3C or legal text.
- **[Guidance]** design-system rule. Often research-informed, but the page does not show the study.
- **[Opinion]** named expert or practitioner view.
- **[Anecdote]** individual user reviews or forum posts.

Two limits apply to the whole file. Most form research comes from e-commerce checkout and government services; none of it tested an AC booking form. Most Baymard detail on date and time selectors is paywalled, so only the public text is cited.

## 1. How should the multi-step form work (steps, progress, time slots, phone, address, errors, optional fields, buttons, review, confirmation)?

### Takeaway
Keep one main decision per screen, cut fields before cutting steps, and use a date-then-time selector. Use address suggestions with visible manual fields, forgiving phone entry, an always-active button and a review page with Change links. The major sources disagree on validation timing, required-field marking and progress indicators, so those three need a deliberate choice.

### Cited Findings

**Steps and progress**
- [Tested] Baymard finds that the number of form fields affects checkout usability far more than the number of steps, with usability suffering after 8 or more steps. The 2024 average was 5.1 steps and 11.3 fields; Baymard says most sites need only 8 fields. — [Baymard, checkout fields](https://baymard.com/blog/checkout-flow-average-form-fields)
- [Guidance, from lab work] GOV.UK advises starting with one question per page. Its team reports that low-confidence users find these forms easier, that they work well on mobile, and that they handle errors and branches better. — [GOV.UK Design Notes](https://designnotes.blog.gov.uk/2015/07/03/one-thing-per-page/)
- [Guidance] GOV.UK also says related questions can be grouped when research supports it. — [GOV.UK question pages](https://design-system.service.gov.uk/patterns/question-pages/)
- [Guidance] Every question page needs a back link, a heading and a continue button. The browser Back button must return people to the previous page in the state they last saw it. — [GOV.UK question pages](https://design-system.service.gov.uk/patterns/question-pages/)
- **Conflict on progress indicators.** GOV.UK says test without one first, then add a simple step count if needed. It says the clickable "all steps" style is often unnoticed, takes space and scales badly on small screens. — [GOV.UK question pages](https://design-system.service.gov.uk/patterns/question-pages/). USWDS recommends a step indicator for linear processes with three or more steps, with "[step] of [total]" beside a heading. — [USWDS step indicator](https://designsystem.digital.gov/components/step-indicator/). NN/g recommends showing the steps and highlighting the current one. — [NN/g wizards](https://www.nngroup.com/articles/wizards/)
- [Opinion] NN/g recommends wizards for novices and infrequent tasks, and warns that they become tedious for people who repeat the task. — [NN/g wizards](https://www.nngroup.com/articles/wizards/)
- **Conflict on button labels.** GOV.UK requires "Continue", not "Next". — [GOV.UK question pages](https://design-system.service.gov.uk/patterns/question-pages/). NN/g prefers labels that name what happens next. — [NN/g wizards](https://www.nngroup.com/articles/wizards/)

**Date and arrival-time selection**
- [Tested] Participants struggled to understand available dates and times purely because of presentation, and some overlooked viable slots. A clear visual hierarchy of date and time performed best. — [Baymard, time booking examples](https://baymard.com/ecommerce-design-examples/time-booking-interface)
- [Tested] One long list, a double scroll wheel and a simple dropdown were all suboptimal. A calendar-type selector was "much more intuitive". One participant scrolled a single list without noticing it had moved into the next day; another easily picked a date and then a time. — [Baymard, food delivery](https://baymard.com/research-articles/food-delivery-takeout-launch)
- [Tested] On grocery sites, people who find no suitable slot after filling their cart are highly likely to abandon and feel their time was wasted. — [Baymard guideline 1955, public summary](https://baymard.com/guidelines/1955-fulfillment-time-slot-availability)
- [Opinion] NN/g recommends listing the applicable dates when choices are few, and advises against a list beyond 10 dates. — [NN/g date input](https://www.nngroup.com/articles/date-input/)
- [Guidance] USWDS warns that many people find select menus confusing. It also advises against auto-submitting when an option is chosen, because people change their choice and screen readers can be disrupted. — [USWDS time picker](https://designsystem.digital.gov/components/time-picker/)
- [Tested] People stop and calculate when told a speed instead of a date. Showing the actual date made options easier to compare. — [Baymard, delivery date](https://baymard.com/research-articles/shipping-speed-vs-delivery-date)

**Name, phone and address**
- [Tested] 42% of participants typed their full name in the "First name" field at least once. Baymard recommends one name field. — [Baymard, checkout fields](https://baymard.com/blog/checkout-flow-average-form-fields)
- [Guidance] Accept phone numbers with spaces, hyphens, dashes and brackets. Avoid input masks. Set `autocomplete="tel"`. Say why and when you will call. Do not reformat the number back to the person; the GOV.UK Notify team saw this confuse some users. — [GOV.UK phone numbers](https://design-system.service.gov.uk/patterns/phone-numbers/)
- [Survey] 15% of 2,020 US adults said in 2017 that they would never give out their phone number. — [Baymard, required and optional fields](https://baymard.com/blog/required-optional-form-fields)
- [Tested, 2015] Typos were more common where numeric fields opened a standard keyboard. Auto-correct also silently changed valid addresses and names. The benchmark is old; the mechanism still applies. — [Baymard, touch keyboards](https://baymard.com/blog/mobile-touch-keyboards)
- [Tested] In one Baymard round, 9% of manually entered addresses had typos or misspellings. Type-ahead address suggestions performed best. — [Baymard, address lookup](https://baymard.com/blog/automatic-address-lookup)
- [Tested] When a suggestion did not appear, 69% of participants chose to finish the address by hand and struggled if the normal fields were missing. Baymard says always show all address fields, tolerate misspellings and rank suggestions by proximity. — [Baymard, address lookup](https://baymard.com/blog/automatic-address-lookup)
- [Tested] An open "Address line 2" field stopped or misled some participants. Baymard recommends hiding it behind a link. — [Baymard, address line 2](https://baymard.com/blog/address-line-2)

**Errors, optional fields and disabled buttons**
- **Conflict on when to validate.** [Tested] Baymard found inline validation consistently improved recovery when it runs on leaving the field, clears as soon as the input is fixed, and never fires early. — [Baymard, inline validation](https://baymard.com/blog/inline-form-validation). NN/g agrees with inline validation after the person leaves the field. — [NN/g form errors](https://www.nngroup.com/articles/errors-forms-design-guidelines/). GOV.UK says do **not** validate on leaving a field; wait for the Continue tap unless your own research supports it, partly because of slower typists. — [GOV.UK validation](https://design-system.service.gov.uk/patterns/validation/)
- [Guidance] On an error, keep every answer, show a message beside the field and a linked summary at the top, and move focus to the summary. — [GOV.UK validation](https://design-system.service.gov.uk/patterns/validation/), [GOV.UK error summary](https://design-system.service.gov.uk/components/error-summary/)
- [Guidance] Reuse the label's words ("Enter your street address"). Avoid "invalid", "This field is required", "oops" and "sorry". — [GOV.UK error message](https://design-system.service.gov.uk/components/error-message/)
- [Guidance] Do not present lack of capacity as a field error. Take the person to a page that explains the problem and what to do next. — [GOV.UK error message](https://design-system.service.gov.uk/components/error-message/)
- **Conflict on marking fields.** [Tested] Baymard found that 32% of users hit a validation error on forms that marked only optional fields, and recommends marking both. — [Baymard, required and optional fields](https://baymard.com/blog/required-optional-form-fields). NN/g says mark every required field. — [NN/g required fields](https://www.nngroup.com/articles/required-fields/). GOV.UK says mark only optional fields and never use asterisks. — [GOV.UK question pages](https://design-system.service.gov.uk/patterns/question-pages/). Baymard notes that its finding covers checkouts and long account forms; short contact forms are much less affected.
- [Guidance] Disabled buttons have poor contrast and confuse some users, so avoid them unless research supports them. — [GOV.UK button](https://design-system.service.gov.uk/components/button/)
- [Opinion, from observation] People reaching a disabled Continue button slow sharply and often cannot tell what is missing. — [Smashing Magazine, disabled buttons](https://www.smashingmagazine.com/2021/08/frustrating-design-patterns-disabled-buttons/)
- [Guidance with field example] Some people double-tap buttons; GOV.UK Notify users sent duplicate invitations this way. Handle duplicates on the server as well as in the browser. — [GOV.UK button](https://design-system.service.gov.uk/components/button/)

**Review and confirmation**
- [Guidance] Show one check-answers page just before submission. State that nothing is sent until the person confirms, add a Change link to each section, keep answers pre-filled, and return people straight to the review after an edit. Show skipped optional answers as "Not provided". The submit button should name its action. — [GOV.UK check answers](https://design-system.service.gov.uk/patterns/check-answers/)
- [Guidance] The confirmation page must include a reference number if one exists, what happens next and when, contact details and a way to save a record. — [GOV.UK confirmation pages](https://design-system.service.gov.uk/patterns/confirmation-pages/)
- [Guidance] Some people bookmark this page as a receipt, so let them return to it. — [GOV.UK confirmation pages](https://design-system.service.gov.uk/patterns/confirmation-pages/)

### Inferences
- Five steps (service, town, arrival, details, review) are within the range Baymard found workable. Plain text such as "Step 2 of 5" above a real heading satisfies USWDS and avoids the clickable stepper GOV.UK criticizes.
- Show soonest availability for the town before asking for contact details. This limits the late "no slots" failure seen in grocery testing.
- Use tappable date chips, then a short list of labeled windows for the selected date. Repeat the full date above the windows. Keep an explicit Continue button.
- If a slot disappears at submission, use a dedicated screen: "That time was just taken. Your details are saved." Follow it with the nearest alternatives.
- Reasonable compromise on validation: check format when a completed phone or address field is left, never flag an untouched field, clear the error live, and always recheck on Continue with a summary.
- With about four fields, write "(optional)" on access notes and "(required)" on the rest. This follows Baymard and avoids the asterisk dispute.
- Town is asked before address. Carry it into the address step instead of asking again.

### Gaps
- No public study compares arrival windows with exact times, or tests a contractor booking form.
- Baymard's full specification for date and time selectors is behind its paywall. — [Baymard guideline 1944](https://baymard.com/guidelines/1944-designing-the-date-and-time-selector)

## 2. How should a pending request be worded so nobody thinks it is confirmed?

### Takeaway
No controlled study of pending-booking wording was found, and GOV.UK lists a closely related confirmation-page question as a known research gap. Good practice is consistent: name the state, say who acts next and by what time, and make the pending and confirmed screens look different.

### Cited Findings
- [Guidance] GOV.UK says research is still needed on confirming transactions that are one part of a wider task, "where you might need to emphasise next steps more than completion". — [GOV.UK confirmation pages](https://design-system.service.gov.uk/patterns/confirmation-pages/)
- [Example] Airbnb labels unaccepted requests "Pending", says the host has 24 hours, states what happens on decline or no response ("Declined" or "Expired", with a refund), and lets guests cancel while pending. — [Airbnb Help](https://www.airbnb.com/help/article/2810)
- [Anecdote, search excerpt only] Airbnb hosts describe guests who treat a request as a completed booking. The thread now redirects and its text could not be opened, so treat this as weak support. — [Airbnb Community thread](https://community.withairbnb.com/t5/Community-cafe/Guests-Misunderstanding-what-Requesting-to-Book-Means/td-p/1219802)
- [Example] MyTime separates a "request has been received" notice from a later booking confirmation, and gives the business Accept and Change buttons. — [MyTime, appointment requests](https://help.mytime.com/support/solutions/articles/31000175045)
- [Example] Jobber separates request forms (reviewed before scheduling) from booking forms (placed directly on the calendar). — [Jobber online booking](https://help.getjobber.com/en/articles/online-booking/)
- [Example, search excerpt only] Notifi, a contractor booking tool, reportedly shows "Request received", the requested window, a reference number and a line saying the appointment is not confirmed yet. The article would not load for verification. — [Notifi help](https://intercom.help/notifi-help/en/articles/17018751-how-online-booking-works)
- [Expert guidance] Offer both a status page people can check and messages sent when the status changes. Tell people about the page when they submit. — [NN/g status trackers](https://www.nngroup.com/articles/status-tracker-progress-update/)
- [Expert guidance] Put the latest status first, use plain language, state the exact wait where possible, keep earlier updates visible, and let people correct contact details. A vertical list suits mobile. — [NN/g status trackers](https://www.nngroup.com/articles/status-tracker-progress-update/)
- [Expert guidance] When staff must enter updates by hand, trackers risk being wrong or stale. NN/g suggests messages may serve better until updates can be automated. — [NN/g status trackers](https://www.nngroup.com/articles/status-tracker-progress-update/)
- [Guidance] Use adjectives for status labels, start with as few statuses as possible, and do not rely on color alone. — [GOV.UK tag](https://design-system.service.gov.uk/components/tag/)
- [Tested by several GOV.UK teams] White text on dark status tags was mistaken for buttons, so the design moved to dark text on a light background. — [GOV.UK tag](https://design-system.service.gov.uk/components/tag/)

### Inferences
- Reserve "booked", "confirmed", "see you", the check mark, the success color and Add to calendar for owner approval.
- Use "Request" in the button, the heading, the status label and the message. Mixed words would weaken the signal.
- Lead with the negative fact near the top, not in small print. Draft copy, to be tested:

| Moment | English draft | Spanish draft (needs native review) |
| --- | --- | --- |
| Submit button | Request this time | Solicitar este horario |
| Heading | We got your request | Recibimos su solicitud |
| First line | Your visit is not confirmed yet. | Su visita todavía no está confirmada. |
| Next step | [Owner] will reply by 5:00 p.m. on Tuesday, July 14. | [Dueño] le responderá antes de las 5:00 p. m. del martes 14 de julio. |
| Hold | We are holding this time for you until then. | Le reservamos este horario hasta entonces. |
| No reply | If you have not heard by then, call or choose another time. | Si no recibe respuesta, llame o elija otro horario. |
| Approved | Your visit is confirmed | Su visita está confirmada |

- Three customer-facing states cover most of the journey: Waiting for reply, Confirmed, Closed. An alternate offer needs its own clear call to action.
- State changes should come from the owner's Confirm tap, so no separate manual update can go stale.
- Quick test: show the pending screen for five seconds, then ask "Is someone coming? When? What happens next?" Any "yes, they are coming" answer is a failure.

### Gaps
- No quantitative evidence on misread rates or on the best word ("request", "pending", "waiting").
- WhatsApp delivery of these messages was outside this scope and is unconfirmed with the owner.

## 3. Which trust signals matter on a local contractor site?

### Takeaway
Reviews and price have the strongest evidence. A license badge moved hiring very little on a large home-services platform, though this does not remove any legal duty to hold or display one. Real people, real work photos and upfront fees have support from usability research.

### Cited Findings
- [Tested, large dataset] On a large US home-services platform, verified license status was unimportant to consumer choice relative to review ratings and prices. — [NBER working paper 26601](https://www.nber.org/papers/w26601)
- [Tested and survey] The same work covered more than a million requests. Hiring probability rose after a provider's first review, with no significant change after a license badge. — [MIT Sloan summary](https://mitsloan.mit.edu/ideas-made-to-matter/study-consumers-value-online-reviews-over-occupational-licensing)
- [Survey] Among 5,219 recent home-service buyers, under 1% named licensing among their top three reasons for hiring. 61% were sure their provider was licensed, and 52% learned this only when signing a contract. — [MIT Sloan summary](https://mitsloan.mit.edu/ideas-made-to-matter/study-consumers-value-online-reviews-over-occupational-licensing)
- [Survey, older] In a Farnsworth Group poll of 954 consumers, homeowners wanted past-work pictures, reviews, price and background information establishing legitimacy. Word of mouth remained the main way to find a pro. — [JLC](https://www.jlconline.com/business/sales-marketing/new-poll-shows-what-consumers-want-from-your-website_s/)
- [Tested, small qualitative study] Sites that omitted basic information were ruled out quickly. One participant rejected a cleaning company after 35 seconds because it gave no rates. Participants also disliked long forms just to get a price. — [NN/g trustworthiness](https://www.nngroup.com/articles/trustworthy-design/)
- [Tested] A single spelling mistake led one participant to doubt a moving company's care. — [NN/g trustworthiness](https://www.nngroup.com/articles/trustworthy-design/)
- [Tested, eyetracking] People study photos of real staff and products and ignore generic stock people and decorative images. — [NN/g photos](https://www.nngroup.com/articles/photos-as-web-content/)
- [Tested, over 70 participants in three rounds] People respond well to real employee photos, unbiased reviews, plain language and several ways to reach a person, and they compare a company's claims with third-party reviews. — [NN/g About Us](https://www.nngroup.com/articles/about-us-information-on-websites/)
- [Research-based, dated] Stanford's guidelines, drawn from over 4,500 people, include showing a real organization, honest people, credentials and easy contact, and avoiding small errors. — [Stanford web credibility](https://credibility.stanford.edu/guidelines/index.html)
- [Legal, search excerpt only] FTC rule 16 CFR Part 465 bars fake reviews and testimonials, including ones from people who do not exist. Effective October 21, 2024. — [eCFR Part 465](https://www.ecfr.gov/current/title-16/chapter-I/subchapter-D/part-465)

### Inferences
- Suggested order near the first action: owner's name and photo, visit fee and what it covers, rating with a link to its public source, service area, phone number, license number.
- Say "free", an exact fee, or how the price is set. Put this before the contact step.
- The prototype's generated installation photo cannot act as evidence of work. Replace it before launch with a dated job photo from the owner, captioned with the town and the work done.
- Do not ship sample reviews, ratings or job counts. Leave the block out until real ones exist.

### Gaps
- No controlled test was found of owner photo, fee display or license number on small contractor sites.
- State or local rules on showing a license number in advertising were not checked here, because the service area is unconfirmed.
- Agency statistics such as "82% consider licensing important" and "51% call missing prices a dealbreaker" appeared only in vendor or secondary sources. Do not rely on them.

## 4. How should Spanish and English be handled?

### Takeaway
Put a visible text toggle at the top right labeled with the other language's own name, keep the person on the same step, and have a fluent speaker write or review the copy. Allow large growth in short labels and spell out dates.

### Cited Findings
- [Guidance] For two languages, USWDS places a single toggle at the top right, separate from navigation. It should lead to the equivalent page and use the native name ("Español"). No flags, no country codes. — [USWDS two languages](https://designsystem.digital.gov/patterns/select-a-language/two-languages/)
- [Tested] US and Chinese participants looked first at the upper right, then the upper left. On mobile, NN/g recommends above the fold or inside the menu; a footer switcher was missed. — [NN/g language switchers](https://www.nngroup.com/articles/language-switching-ecommerce/)
- **Conflict on auto-detection.** USWDS advises against redirecting by location or browser setting. — [USWDS two languages](https://designsystem.digital.gov/patterns/select-a-language/two-languages/). NN/g recommends defaulting to the browser's language. — [NN/g language switchers](https://www.nngroup.com/articles/language-switching-ecommerce/). W3C supports browser-language negotiation plus visible links and a remembered choice, and warns against guessing from IP address. — [W3C language negotiation](https://www.w3.org/International/questions/qa-site-conneg)
- [Reference data] English strings of up to 10 characters average 200–300% of their length when translated into European languages; 11–20 characters, 180–200%; over 70 characters, 130%. W3C cites IBM. — [W3C text size](https://www.w3.org/International/articles/article-text-size)
- [Guidance] Digital.gov strongly discourages machine translation as the sole solution, even with a disclaimer, and calls for review by a qualified language professional. — [Digital.gov multilingual](https://digital.gov/resources/top-10-best-practices-for-multilingual-websites/)
- [Tested] In USAGov research, Spanish speakers preferred longer, more polite copy with words such as "please", while English speakers preferred minimal copy. The team writes for each language instead of translating directly. — [USAGov](https://www.usa.gov/blog/2024/08/how-multicultural-research-guides-usagovs-benefit-finder)
- [Tested, n=5] In a Census survey test, one Spanish-speaking phone user missed a question because of poor mobile spacing, and several struggled with a user ID login. — [Census RSM2018-19](https://www.census.gov/library/working-papers/2018/adrm/rsm2018-19.html)
- [Guidance] A US Digital Response and New Jersey guide says government Spanish is often not plain and tends to contain errors from too few native speakers or unchecked machine translation. — [USDR Spanish guide](https://usdr.gitbook.io/benefits-resource-hub/language-access/spanish-translation-guide-for-benefits-programs)
- [Guidance] Numeric dates are ambiguous across locales; naming the month removes the ambiguity. — [W3C date formats](https://www.w3.org/International/questions/qa-date-format)
- [Authority] The RAE recommends day, month, year in Spanish ("18 de agosto de 2024") with a lowercase month. It advises against the month-first order used in the United States. — [RAE, fecha](https://www.rae.es/dpd/fecha)
- [Authority] The RAE recognizes a 12-hour model with a part of the day, such as "las nueve de la mañana". — [RAE, hora](https://www.rae.es/dpd/hora)
- [Status] LEP.gov has been suspended since July 2025 pending review, so its language-toggle guidance is no longer available. — [LEP.gov](https://www.lep.gov/language-toggle)

### Inferences
- Default to the shared link's language, then the browser's, and never redirect mid-flow. Switching must keep the service, town, slot and typed details.
- Store the customer's language on the job so status messages match, and show it to the owner.
- Design button and tab widths from the Spanish text. Let labels wrap to two lines; do not shrink or truncate them.
- Show "Tue, Jul 14, 9–10 a.m." in English and "martes 14 de julio, de 9 a 10 de la mañana" in Spanish. Use one named month format everywhere.
- GOV.UK's "no please" rule was written for English. The USAGov finding suggests keeping courtesy in the Spanish copy.
- Offer Spanish only where someone can also answer in Spanish by phone or message.

### Gaps
- Whether the owner or customers want Spanish is unconfirmed.
- No study was found on Spanish-language home-service booking, or on "usted" versus "tú" in this setting. "Usted" is an assumption in the drafts above.

## 5. Which accessibility requirements apply?

### Takeaway
Use WCAG 2.2 AA as the working target. The DOJ says the ADA covers the websites of businesses open to the public, but it has no detailed technical rule for them. WCAG minimums are low for outdoor phone use, so design above them.

### Cited Findings

| Criterion | Level | What it requires | Where it bites here |
| --- | --- | --- | --- |
| [2.5.8 Target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) | AA | 24 × 24 CSS px, or enough spacing. W3C suggests 44 × 44 for important controls. | Time slots, date chips, call buttons |
| [2.4.11 Focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) | AA | A focused control is not entirely hidden by your content. Sticky headers and footers are named risks. | Sticky Continue bar, bottom tabs |
| [3.3.7 Redundant entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html) | A | Information already given is filled in or selectable. Browser autofill does not count. | Town, then address; editing from review |
| [1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) | AA | No two-way scrolling at 320 CSS px wide, except content that needs two dimensions. | Week view |
| [1.4.4 Resize text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) | AA | Text grows to 200% with no loss. | Slot labels, status tags |
| [1.4.3 Contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) | AA | 4.5:1 for text, 3:1 for large text. | Muted labels, unavailable slots |
| [2.5.7 Dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) | AA | Every drag has a single-tap alternative. | Moving a visit in Week |
| [4.1.3 Status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) | AA | Status changes reach assistive technology without moving focus. | "Saved", "Slot taken", loading |
| [2.2.1 Timing adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) | A | Time limits can be turned off, adjusted or extended, with exceptions that include limits over 20 hours. | Any countdown on a held slot |

- [Legal guidance] The DOJ states that the ADA applies to all goods and services offered by public accommodations, including on the web. — [ADA.gov web guidance](https://www.ada.gov/resources/web-guidance/)
- [Legal guidance] The DOJ says it has no regulation setting detailed standards. Businesses have flexibility in how they comply, but must comply; WCAG and Section 508 are named as helpful guidance. (Guidance dated March 2022, still posted.) — [ADA.gov web guidance](https://www.ada.gov/resources/web-guidance/)
- [Legal guidance] The DOJ lists 12 categories of public accommodations, including service establishments, and says nearly all businesses that serve the public fall within them. — [ADA Title III primer](https://www.ada.gov/resources/title-iii-primer/)
- [Legal guidance] DOJ examples cover contrast, not relying on color alone, alt text, labels, error alerts, zoom, headings, keyboard access and a way to report problems. It warns that a clean automated report or overlay does not prove accessibility. — [ADA.gov web guidance](https://www.ada.gov/resources/web-guidance/)
- [Legal commentary] The 2024 rule that names WCAG 2.1 covers state and local governments. In April 2026 the DOJ extended its deadlines by one year, to April 2027 and April 2028. — [Ogletree](https://ogletree.com/insights-resources/blog-posts/dojs-extension-of-government-website-accessibility-guidelines-may-impact-private-sector-websites/)
- [Tested] For reliable touch, NN/g cites research supporting targets of at least 1 cm × 1 cm. — [NN/g touch targets](https://www.nngroup.com/articles/touch-target-size/)

### Inferences
- Phones render roughly 160 CSS px per inch, so 1 cm is about 63 px and 44 px is about 7 mm (my calculation; it varies by device). Aim for 56–64 px on primary actions and slot rows, with 48 px as the floor.
- Unavailable slots are exempt from contrast rules if inactive, but people still need to read them. Omit them or label them "Full".
- At 320 px, Week should become a stacked day list. A seven-column grid will not hold at large text sizes.
- Check that a sticky action bar does not cover the focused field when the phone keyboard is open.

### Gaps
- This is not legal advice. State law, lawsuit frequency and settlement figures were not verified from primary sources.
- A search result claimed that Title III web rulemaking is paused indefinitely. The source was not verified.

## 6. What works for a tradesperson managing a schedule on a phone?

### Takeaway
Use a list-first Today view with everything for the visit on one screen, large separated buttons and a day's data stored on the phone. App reviews repeatedly name weak-signal failures, lost notes, tiny or crowded buttons, extra taps and disruptive redesigns. This is complaint evidence, not a measure of how common the problems are.

### Cited Findings

**Agenda or grid**
- [Tested, on personal computers] Finding dates was faster in a list calendar than a grid, including across month breaks. Finding weekdays was faster in the grid, but the difference disappeared once days were highlighted in the list. — [Hund, Dowell and Müller, UCL](https://discovery.ucl.ac.uk/id/eprint/1408077/1/Revised%20Aug%202013.pdf)
- [Anecdote] A Jobber user almost missed shifts and disliked having to tap each day to find the next one. — [App Store review feed, August 4, 2026](https://itunes.apple.com/us/rss/customerreviews/page=2/id=1014146758/sortby=mostrecent/json)
- [Anecdote] A Jobber user dislikes that closing a job in week view returns to the top of the screen. — [Capterra, November 23, 2026](https://www.capterra.com/p/127994/Jobber/reviews/)

**Touch, grip and gestures**
- [Tested, field observation] 75% of people touch the screen with one thumb, but fewer than 50% hold the phone in one hand, and they shift grip often. — [Hoober 2017](https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php)
- [Tested] People tap most accurately in the center: about 7 mm works there, against about 12 mm in the corners. Hoober calls the popular thumb-zone chart incorrect. He advises primary content in the center, secondary actions along the top and bottom, and dangerous actions far from others. — [Hoober 2017](https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php)
- [Opinion] Swipe actions lack visible cues, can hide the item being acted on, and cause accidental loss. NN/g advises confirmation or undo, and not hiding key actions behind a swipe. — [NN/g contextual swipe](https://www.nngroup.com/articles/contextual-swipe/)

**Sunlight**
- [Tested, n=36] Brighter surroundings reduced color discrimination on a phone. The loss was concentrated in light colors: just-noticeable differences at L* 95 grew by about 60% from the dimmest to the brightest condition. The authors warn about designs relying on subtle distinctions among light colors. — [Nikitenko et al., Graphics Interface 2026](https://cs.uwaterloo.ca/~dvogel/gi2026/papers/1075b.pdf)
- [Tested, literature review] Light mode generally performs better for people with normal vision. In simulated daylight, however, one glance-reading study found no significant difference between light and dark, while larger text was faster. Some people with cataracts may do better in dark mode. — [NN/g dark mode](https://www.nngroup.com/articles/dark-mode/)

**What Jobber and Housecall Pro users say**

Sample: the 100 most recent US App Store written reviews for each app, read December 23, 2026. Written reviews over-represent strong feelings. Jobber's overall rating was 4.8 from about 22,000 ratings. — [iTunes lookup](https://itunes.apple.com/search?term=jobber&entity=software&country=us&limit=5)

| App | Dates covered | 5 star | 4 star | 3 star | 2 star | 1 star |
| --- | --- | --- | --- | --- | --- | --- |
| Jobber ([page 1](https://itunes.apple.com/us/rss/customerreviews/page=1/id=1014146758/sortby=mostrecent/json), [page 2](https://itunes.apple.com/us/rss/customerreviews/page=2/id=1014146758/sortby=mostrecent/json)) | April 12 – December 19 | 56 | 5 | 6 | 8 | 25 |
| Housecall Pro ([page 1](https://itunes.apple.com/us/rss/customerreviews/page=1/id=692833651/sortby=mostrecent/json), [page 2](https://itunes.apple.com/us/rss/customerreviews/page=2/id=692833651/sortby=mostrecent/json)) | August 13 – December 20 | 33 | 11 | 14 | 4 | 38 |

- [Anecdote] **Weak signal, Jobber.** "Has to query for the schedule every time the app opens"; timers need internet. Another user lost paragraphs of notes after "the SLIGHTEST network hiccup". — [Jobber feed, July 7 and May 28, 2026](https://itunes.apple.com/us/rss/customerreviews/page=2/id=1014146758/sortby=mostrecent/json)
- [Anecdote] **Offline mode exists but misfires, Jobber.** One user says the offline notice appears "way too frequently even when you have full bars". — [Jobber feed, August 27, 2026](https://itunes.apple.com/us/rss/customerreviews/page=1/id=1014146758/sortby=mostrecent/json)
- [Anecdote] **Weak signal, Housecall Pro.** One user asks the app to store that day's information for spotty areas. Another says it needs very fast internet for "simple calendar, notes". — [Housecall Pro feed, October 22 and 4, 2026](https://itunes.apple.com/us/rss/customerreviews/page=2/id=692833651/sortby=mostrecent/json)
- [Reviewer test, competitor] Connecteam found that Housecall Pro's app "doesn't function offline at all". Connecteam sells competing software. — [Connecteam](https://connecteam.com/reviews/housecall-pro/)
- [Anecdote] **Small and crowded buttons, Housecall Pro.** "Buttons are tiny and cramped, so techs in gloves mis-tap all the time." Another user hits "On my way" and "Start" while scrolling to the address. — [Housecall Pro feed, December 18 and 20, 2026](https://itunes.apple.com/us/rss/customerreviews/page=1/id=692833651/sortby=mostrecent/json)
- [Anecdote] **Information split across tabs, Housecall Pro.** Several November and December reviews object to a redesign that moved notes, attachments and job details from one scrolling page into separate sections. — [Housecall Pro feed](https://itunes.apple.com/us/rss/customerreviews/page=1/id=692833651/sortby=mostrecent/json)
- [Anecdote] **Names instead of addresses, no day map, Housecall Pro.** One user wants addresses on the schedule; another wants a map for planning the day's route. — [Housecall Pro feed, December 9 and 17, 2026](https://itunes.apple.com/us/rss/customerreviews/page=1/id=692833651/sortby=mostrecent/json)
- [Anecdote] **Heat and gloves, Jobber.** A user could not see text while typing to customers "in 100 degree Florida heat with gloves on". — [Jobber feed, August 6, 2026](https://itunes.apple.com/us/rss/customerreviews/page=1/id=1014146758/sortby=mostrecent/json)
- [Anecdote] **Customer self-service, Housecall Pro.** One owner expected customers to reschedule or cancel in the portal and found they could not. — [Housecall Pro feed, December 15, 2026](https://itunes.apple.com/us/rss/customerreviews/page=1/id=692833651/sortby=mostrecent/json)
- [Review summary] Jobber users value drag-and-drop, color coding and phone access, and want a follow-up list on the home page and edits from the schedule screen. — [GetApp](https://www.getapp.com/operations-management-software/a/jobber/reviews), [Capterra](https://www.capterra.com/p/127994/Jobber/reviews/)

### Inferences
- **Today:** requests awaiting an answer with their deadlines, then the next stop, then later stops. Each row shows arrival window, town or street, service and customer name.
- **Visit screen:** one scroll with address, access notes, scope and history. Call, Message and Directions are labeled buttons.
- **Week:** a vertical list of days showing open, held, booked and blocked time. Use words or patterns as well as color. Move a visit with "Move" and a day and time choice; dragging can be an extra.
- **Jobs:** search first, by name, town or phone.
- Put Confirm in easy reach and keep Decline and Cancel visibly apart. Use undo for reversible actions and a named confirmation for ones that message a customer.
- Store today and tomorrow on the phone. Show "Saved on this phone, will send when connected" for notes. Do not confirm a request offline, because another change may have taken the slot.
- Use strong contrast, large text and solid status colors with dark text. Avoid pale gray panels and faint tints as the only sign of a state.

### Gaps
- No controlled study was found of agenda versus grid on phones for field workers, or of glove use with web booking tools.
- Google Play reviews were not sampled, and themes were read by one person without formal coding.
- The owner's actual phone, signal and habits are unknown. One ride-along or a screen-recorded day would outweigh these reviews.

## 7. What makes a site look generic or AI-generated, and what should replace it?

### Takeaway
Designers name a consistent set of defaults: Inter everywhere, purple gradients, centered hero with a badge, identical icon cards, colored card edges and stat banners. This is opinion plus one informal count, not proof of authorship or of customer harm. The recommended remedy is specific content and a deliberate identity, not swapping one trend for another.

### Cited Findings
- [Informal count] A developer scored 1,590 recent Show HN sites against 16 patterns that he and designer friends associate with AI. 22% had four or more. He estimates 5–10% false positives and calls the result "just uninspired". — [Adrian Krebs](https://www.adriankrebs.ch/blog/design-slop/)
- [Opinion] His list includes Inter used for everything, one serif italic accent word, purple, gradients everywhere, permanent dark mode with weak gray text, all-caps labels, a badge above the headline, colored card edges, identical icon-topped cards, numbered "1, 2, 3" steps, stat rows, emoji navigation and glass effects. — [Adrian Krebs](https://www.adriankrebs.ch/blog/design-slop/)
- [Vendor explanation] Anthropic says that without direction its model converges on Inter, purple gradients on white and minimal animation, because safe choices dominate training data. It adds that models can converge on a second default, such as Space Grotesk, after being told to avoid the first. — [Claude blog](https://claude.com/blog/improving-frontend-design-through-skills)
- [Opinion] A December 2026 design-education article adds cream backgrounds, large italic serif headlines, bento grids, everything inside a card, cards within cards and uniform emphasis. It recommends a palette tied to the brand, layout built around content priorities and varied sections. — [Supercharge Design](https://supercharge.design/blog/60-signs-of-ai-slop-in-ui-design)
- [Opinion] Creative Bloq argues that sameness predates AI: design systems and category conventions had already narrowed the field, and AI speeds up the copying. — [Creative Bloq](https://www.creativebloq.com/ai/everything-looks-the-same-now-what)
- [Tested, small] When prices and offers were similar, visual design strongly influenced choice: four of five participants preferred one snack service's site over its rival. In the same study, dark, cluttered sites suited a cleaning company badly. — [NN/g trustworthiness](https://www.nngroup.com/articles/trustworthy-design/)

### Inferences
- Familiar controls are fine. Keep forms, date pickers and status labels conventional, and put the distinctiveness in photography, color, type, words and the way the service is explained.
- Draw identity from the real business: the owner's van, uniform, tools, towns, handwriting or invoice style. The owner must supply these.
- Specific sentences do more than decoration. "We measure the room, check the panel and give you a written price" could belong to few other pages; "Comfort you can trust" fits any.
- Use cards only for items people choose between or act on, such as services, slots and jobs.
- The booking itself does not need a "1, 2, 3 how it works" row if the first screen already lets people start.
- Swap test: replace the business name with a competitor's. If nothing reads wrong, the page is still generic.

### Gaps
- No study was found showing that homeowners notice these patterns or trust a contractor less because of them.
- Trait lists date quickly. Cream backgrounds and serif accents, once an escape from the default, now appear on them.

## 8. Which recommendations should the design team act on first?

### Takeaway
The best-supported changes are fewer fields, a date-then-time picker, forgiving entry, preserved answers, upfront fees and real evidence. Pending-state wording has little direct evidence and is the most important thing to test locally.

### Cited Findings

| Priority | Change | Strength | Source |
| --- | --- | --- | --- |
| 1 | Pick a date first, then a window for that date | Tested, other sectors | [Baymard](https://baymard.com/research-articles/food-delivery-takeout-launch) |
| 2 | State fee and scope before asking for contact details | Small tests, consistent | [NN/g](https://www.nngroup.com/articles/trustworthy-design/) |
| 3 | One name field, forgiving phone, address suggestions plus manual fields | Tested | [Baymard fields](https://baymard.com/blog/checkout-flow-average-form-fields), [Baymard address](https://baymard.com/blog/automatic-address-lookup) |
| 4 | Keep all answers on Back, error, Change and lost slot | Standard and guidance | [WCAG 3.3.7](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html), [GOV.UK](https://design-system.service.gov.uk/patterns/validation/) |
| 5 | Active buttons with clear errors | Guidance | [GOV.UK](https://design-system.service.gov.uk/components/button/) |
| 6 | Separate "request received" from "visit confirmed" in words and appearance | Examples only; test it | [Airbnb](https://www.airbnb.com/help/article/2810), [GOV.UK gap](https://design-system.service.gov.uk/patterns/confirmation-pages/) |
| 7 | Real job photos and linked reviews | Large dataset for reviews, eyetracking for photos | [NBER](https://www.nber.org/papers/w26601), [NN/g](https://www.nngroup.com/articles/photos-as-web-content/) |
| 8 | Owner list view, one-screen job, large separated actions, stored day | Mostly complaints, some touch research | [Hoober](https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php), [App reviews](https://itunes.apple.com/us/rss/customerreviews/page=1/id=692833651/sortby=mostrecent/json) |

### Inferences
- Five to eight people per language, on their own phones, would be enough to expose major misunderstandings. Include at least two older participants and one using large text.
- Suggested tasks: book the soonest visit; fix a wrong phone number from review; explain whether anyone is coming; switch language halfway through; recover when the slot has gone.
- For the owner: find the next address in bright light, answer a request while standing, move a visit without dragging, and add a note with no signal.

### Gaps
- Sample-size advice above is professional judgment, not a cited finding.
- Findings here describe general patterns. This research did not audit the current prototype against them.
