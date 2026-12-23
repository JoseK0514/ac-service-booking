# AC service booking

A homeowner can request an estimate and the installer can set weekly availability. The [interactive preview](outputs/Alero-AC.html) is the most recent design. It runs in one browser tab with fictional data. Alero AC is a working name.

## Try the preview

Download and open `outputs/Alero-AC.html` in a browser. For a local preview server, run this command from the repository root and open [the booking page](http://127.0.0.1:8080/Alero-AC.html).

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory outputs
```

1. Select **Replace an AC**, choose an arrival time, then select **Continue**.
2. Choose **Use example**, review the sample details and request a visit.
3. Switch to **Owner** in the same tab. Confirm the visit and check the reserved time under **Week**.
4. Switch to **Customer** to see the confirmation. Cancel the visit to release the time.
5. In **Owner**, copy last week, edit an opening and preview the week. Publish it, then check the customer view in the same tab.

Reload to start over. The demo simulates December 14–20, 2026 and supports one active request at a time. Both role views use the same in-memory state. It sends no messages and creates no real appointments.

## Evidence and remaining work

On December 12, 2026, local browser checks passed in Chromium at 1360 × 920 and WebKit at 390 × 844. The checks covered keyboard entry, required fields, request submission, owner approval, job details, protecting a booked time, cancellation, recovery after a time disappears, draft visibility, publication, callbacks and reset on reload. WebKit used Option-Tab for full keyboard navigation. Both runs used the built-in fictional example.

The example charges no visit fee and lists Caguas and Carolina. Confirm the service list, area, hours, fees, contact method and reply policy with the owner. A live service still needs server-side permissions, shared storage, conflict handling across users, expiring holds and reliable contact tracking. The illustrated installation workflow goes beyond the preview.

## Project references

- [Improvement plan](outputs/Improvement-plan.md) assesses the prototype and proposes the next steps under the JR Climate Solutions brand.
- [Research report](reports/AC%20installer%20booking%20practices.md) gives the sources behind that plan.
- [Product brief](PRODUCT.md) records the owner's likely workflow and open decisions.
- [Booking rules](outputs/Booking-rules.md) describe the proposed scheduling and recovery behavior.
- [Eight-page design plan](outputs/AC-booking-plan.pdf) shows the earlier customer and owner screens.
- [Design review](outputs/Design-review.md) explains the original visual decisions and future checks.
- [Agent guidance](AGENTS.md) covers the scope for future development.
