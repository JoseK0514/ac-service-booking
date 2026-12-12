# AC booking design review

12 December 2026 • Design proposal

## What changed

The first drawing gave customers an estimate form. The second used a photograph and the owner's next stop. Jose then described customers choosing a service and the owner setting his weekly schedule. The new drawings pair those two tasks on page 1. Pages 2 through 6 follow one visit through the job record. The company name, three-slat mark and generated interior photo illustrate a direction for discussion.

I assessed the earlier rust-and-cream drawing at its original 1278 × 1230 pixels. Each roughly 625-pixel panel corresponds to an assumed 390-pixel-wide layout, about 1.6 image pixels per design pixel. Sampled colors and prior sizes are estimates. The new PDF uses 390 × 772 design units per phone. The printed scale varies with the reader's zoom.

## Review of the earlier drawing

The ratings below concern the earlier concept. The final column records the proposed change or the feature worth keeping.

| Dimension | Rating | Visible evidence and effect | Design response |
| --- | --- | --- | --- |
| Contrast | Pass | Sampled dark text #211813 on #F6ECE0 measures about 14.94 to 1. White on the sampled rust button #962E1E measures 7.76 to 1. Both clear 4.5 to 1. | Keep strong contrast between text and the page. |
| Palette coherence | Pass | The same warm background and rust actions connect the public and private views. | Keep one shared palette. Let the installation photo carry the warmth. |
| Semantic color | Minor issue | The static Next stop label and Directions button share a fill. A user could tap the label. | Use a plain label and keep the solid fill for the action. |
| Color accessibility | Minor issue | Action labels remain understandable in grayscale. The image lacks a selected time or an error example. | Pair a selected time with a check and outline. Pair errors with words. Verify forced colors on the build. |
| Clickability | Minor issue | Jobs looks like a link. The callback row looks like a printed note. | Underline text links, add a chevron to detail rows and make the entire row a target. |
| State visibility | Major issue | No distinction between an inquiry and a confirmed visit appears. A customer could expect an installer to arrive. | Give each state a heading, date, purpose and available next action on pages 4 and 5. |
| Primary action | Major issue | Request an estimate is visible, but a customer cannot choose the service the owner offers. | Give each service a descriptive row. Use one main action once the customer has chosen a time. |
| Discoverability | Major issue | Today and Jobs leave the weekly publishing task out of sight. | Put Week between Today and Jobs and label the draft, preview and publish actions. |
| Type scale | Minor issue | The time dominates most of the top section. It leaves little space for a route or pending work. | Use 40 for the next arrival, 32 for the page title, 20 for section headings and 16 to 18 for ordinary text. |
| Readability | Pass | Short labels and strong ink are legible at the assumed width. | Use regular-weight body copy with a line height of about 1.4. Wrap long addresses. |
| Type consistency | Minor issue | Condensed heavy headings compete with the time and action labels. | Use Hanken Grotesk, a regular body and semibold or bold actions. Keep times aligned. |
| Typography tokens | Unverified | An image provides no inspectable style bindings. | Map approved sizes to the target project's scale during implementation. |
| Entry point | Major issue | The original photo occupies nearly half the customer screen. It delays the service decision. | Use a shallow photo strip. Place the three ways to begin below it. |
| Eye flow | Minor issue | The public page ends at a callback. The owner has no path from a week to its public availability. | Continue from service to town to time. Pair the day editor with a customer-facing preview. |
| Weight | Minor issue | Heavy rules, oversized headings and filled labels divide attention. | Use light separators for grouping and a single dark action for each decision. |
| Emphasis | Minor issue | The “Next stop” fill competes with Directions. | Reserve emphasis for the next action, including Confirm visit and Publish 5 openings. |
| Cognitive load | Pass | Each screen has a clear purpose and little incidental text. | Keep the focus on the current task. Put quote details in the job record. |
| Content priority | Major issue | The user cannot tell which services or days are available. | Show the service choice at entry and the visible weekly inventory in the owner view. |
| Scanning | Minor issue | The time and name align in one row. One row gives little evidence about a full week. | Give the day, town and opening count stable columns, then stack them at large text sizes. |
| Progressive disclosure | Minor issue | The callback page gives little indication of the work the customer must do next. | Show fee and time choices before contact details. Ask for equipment information after the visit. |
| Continuity | Minor issue | The owner and customer examples lack a common service or request. | Keep the same service, request number, arrival and address through review and confirmation. Keep the same left edge for fields. |

## Brand evidence and design references

The project lacked mood.md, voice.md and tokens.md. I skipped mood, voice and token compliance scoring. Jose's stated requirement for an independent identity guides the proposal. The small mark repeats the angles of the AC outlet and window louvers. The two sides share that mark, the type family, plain verbs and one white surface. Replace the working name and photo with owner-approved material before publication.

I used the supplied Mobbin design study for its flat surfaces, restrained controls and typography. I inspected appointment forms and daily agendas on 21st for structure. UI/UX Pro Max returned a law-oriented type pairing and then a glass treatment for a broad contractor search. Neither established an AC-specific identity. I used the local UX matches for inline errors and visible focus. The following patterns are design references, with original drawings in the PDF.

- The service-first form and calendar examples informed the request sequence. [21st appointment form](https://21st.dev/@olewandowski1/components/booking-2) · [Mobbin design study](https://getdesign.md/mobbin/design-md)
- The owner can review an assessment, limit service areas and account for travel. [Jobber online booking](https://help.getjobber.com/en/articles/online-booking/)
- The site visit and the quote precede the installation in this example. [ENERGY STAR contractor guidance](https://www.energystar.gov/saveathome/heating-cooling/10-tips-hiring) · [Jobber quote approvals](https://help.getjobber.com/en/articles/quote-approvals/)

## Proposed visual specifications

The following contrast calculations use relative luminance for the stated color pairs. Text targets at least 4.5 to 1, and essential control boundaries target 3 to 1. [W3C text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [W3C non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

| Role | Foreground | Background | Ratio |
| --- | --- | --- | --- |
| Body and inverse primary button | #141414 | #FFFFFF | 18.42 to 1 |
| Supporting text | #565B62 | #FFFFFF | 6.84 to 1 |
| Selected time | #004FDB | #ECF2FF | 5.96 to 1 |
| Focus on white | #004FDB | #FFFFFF | 6.69 to 1 |
| Field outline | #717781 | #FFFFFF | 4.51 to 1 |
| Destructive link | #A62317 | #FFFFFF | 7.31 to 1 |

A faint placeholder from the general design reference would give 1.97 to 1 on its field (#ADADAD on #F0F0F0). A light outline (#E0E0E0 on white) would give 1.32 to 1. Use the supporting text and field outline above. Pale separators serve as decoration.

Use 24-pixel phone margins where space allows, 8-pixel gaps between targets and a 4-pixel spacing increment. Set 52-pixel primary controls and allow them to grow with text. Give text links, navigation arrows and icon buttons at least 44 by 44 pixels of usable area. At small widths, stack wrapping content above the action. On a wider screen, show the calendar beside the selected day. Keep the customer form in a single reading column.

## Component inventory and review gates

| Area | Components and states |
| --- | --- |
| Public entry | Service rows, scope and fee, area lookup, contact link, help choosing. Hide inactive services. |
| Available times | Town field, local date headings, single-select window rows, checked state, callback alternative. Distinguish loading, full, outside area and failed lookup. |
| Request | Visible contact labels, contact preference, address, optional notes, editable summary, terms, pending submit and retry. Preserve choices after Back. |
| Manage visit | Scoped private link, pending receipt, deadline, confirmed visit, calendar export, alternate time, withdrawal, reschedule and cancellation confirmation. |
| Owner setup | Sign-in, service editor, duration, fee, towns, working days, holidays, buffer and review cutoff. Use one schedule in the pilot. |
| Week | Previous and next week, copy hours, date editor, blocked time, draft, customer preview, publish, change conflict and retry. |
| Today | Next stop, directions, call, late update, requests sorted by deadline, contact failures, follow-up list and Add job. When clear, offer to look at the week. |
| Jobs | Search, contact match, notes, owner action history, quote acceptance, equipment and access check, install block and completion record. |

Provide a visible two-pixel focus outline with a contrasting gap. Add labels to icon controls and preserve keyboard order. Pair errors with the affected field and announce the result. Move focus to the receipt after success. Keep text clear of fixed navigation and the on-screen keyboard. Support reduced motion and system colors. [W3C form feedback](https://www.w3.org/WAI/tutorials/forms/notifications/) · [W3C focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)

I reviewed the rendered PDF and calculated color contrast. The Impeccable code detector could not scan the PDF. There is no application implementation or approved Figma source in this workspace. The build-design comparison, responsive behavior, target sizes, assistive technology, service permissions and concurrent booking tests belong to the future build. Compare rendered screens at 320, 390, 768 and 1440 CSS pixels, including 200% zoom and a long address. Record the actual implementation differences against the approved design.
