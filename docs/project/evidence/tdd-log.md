# TDD evidence log

> Record actual test-first work and actual executions here. Tests were implemented with the feature work in this setup, so no red-green-refactor sequence is claimed for the initial implementation. Future changes can add evidence when the test-first sequence is followed.

| Date | Story/rule | Red evidence | Green evidence | Refactor/evidence link | Result |
|---|---|---|---|---|---|
| 2026-12-04 | Reservation creation, duplicate prevention, expiry, sold/removed restrictions, ownership and seller authorization | Not recorded for initial implementation | `npm test`: 7 Node tests passed; 6 Cucumber scenarios / 20 steps passed | Initial implementation; no test-first sequence claimed | Local rule and BDD suites pass; MongoDB/API integration not covered |
| 2026-12-05 | API, authentication, listing, reservation, wishlist, and moderator integration | Not recorded as a red-green-refactor sequence | `npm test`: 16 Node tests against local MongoDB, then 6 Gherkin scenarios / 20 steps passed | API integration suite; no test-first sequence claimed | 95.39% statements/lines, 86.84% branches, 100% functions on measured backend app/controllers/middleware/models/routes/services; all configured thresholds passed |
| 2026-12-05 | US-10 to US-12 and US-14 online checkout, payment confirmation, and sales fulfillment | Not recorded as a red-green-refactor sequence | `npm test`: 21 Node tests including mocked Paymob API/callback and local demo flows, then 6 Gherkin scenarios / 20 steps passed | Checkout integration tests cover server-priced orders, inventory locking, failed/expired payment release, signed callback, receipt data, and seller status progression | 94.83% statements/lines, 81.37% branches, 97.82% functions on measured backend app/controllers/middleware/models/routes/services; all configured thresholds passed |

The Paymob integration described above was removed on 2026-12-07 at the team's request. Both cash and card selections now place an order and show the receipt immediately. Card is recorded as not charged; no card details or money are involved. The previous test and coverage results describe earlier behavior and do not verify this change.
