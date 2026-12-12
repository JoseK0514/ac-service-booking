# Booking rules for a small AC installer

## Recommendation

Let customers choose a service and request an arrival window from the owner's published week. Give the owner the final say on routing. Use one calendar for website requests and the work he arranges by phone or chat. Start with one crew and one service time zone.

A callback form can collect leads when the schedule is full. Instant confirmation could work for repeatable visits once the owner knows their duration, keeps the calendar current and checks route feasibility. Start with owner approval. Let a customer who needs a new unit or a replacement request an estimate visit. The owner books the installation after the customer accepts the scope and the owner checks equipment and crew time.

Jose suggested a service menu and a weekly schedule. The owner has yet to verify the proposed services, approval policy and possible use of WhatsApp. Alero AC, locations, people, fees and windows in the drawings are examples. The model below describes proposed behavior. The team has yet to build or test the service.

## Weekly setup

- The owner edits the public service name, scope, visit type, duration, price or estimate fee disclosure, service towns and active flag. Include a route for people who need help choosing. Publish verified services only.
- Define local working days, notice period, last bookable date, review hours and deadline, travel buffer and exceptions. Use explicit weekly publication. Keep future weeks closed until publication. Let the owner publish capacity while arranging private jobs outside public hours.
- Copy a previous week's opening pattern and service-area rules to a draft. Exclude customers, jobs, holds, outdated closures and one-off exceptions. Overlay the target week's existing commitments, closures and blocks. A draft never changes public availability.
- Preview by service and town, then publish the difference against the latest schedule version. If the owner edited the week in another tab, ask them to review the changed dates again. Save atomically. Preserve existing appointments and live holds. Surface affected jobs for personal contact before closing an occupied period.
- Represent each offer with a local arrival range and an internal occupied interval. A safe default reserves from the earliest arrival through the latest arrival plus duration and trailing travel buffer. One crew cannot have overlapping occupied intervals. Use the end as an exclusive boundary. Store instants with the business time zone and render a named local date and zone.
- For example, arrival between 9 and 10, a 45-minute visit and 15 minutes of travel consume 9 through 11. The next start is 11. Adjust minutes to actual work and route. Apply the same rules to every intake channel. Owner can block time for an installation with its own duration.
- Offer only windows for which a review can finish before the notice cutoff. One possible default is two working hours for review. Calculate the deadline using open office hours, show the exact deadline to both people, and stop offering times that cannot accommodate it. Owner confirms final settings before any public launch.

## Customer journey

1. Open the service link. Carry a valid service choice forward, including from a shared link. Explain the price or assessment fee and what the visit covers before asking for personal details. Use verified business contact information.
2. Choose town. Offer useful alternatives outside coverage, including contacting the company if the town is missing. For a covered town show a short list of available dates and arrival windows. If none suit, collect a callback request with name, phone, town, service and contact permission. This consumes no booking capacity.
3. Choose a window. Keep it available to other people until submission. Collect name, phone and service address for route review, with optional access notes. Offer a phone call or an approved chat channel. State how the business will use the details. Carry choices through Back, Edit, validation and retries.
4. Review service, address, date, arrival range, estimate fee, contact method and cancellation terms. Use “Request visit”. On submit, recheck permissions, service, town, address, calendar revision, lead time and capacity on the server. Use a stable submission key to return the same result after a timeout. If the slot has gone, retain the details and show fresh options.
5. Save a request and an exclusive pending hold in one transaction. Show “Request received”, the promised review deadline and a private status link. A request number helps the owner find a record and grants no access. Display the link on success and support sharing by the customer's chosen channel.
6. Show “Visit confirmed” only after owner approval. Include arrival range, visit purpose, terms and actions to change or cancel. Provide Add to calendar only for confirmed visits. For a pending request, allow withdrawal. Offer a call if the link expires or the customer needs help.

## Owner workflow

Use three destinations. Today lists the next stop, approvals due and follow-ups. Week edits availability and blocks. Jobs finds a record by name, town or phone. Put Add job within thumb reach. An existing contact can have several jobs.

- On a new request, show its deadline, neighboring visits, travel allowance, scope, area and direct contact. Allow confirm, suggest another time or decline with a reason. Confirmation converts the hold into a booked interval. Decline and withdrawal free it.
- At expiry, stop accepting approvals, release the interval and put the lead on the owner's callback list. Tell the customer how to choose again. Release expired holds during availability checks even if the scheduled cleanup ran late.
- For an alternate offer on a pending job, swap the hold atomically, give the customer an explicit reply deadline and ask them to accept or decline. On expiry or rejection, return the request to follow-up. Limit the job to one active alternative.
- Keep the existing appointment when either party requests a change. To move a confirmed visit, hold the replacement until the other party agrees. Atomically release the original on acceptance. If the replacement expires or is declined, retain the original and flag it for contact. Overlapping replacements may use the same crew's original interval only for that same visit, while protecting both intervals against other jobs.
- Before cancellation, show the exact visit and applicable terms, then ask for confirmation. Close pending alternatives, release the affected time and invalidate reminders. Only reopen capacity that still fits published hours, lead time and blocks. For late changes, offer direct contact and keep the appointment until a person resolves it.
- When running late, let the owner open an editable message with a revised ETA. Show affected stops. A new arrival window requires agreement. Never shift the remaining visits silently.
- Capture calls and messages in Add job with service, customer, town and next action. Check for possible matches without merging by phone. Require an address and a free interval to schedule a job. A manual entry may record an agreed time directly. It cannot bypass conflicts.
- After an estimate, record the quote version, amount, work included, exclusions, validity and next follow-up. Use an existing quote file or a reference in the pilot. Record acceptance of the current version with date and channel. A revised quote requires fresh acceptance.
- For installation, check scope approval, equipment, access and crew time. Record a separate installation visit under the same job. On completion record equipment model, serial number and warranty documents as applicable, plus any balance handled in the existing payment process. Provide the customer a copy of the handoff. Close or schedule the next action. A no-show returns to follow-up, not completed work.

## Delivery and access

Use the owner-approved phone or messaging channel. Start with a manual contact queue. A draft opens the user's messaging app. The owner must record the outcome. A draft is never proof of delivery. Show unsent confirmations, cancellations and follow-ups until resolved. When a visit changes, retire the old reminder and link any new task to the current revision. Use the booking record as the source of truth. A message failure must not roll back a visit.

Require signed-in owner access and server-side authorization. Use unguessable, revocable, expiring customer links restricted to one job and approved operations. Avoid personal details in URLs and logs. Require a deliberate confirmation for a change. Rate-limit public submissions and link recovery. Verify the contact before reissuing a link. Keep private notes, costs and other clients off customer views. Agree on retention, deletion, backups and recovery before using real contact data. Store an audit history of who changed the visit and when.

For each create, update, reschedule or cancellation, validate the prior version and enforce capacity at the datastore. Deduplicate retries by intent and reject reuse with different data. Write the action history and contact task with the booking in one transaction. Read the current result after uncertain network completion. If outbound delivery is automated later, deduplicate by visit, version, event and channel. Cancel stale tasks, verify webhook signatures and handle repeated or out-of-order callbacks.

## Pilot and decision points

Start with the service picker, draft week, preview and publish, request and withdrawal, owner approval, customer status, changes, contact queue and manual entry. Store the quote outcome and installation block on the job. Defer payments, automatic messages, multiple crews and route optimization until the pilot shows the owner needs them.

Before implementation confirm the actual service menu and which visits the owner offers online, service area, duration, buffers, time zone, crew count, review hours and response deadline. Before launch verify the company identity, working languages, visit charges and change terms, existing schedule, recovery contact and messaging channel. The development team can choose the stack, database and hosting after it confirms the target repository and costs.

Run a fictional week with three customers and the owner. Observe completion without coaching. Target a request in 90 seconds, a copied and updated week in two minutes and finding the next stop in five seconds. Ask each customer whether the appointment is confirmed. Treat any misunderstanding, lost visit or double booking as a reason to revise before the pilot. Test keyboard focus, screen readers, phone zoom, narrow and wide screens, empty schedules, outdated links, retries and concurrent submissions. These are targets, not recorded results.
