# AC service booking

Prototype handoff • 12 December 2026

## Scope and status

Jose is designing a booking site for a friend's small AC installation business.
Customers choose a service. The owner decides which times to offer each week.
Use this file for orientation. Treat the design recommendations as proposals until the owner confirms them.
Use the development branch of JoseK0514/ac-service-booking for this project.
The newest artifact is a standalone HTML prototype with embedded assets and in-memory demo state.
The plan and design review predate that prototype. They describe proposed behavior and earlier design work.
The project has no production calendar, backend, authentication, deployment or outbound messages.

## Where to look

| Question | Source |
| --- | --- |
| How do I run it, and which flows were checked? | README.md |
| Where is the current interactive design? | outputs/Alero-AC.html |
| What did Jose tell us? | PRODUCT.md |
| How should both sides work? | outputs/AC-booking-plan.pdf |
| What are the booking and scheduling rules? | outputs/Booking-rules.md |
| Which prior design issues led to changes? | outputs/Design-review.md |
| Which values are examples? | The plan's walkthrough and owner decisions |
| What may be shared? | The PDF uses fictional examples and a generated photo |

Open the HTML file in a browser and use only fictional details. Reloading resets the preview.
The Owner preview button switches roles in the same tab. It supplies no access control.
Keep the customer's view and the owner's draft and published hours distinct.

## Design context

Design for a person scheduling field visits from a phone and a customer using a shared link.
Give this business an independent identity. Jose rejected the visual overlap with Yavi and NEVORA.
Use service names the owner verifies. The sample mark, towns, hours and installation photo are illustrative.
Use plain language about what the visit covers and who confirms it.
An estimate appointment and the later installation are separate commitments.

## Proposed booking rules

- Never write prices into code, designs or sample data. The owner enters them in settings, and the booking pages show his values.
- Start with one schedule and an owner who confirms incoming requests.
- Publish available windows for a service and area. Keep drafts private.
- Let the owner copy open hours into a draft. Recheck exceptions and existing work before publication.
- Hold one chosen window on submission while the owner reviews it. Set an expiry.
- A customer request may become a confirmed visit, an alternate offer or a closed request.
- Store one job record across intake, estimate and installation, with separate visits.
- Capture calls and chat referrals through the same availability checks as public requests.
- Keep confirmed work when the owner edits the week. Move a visit in one transaction.
- Review the current plan for the release, expiry and retry cases before changing a state.
- Confirm WhatsApp usage with the owner. A message draft is not delivery evidence.

## Before implementation

Establish the real service menu, service areas, arrival windows, crew capacity and travel allowance.
Confirm the language, visit fee policy, normal reply time, cancellation terms and contact channel.
Ask which calendar contains current commitments before proposing synchronization.
Inspect the target repository and its local agreements before selecting libraries or running scripts.
The preview needs no dependencies. The repository has no package scripts, migrations or CI.

## Verification priorities

Exercise two requests for the last opening and a retry after a lost response.
Test copying a week containing a closed day, a blocked interval and a confirmed installation.
Check that expired offers and canceled visits cannot overwrite later decisions.
Keep contact details out of public availability. Scope the customer's access to one job.
Use fictional contacts, isolated data and simulated delivery when testing.
Check customer and owner layouts on a narrow phone, with large text and a keyboard.
Use the plan's pilot tasks as future acceptance checks with the owner and customers.
