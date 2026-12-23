# Build or buy, messaging and scheduling safeguards for a one-crew AC installer in Puerto Rico

Research date: 23 December 2026. All prices are USD before tax, seen on that date unless a different date is shown.
Evidence labels: **[page]** = I read the official page text. **[summary]** = an automated summary of the cited page or a search excerpt, not checked against the raw page; recheck it before relying on it. Legal items are orientation, not legal advice, and need local confirmation.

## Buy versus build: which products fit request-then-approve booking?

### Takeaway
No product reviewed was shown to cover the whole workflow (weekly draft and publish by town, a pending hold with an expiry, alternate offers, and one job spanning estimate and installation). Jobber is the closest packaged option, and Cal.com's free plan is the cheapest way to test request-then-approve. A custom build costs about as much per month to host as an entry field-service plan, so build for workflow fit, not to save on subscriptions.

### Cited Findings

**Prices and fit, December 2026**

| Product | Price for one owner | Request then approve | Main misfit |
| --- | --- | --- | --- |
| Jobber | Core $49/mo monthly, or $29/mo on annual billing ($22 intro for 12 months); Connect $139 or $99; Grow $199 or $149 [summary] | Yes, on assessment booking forms | Two-way SMS only from Grow; no Spanish booking page confirmed |
| Housecall Pro | Basic $79/mo monthly or $59 annual, 1 user; Essentials $189 or $149, 5 users [page] | Not documented; bookings are auto-scheduled or go to a contact for dispatch | "Send request" appears only when no slot matches |
| Workiz | Quote only | Not checked | No public price |
| Square Appointments | Free $0, Plus $49, Premium $149 per month per location [page] | Yes, a setting | Square card processing reported unavailable in Puerto Rico |
| Cal.com | Individuals free; Teams $12/user yearly or $16 monthly [summary] | Yes, and pending requests hold the slot by default | Meeting scheduler, not a job record |
| Calendly | Free; Standard $10/seat on yearly billing [page]; about $12 monthly [summary] | No native approval found | Fails the core rule |
| Google Calendar appointment schedules | One booking page free with a personal account [page] | None documented | No approval or town logic documented |

Price sources: [Jobber](https://www.getjobber.com/pricing/), [Housecall Pro](https://www.housecallpro.com/pricing/), [Workiz](https://www.workiz.com/pricing-plans/), [Square](https://squareup.com/us/en/appointments/pricing), [Cal.com](https://cal.com/pricing), [Calendly](https://calendly.com/pricing), [Google](https://support.google.com/calendar/answer/16287038).

**Jobber**
- Online booking is on all plans. With approval on, clients see that the request was sent, not a confirmed time, and get a confirmation once the owner accepts [summary] — [Jobber help](https://help.getjobber.com/en/articles/online-booking/)
- It can restrict by zip code and limit bookings by driving time from other bookings that day. Availability is set per weekday for each team member [summary] — [Jobber help](https://help.getjobber.com/en/articles/online-booking/)
- Appointment times display in the client's device time zone, so a customer booking from the mainland may see a different clock time [summary] — [Jobber help](https://help.getjobber.com/en/articles/online-booking/)
- The article does not say whether a pending request holds the slot [summary] — [Jobber help](https://help.getjobber.com/en/articles/online-booking/)

**Housecall Pro**
- Its app is available in English and Spanish, and it advertises Spanish-speaking support. That describes the staff app, not the customer booking page [page] — [Housecall Pro pricing](https://www.housecallpro.com/pricing/)
- Scheduling is either automatic or sent to a point of contact for manual dispatch. When no slot matches, "Send request" creates a lead, not a booking [summary] — [Housecall Pro help](https://help.housecallpro.com/en/articles/7034474-new-online-booking-settings)

**Workiz**
- The pricing page shows "Request pricing" for Standard, Pro and Ultimate, with online booking in all three [summary] — [Workiz](https://www.workiz.com/pricing-plans/)

**Square**
- "Business must accept or decline all appointment requests" is a setting. Requests stay pending on the calendar until the owner acts, and clients can cancel while pending [page] — [Square help](https://squareup.com/help/us/en/article/8444-accept-or-decline-appointments)
- Square community staff say it cannot process card payments in US territories such as Puerto Rico because its bank partners have no corporate presence there. The newest post found was about 13 months old [summary; the bank explanation is page] — [Square Community](https://community.squareup.com/t5/Archived-Discussions-Read-Only/Can-I-use-Square-in-Puerto-Rico/m-p/343341)

**Cal.com**
- "Requires confirmation" can apply to every booking or only to short-notice ones. "Unconfirmed bookings still block calendar slots" is a setting that can be turned off [page] — [Cal.com help](https://cal.com/help/event-types/how-to-requires)
- The commercial code went closed source in April 2026 [summary] — [Cal.com blog](https://cal.com/blog/cal-diy-open-source-to-closed-source)
- The MIT-licensed community edition, Cal.diy, says it is "strictly recommended for personal, non-production use", so self-hosting it is a poor production base [page] — [Cal.diy README](https://github.com/calcom/cal.diy)

**Calendly**
- Users were still asking for booking approval in July 2026, and no official approval feature was found [summary] — [Calendly Community](https://community.calendly.com/how-do-i-40/approve-bookings-5906)
- Invitee language can be set to Spanish per event type, but custom text must be translated by hand, and one event cannot offer two languages [summary] — [Calendly help](https://calendly.com/help/how-to-change-your-event-type-language), [Calendly Community](https://community.calendly.com/how-do-i-40/multiple-language-support-for-a-single-event-type-1950)

**Google Calendar appointment schedules**
- Schedules cannot be created in the Android or iPhone app, which is awkward for an owner working from a phone [summary] — [Google help](https://support.google.com/calendar/answer/10729749)
- Booking pages are always public, and anyone with the link sees the account name and profile photo [page] — [Google help](https://support.google.com/calendar/answer/10733297)

### Inferences
- **Buy Jobber** if the owner mainly wants quotes, invoices and client records, and accepts standing weekday hours in place of weekly publication. Trial it first for a Spanish customer view, pending-slot behavior and town rules.
- **Test with Cal.com** if the open question is whether customers and the owner accept request-then-approve. Town handling would need workarounds, such as separate event types or a booking question.
- **Build** if weekly publication by town, expiring holds, alternate offers and Spanish-first pages are essential after a pilot. Start with a narrow release: request, hold, approve, manual entry.
- If the owner needs card payments, treat Square as out until Square confirms Puerto Rico support in writing.

### Gaps
- No vendor page confirmed Spanish customer booking pages for Jobber or Housecall Pro.
- Workiz pricing needs a sales quote. Third-party figures conflicted, so none is given here.
- No accounts were created, so hold, expiry and town behavior were not tested in any product.
- Cost of the Google plans that unlock more than one booking page was not checked.

## Messaging: which channels fit Puerto Rico numbers?

### Takeaway
Start with WhatsApp click-to-chat from the owner's free WhatsApp Business app, plus email alerts to the owner. Add the WhatsApp API only if manual sending becomes a burden. Meta prices Puerto Rico (787, 939) separately from the US, but does not say whether its US marketing block covers Puerto Rico.

### Cited Findings

**Click-to-chat (wa.me)**
- Format is `https://wa.me/<number>?text=<url-encoded text>`, using the full international number without zeroes, brackets or dashes [summary] — [WhatsApp Help Center](https://faq.whatsapp.com/5913398998672934/?locale=en_US)
- The text is only pre-filled. The person still has to press send [summary, third party] — [Bird](https://bird.com/explained/whatsapp/what-is-a-whatsapp-click-to-chat-link)

**WhatsApp Business app and Cloud API on one number**
- After onboarding a number to both, messages sent from the app stay free, while Cloud API messages are charged. Existing broadcast lists become read-only [page] — [Meta coexistence docs](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users)

**Cloud API pricing, effective 1 October 2026**
- Meta charges per delivered message. On 1 October 2026 it resumed charging for service messages and for utility messages sent inside the customer service window. Older guides that call these free are out of date [page] — [Meta pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)
- Each business phone number gets 1,000 free service messages a month, with no rollover. Without a payment method, service messages stop after that [page] — [Meta pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)
- Meta maps "Puerto Rico (PR) - 1 (787, 939)" to Rest of Latin America, not North America [page] — [Meta pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)

| Per message, USD list rate | Marketing | Utility | Service after free tier |
| --- | --- | --- | --- |
| Rest of Latin America (includes 787/939) | $0.074 | $0.0113 | $0.0113 |
| North America (US and Canada) | $0.025 | $0.0034 | $0.0034 |

Source: USD rate card linked from [Meta pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) [page]. The card for 1 January 2027 keeps all of these rates unchanged.

**Template and consent rules**
- A user message or call opens a 24-hour window for free-form replies. Outside it, only templates can be sent [page] — [Meta send messages](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages)
- Businesses must obtain opt-in before messaging. The opt-in must name the business and may be general, not WhatsApp-specific [page] — [Meta opt-in](https://developers.facebook.com/documentation/business-messaging/whatsapp/getting-opt-in)
- Utility templates must be non-promotional and tied to the user's own transaction or request. Mixing in a promotion makes the template marketing [summary] — [Meta template categories](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization)
- New business portfolios start at 250 unique users per rolling 24 hours outside service windows, far above this business's need [page] — [Meta messaging limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits)

**The US marketing block**
- Meta's page, updated 17 June 2026, says WhatsApp "does not currently deliver marketing template messages to WhatsApp users with United States phone numbers (numbers composed of a +1 dialing code and a US area code)" [page] — [Meta per-user limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits/)
- It began 1 April 2025 with no announced end date [summary] — [Twilio changelog](https://twilio.com/en-us/changelog/whatsapp-marketing-messages-to-u-s--numbers-no-longer-supported)
- The block concerns marketing templates, not utility templates [summary, third party] — [Zoho](https://help.zoho.com/portal/en/kb/marketing-automation-2-0/faqs/marketing-campaigns/whatsapp/articles/what-is-the-pause-on-whatsapp-marketing-messages-for-us-numbers)

**SMS to Puerto Rico (Twilio)**
- Some US operators serve Puerto Rico, and for them US rules apply, "including 10DLC Registration". Long codes need registration, toll-free needs verification, and alphanumeric sender IDs are not supported [summary] — [Twilio Puerto Rico guidelines](https://www.twilio.com/en-us/guidelines/pr/sms)
- Outbound SMS to Puerto Rico is $0.054 per segment and inbound $0.0083, plus possible carrier fees, "current as of November 2026" [page] — [Twilio PR pricing](https://www.twilio.com/en-us/sms/pricing/pr). US outbound is $0.0083 [page] — [Twilio US pricing](https://www.twilio.com/en-us/sms/pricing/us)
- A leased long code costs $1.15/month [page] — [Twilio US pricing](https://www.twilio.com/en-us/sms/pricing/us)
- Sole proprietor 10DLC costs $4 for the brand, $15 per campaign for vetting, and $2 per campaign per month [page] — [Twilio 10DLC](https://www.twilio.com/en-us/phone-numbers/a2p-10dlc). Twilio's help center gives $4.50 for the brand [summary] — [Twilio fees](https://help.twilio.com/articles/1260803965530-What-pricing-and-fees-are-associated-with-the-A2P-10DLC-service-)
- The sole proprietor route is only for senders in the US or Canada without a tax ID. A business with an EIN must register as Low-Volume Standard or Standard. Registration needs a US or Canadian address and mobile number [page] — [Twilio sole proprietor guide](https://www.twilio.com/docs/messaging/compliance/a2p-10dlc/direct-sole-proprietor-registration-overview)
- Campaign review takes up to 5 business days for standard use cases, and Twilio says to contact support after 10 days [page] — [Twilio sole proprietor guide](https://www.twilio.com/docs/messaging/compliance/a2p-10dlc/direct-sole-proprietor-registration-overview)
- Toll-free verification takes about 3 to 5 business days [summary] — [Twilio toll-free](https://help.twilio.com/articles/5377174717595-Toll-Free-Message-Verification-for-US-Canada). Since 17 February 2026 a business registration number is required, except for sole proprietors [page] — [Twilio changelog](https://www.twilio.com/en-us/changelog/business-registration-numbers-required-for-toll-free-messaging-p)

**TCPA basics (needs legal confirmation)**
- Telemarketing sent with an autodialer to a mobile number requires prior express written consent [page] — [47 CFR 64.1200](https://www.ecfr.gov/current/title-47/chapter-I/subchapter-B/part-64/subpart-L/section-64.1200)
- Telephone solicitations to residential subscribers are barred before 8 a.m. and after 9 p.m. in the recipient's local time [page] — [47 CFR 64.1200](https://www.ecfr.gov/current/title-47/chapter-I/subchapter-B/part-64/subpart-L/section-64.1200)
- New revocation rules took effect 25 November 2026. A sender may designate an exclusive opt-out method if it is clearly disclosed. Opt-outs must be honored within 10 business days at most [page for the rule, summary for the date] — [47 CFR 64.1200](https://www.ecfr.gov/current/title-47/chapter-I/subchapter-B/part-64/subpart-L/section-64.1200), [Federal Register](https://www.federalregister.gov/documents/2026/10/26/2026-21821/enhancing-the-ability-of-consumers-to-control-the-robocalls)
- The one-to-one consent rule was vacated in January 2025 and later removed [summary] — [Goodwin](https://www.goodwinlaw.com/en/insights/blogs/2025/09/the-fcc-issues-final-rule-formally-eliminating-the-one-to-one-consent-requirement)

**Owner alerts**
- iPhone web push works only for a site added to the Home Screen, and permission must follow a user tap (iOS 16.4 and later) [page] — [WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
- Resend's free plan covers 3,000 emails a month and 100 a day; the next tier is $20/month for 50,000 [page] — [Resend](https://resend.com/pricing)

### Inferences
- Meta's own country table separates Puerto Rico from the US, which suggests 787/939 may fall outside the block. The block's wording ("a US area code") could still include them. Treat marketing templates to Puerto Rico as unproven. This workflow does not need them.
- A customer with a mainland US number falls under the US rate and the US marketing block, even if they live in Puerto Rico.
- At 160 utility messages a month (40 jobs, 4 messages each), WhatsApp would cost about $1.81 and single-segment SMS about $8.64 before carrier fees and number rental. Setup and upkeep matter more than message price.
- Opening a wa.me link is not proof of sending or delivery. Have the owner mark each message as sent.
- Use email as the dependable owner alert and web push as an extra. Keep an in-app queue as the record.
- Collect consent for job messages separately from any marketing consent, and store the wording, time and channel.

### Gaps
- Ask Meta or a provider in writing whether 787/939 recipients get marketing templates.
- Twilio does not state that a Puerto Rico address qualifies as a US address for sole proprietor registration. Ask Twilio support.
- No official Meta list confirmed coexistence for Puerto Rico numbers.
- Whether manually sent or app-sent texts count as autodialed is a legal question that was not resolved.
- Accented Spanish text may use more SMS segments. Check real templates in a segment calculator.

## Preventing double booking: what should the database enforce?

### Takeaway
Let Postgres reject overlaps with an exclusion constraint on crew and time range, and put the hold, expiry cleanup and idempotency record in one transaction. A local Postgres 16 test of this pattern let exactly one of 20 parallel requests win the slot.

### Cited Findings
- Exclusion constraints guarantee that no two rows match on all the listed operators. The docs show `EXCLUDE USING gist (c WITH &&)` [page] — [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)
- The `btree_gist` extension lets an equality column, such as crew ID, sit in the same constraint [page] — [btree_gist](https://www.postgresql.org/docs/current/btree-gist.html)
- `EXCLUDE` accepts a `WHERE` predicate, so released visits can be left out [page] — [CREATE TABLE](https://www.postgresql.org/docs/current/sql-createtable.html)
- Ranges support an inclusive start and exclusive end, `[)`, so back-to-back visits do not collide [page] — [Range types](https://www.postgresql.org/docs/current/rangetypes.html)
- Exclusion constraints cannot be arbiters for `ON CONFLICT DO UPDATE`. Catch the error instead [page] — [INSERT](https://www.postgresql.org/docs/current/sql-insert.html)
- Serializable transactions can fail with "could not serialize access", so code using them must handle that error [page] — [Transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html)
- Stripe's idempotency model is a good template: random keys without personal data, the stored first result returned on retry, and an error if the same key arrives with different parameters [page] — [Stripe](https://docs.stripe.com/api/idempotent_requests)
- Vercel cron does not retry failed runs, can occasionally run twice, and can overlap. Vercel says to design for both missed and duplicate runs [page] — [Vercel cron](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs)

### Inferences

**Tested pattern** (researcher's own test, PostgreSQL 16.16, fictional data, throwaway database since deleted):

```sql
CREATE EXTENSION btree_gist;
CREATE TABLE visit_interval (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  crew_id int NOT NULL, job_id int NOT NULL,
  state text NOT NULL CHECK (state IN ('held','confirmed','released')),
  occupied tstzrange NOT NULL CHECK (
    NOT isempty(occupied) AND lower_inc(occupied) AND NOT upper_inc(occupied)),
  hold_expires_at timestamptz,
  version int NOT NULL DEFAULT 1,
  CHECK ((state = 'held') = (hold_expires_at IS NOT NULL)),
  CONSTRAINT crew_no_overlap EXCLUDE USING gist
    (crew_id WITH =, occupied WITH &&) WHERE (state IN ('held','confirmed'))
);
```

| Check | Result |
| --- | --- |
| Visit ending at 11:00, next starting at 11:00 | Accepted |
| Overlapping visit | Rejected with SQLSTATE `23P01` |
| 20 parallel inserts for one slot | 1 succeeded, 19 rejected |
| `now()` in the constraint predicate | Rejected: functions must be `IMMUTABLE` |
| New hold over an expired but unreleased hold | Rejected until the old hold is released |
| Release the expired hold, then insert, in one transaction | Accepted |
| Approval with a stale version | 0 rows updated |
| Approval with the current version | 1 row updated |

Not tested: idempotent retries, moving a visit, and alternate offers.

**Rules that follow**
- Expiry cannot live in the constraint. Each booking transaction must first release expired holds that overlap the requested range, then insert. Scheduled cleanup is only a backup.
- Approve with `UPDATE ... WHERE id = ? AND version = ? AND state = 'held' AND hold_expires_at > now()`. Zero rows means "reload and review", never "confirmed".
- Make the idempotency key unique, store a hash of the request body beside it, and commit it with the hold. Same key and body returns the first result; same key with a different body is an error.
- Store the full occupied time (arrival window, work and travel), not just the arrival window shown to the customer.
- Map `23P01` to "that time was just taken", keep the customer's details, and offer fresh times.
- Send messages after commit from an outbox table, so a messaging failure cannot undo a visit.
- The constraint stops overlaps only. Published hours, town, notice period and the current schedule version still need checks inside the same transaction.

### Gaps
- Moving a confirmed visit to a time that overlaps its own original slot conflicts with this simple constraint. It needs a design decision, such as updating the row in place on acceptance, and its own test.

## Time zones: how should visit times be stored?

### Takeaway
Store instants as `timestamptz` and the zone name `America/Puerto_Rico`, and always display Puerto Rico time with a label. The island has no daylight saving, but the mainland clock difference changes twice a year.

### Cited Findings
- The IANA database shows Puerto Rico at UTC-4 with no daylight-saving rule since 1946 [page] — [IANA tzdb](https://data.iana.org/time-zones/tzdb/northamerica)
- Postgres stores `timestamptz` internally in UTC and converts to the session time zone for display [page] — [PostgreSQL date/time](https://www.postgresql.org/docs/current/datatype-datetime.html)
- A full zone name carries its rules, while an abbreviation is only a fixed offset [page] — [PostgreSQL date/time](https://www.postgresql.org/docs/current/datatype-datetime.html)

### Inferences
- In the local test, 09:00 in Puerto Rico converted to 13:00 UTC in both January and July.
- Store weekly opening patterns as local date and time plus the zone. Convert to instants on publication.
- Never format times from the server's or visitor's default zone. Pass `America/Puerto_Rico` explicitly, including in emails and calendar files.
- Avoid the abbreviation "EST" and hard-coded offsets.

### Gaps
- None material.

## Private customer links, bot protection and owner login

### Takeaway
Use a long random link token stored only as a hash, scoped to one job, expiring and revocable. Give the single owner a passkey with a second enrolled device, and keep email as controlled recovery rather than the main login.

### Cited Findings

**Links**
- OWASP says URL tokens should come from a cryptographically secure generator, be long enough to resist brute force, be stored securely, be single use, and expire [page] — [OWASP Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- It recommends a `no-referrer` policy on the token page and rate limiting against token guessing [page] — [OWASP Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- Session identifiers need at least 64 bits of entropy [page] — [OWASP Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- Broken object-level authorization is the first risk in OWASP's API list. Check access to each record on every request — [OWASP API1:2023](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/)

**Rate limits and bots**
- OWASP advises rate limits tuned to the business need, plus spending limits or billing alerts on third-party services [page] — [OWASP API4:2023](https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/)
- Cloudflare Turnstile's free plan allows 20 widgets and unlimited challenges [page] — [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/)
- Turnstile requires server-side validation. Tokens last 300 seconds and are meant for single use, though reuse detection is not instant [page] — [Turnstile validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- Vercel BotID Basic is free on all plans; Deep Analysis is $1 per 1,000 checks on Pro [page] — [Vercel BotID](https://vercel.com/docs/botid)
- Vercel's firewall allows 1 rate-limit rule per project on Hobby and 40 on Pro [page] — [Vercel rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)

**Owner login**
- NIST SP 800-63B-4 says email shall not be used for out-of-band authentication, though codes to validate an address or recover an account are treated separately [page] — [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)
- NIST treats cryptographic authentication as phishing-resistant when it meets its requirements. OTPs and passwords are not [page] — [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)

### Inferences
- **Token:** 32 random bytes, base64url encoded. Store a SHA-256 hash, the job ID, allowed actions, expiry and revocation time. A fast hash is adequate because the token is random, unlike a password.
- **Expiry:** OWASP's single-use advice is for resets. A status link must be reopened, so make it reusable but short-lived after the visit, and rotate it when reissued.
- **Previews:** Chat apps may fetch a link to build a preview. A GET must never confirm, cancel or consume anything. Require a button press and a POST.
- **Leakage:** Keep analytics and third-party scripts off the status page, set `Referrer-Policy: no-referrer` and `Cache-Control: no-store`, and redact token paths from logs.
- **Forwarding:** Anyone holding the link can open it. Show only what the job needs and omit access notes and full address.
- **Limits:** Rate-limit by IP, phone and time window. Mobile customers can share an IP, so do not block on IP alone. Offer a phone or WhatsApp route when a bot check fails.
- **Spam holds:** Allow one or two open requests per phone number, so a bot cannot fill the week.
- **Recovery:** Enroll two devices for the owner, and keep offline recovery codes. Losing the only phone should not lock the business out.

### Gaps
- Exact expiry periods and rate thresholds are business choices. No official number was found.

## Hosting, running costs and backups

### Takeaway
Plan on roughly $23 to $40 a month for Vercel Pro and Neon Launch, before domain and SMS. Vercel's free plan is not allowed for a commercial site, and Neon says to avoid its free plan for production.

### Cited Findings
- Vercel's terms: "You shall only use the Services under a Hobby plan for your personal or non-commercial use" [page] — [Vercel terms](https://vercel.com/legal/terms)
- Vercel Pro has a $20/month platform fee and includes $20 of monthly usage credit [page] — [Vercel Pro](https://vercel.com/docs/plans/pro-plan)
- Hobby cron runs at most once a day; Pro can run every minute [page] — [Vercel cron limits](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing)
- Neon Launch has no monthly minimum: $0.106 per CU-hour and $0.35 per GB-month [page] — [Neon plans](https://neon.com/docs/introduction/plans)
- Neon's free plan "should be avoided for production workloads where uninterrupted availability matters" [page] — [Neon production checklist](https://neon.com/docs/get-started/production-checklist)
- Neon spending limits suspend services by default. Neon advises notifications only for production [page] — [Neon production checklist](https://neon.com/docs/get-started/production-checklist)
- Point-in-time restore reaches 6 hours on Free, up to 7 days on Launch and 30 on Scale. Paid projects default to only 1 day [page] — [Neon plans](https://neon.com/docs/introduction/plans)
- Scheduled snapshots need a paid plan and cost $0.09 per GB-month. Neon suggests `pg_dump` for disaster recovery [page] — [Neon plans](https://neon.com/docs/introduction/plans), [Neon backups](https://neon.com/docs/postgres/backup-restore/backups)
- Alternative host: Cloudflare Workers Paid has a $5/month minimum [page] — [Cloudflare Workers](https://developers.cloudflare.com/workers/platform/pricing/)

### Inferences

| Item | Estimated monthly cost |
| --- | --- |
| Vercel Pro, one seat, usage within credit | $20 |
| Neon Launch, 0.25 CU, 100 active hours, 0.5 GB | about $2.83 |
| Neon Launch, 0.25 CU, always on, 0.5 GB | about $19.52 |
| Resend, Turnstile and BotID Basic | $0 within free limits |
| **Total before domain, SMS and restore storage** | **about $23 to $40** |

- A cron job every minute would keep the Neon database awake and push it toward the always-on figure. Release expired holds during booking, and run cleanup less often.
- Set the restore window to 7 days, add a daily snapshot, and send an encrypted weekly export to a separate account. Rehearse a restore before launch.
- Developer time, support and on-call are the real build cost. Agree who fixes the site when it breaks.

### Gaps
- Neon's written terms on commercial use of the free plan were not found, though its production advice settles the practical question.
- Restore-history storage and domain costs were not estimated.

## Calendar sync for the owner

### Takeaway
Keep the booking database as the only source of truth. A one-way calendar copy is useful for viewing. Two-way sync should wait until the owner proves it is needed.

### Cited Findings
- Google Calendar can subscribe to a calendar by URL [page] — [Google help](https://support.google.com/calendar/answer/37100)
- Third parties report refresh delays of roughly 8 to 24 hours or more, with no user control. No current official figure was found [summary, third party] — [CheqRoom](https://knowledge.cheqroom.com/helpcenter/how-often-does-google-update-its-calendar-feeds), [Hospitable](https://help.hospitable.com/en/articles/6141374-how-often-does-the-ical-feed-update)
- Calendar API sync tokens can be invalidated. A `410` response requires wiping the local copy and doing a full sync [page] — [Calendar sync guide](https://developers.google.com/workspace/calendar/api/guides/sync)
- Push notification channels need an HTTPS endpoint and can carry an expiration [page] — [Calendar push guide](https://developers.google.com/workspace/calendar/api/guides/push)
- OAuth apps left in "Testing" get authorizations that expire after 7 days. Refresh tokens can also stop working after 6 months unused or if access is revoked [page] — [OAuth audience](https://support.google.com/cloud/answer/15549945), [Google OAuth](https://developers.google.com/identity/protocols/oauth2)
- From 1 April 2027 heavy Calendar API use can be billed. The Standard Tier never incurs charges, and the Scaled Tier has 1,000,000 free Calendar API requests a day [page] — [Calendar quotas](https://developers.google.com/workspace/calendar/api/guides/quotas)
- iCalendar events use a persistent `UID` and a `SEQUENCE` revision number [page] — [RFC 5545](https://www.rfc-editor.org/rfc/rfc5545)

### Inferences
- An ICS feed is too slow to prevent conflicts or to tell the owner about today's changes. Label it as a delayed copy.
- If near-real-time viewing matters, write events one way through the API into a dedicated calendar, and show when sync last succeeded.
- Do not treat edits in Google Calendar as booking changes. Personal events that should block time must be entered in the app, or read as busy time in a later phase.
- A feed URL is a secret. Make it long and revocable, and limit entries to town and service rather than names and addresses.

### Gaps
- The owner's current calendar is unknown. Confirm it before choosing any sync.

## Data protection in Puerto Rico (needs local legal confirmation)

### Takeaway
The site needs a clear privacy policy that matches what the business really does. A breach of covered data must be reported to the consumer affairs department (DACO) within 10 days, but the names, phones and addresses collected here appear to fall outside that law's core definition.

### Cited Findings

**Act 39-2012, privacy policy**
- It covers anyone living or doing business in Puerto Rico who runs a commercial website that collects personal information from residents [page] — [Ley 39-2012](https://www.lexjuris.com/lexlex/Leyes2012/lexl2012039.htm)
- Personal information expressly includes name, physical or postal address, email and phone number [page] — [Ley 39-2012](https://www.lexjuris.com/lexlex/Leyes2012/lexl2012039.htm)
- The policy must be clear, concise, conspicuous and unambiguous. It must state what is collected, who receives it, any review or correction process, and how changes and their effective dates are announced [page] — [Ley 39-2012](https://www.lexjuris.com/lexlex/Leyes2012/lexl2012039.htm)
- Publishing a policy that does not match actual practice carries a fine of up to $50,000 [page] — [Ley 39-2012](https://www.lexjuris.com/lexlex/Leyes2012/lexl2012039.htm)
- DACO Regulation 8568 (2015) implements the act, offers three model policies, and sets fines of up to $10,000 for other violations [page, secondary source] — [IAPP](https://iapp.org/news/a/leyes-de-privacidad-y-proteccion-de-datos-en-puerto-rico-2)

**Act 111-2005, breach notification**
- The business must notify affected residents as quickly as possible and DACO within a non-extendable 10 days of detection. DACO then announces it publicly within 24 hours [page] — [Ley 111-2005](https://www.lexjuris.com/lexlex/Leyes2005/lexl2005111.htm)
- A covered file combines a name with items such as a Social Security number, license or ID number, financial account, login credentials, or medical, tax or work-evaluation data, readable without a cryptographic key [page] — [Ley 111-2005](https://www.lexjuris.com/lexlex/Leyes2005/lexl2005111.htm)
- Postal and residential addresses are expressly excluded [page] — [Ley 111-2005](https://www.lexjuris.com/lexlex/Leyes2005/lexl2005111.htm)
- This text is the 2005 version. A secondary source reports a 2008 amendment and fines of $500 to $5,000 per violation [summary] — [Eduverse](https://edlaw.eduverse.com/docs/jurisdiction/nat/us/state/pr/ley-111-2005)

### Inferences
- Collecting only name, phone, town, address and job notes keeps most customer records outside the Act 111 definition. Do not collect ID, tax or card details.
- Avoid customer passwords. Private links and an owner passkey reduce the credential data that would count as covered.
- Write the policy from the real list of processors: host, database, email provider, WhatsApp or SMS provider, bot check. Update it when a vendor changes.
- Publish the policy in Spanish, with English if the site offers it, and link it beside the request form.
- Set retention limits, record who can export data, and keep a one-page breach plan with the DACO deadline.

### Gaps
- The official consolidated text of both laws could not be downloaded. A lawyer should check later amendments and the current status of Regulation 8568.
- One search found no comprehensive private-sector privacy law enacted in 2026. That is not proof that none exists. House Bill 1548 appeared as a [proposal](https://cdn.shopify.com/s/files/1/0463/5639/8235/files/Descarga-el-PC1548.pdf), and its status was not confirmed.
- Contractor licensing, consumer contract and language rules were outside this assignment.
