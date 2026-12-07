# AI use log

This log records AI assistance used in the VoltStack repository and the checks run on generated or edited work. Team members should add their own tool use and review notes before evaluation.

| Date | Work assisted by AI | Human/team input still required | Verification evidence |
|---|---|---|---|
| 2026-12-04 | Initial React/Vite frontend, Express/Mongoose API, reservation rules, unit tests, Gherkin scenarios, Agile drafts, and CI workflow scaffolding. | Team review, agreement on backlog/epics, and confirmation against the actual Jira board. | Local `npm test`, `npm run lint`, and `npm run build` were run; initial test-first history was not recorded. |
| 2026-12-05 | Diagnosed local signup connectivity, adjusted API origins and frontend proxy, added MongoDB-backed API tests, added coverage enforcement, and prepared Docker/Vercel deployment configuration. | Verify the actual hosted deployment, GitHub Actions run, Docker builds, team evidence, and Jira alignment. | `npm test` passed 16 Node tests and 6 Gherkin scenarios (20 steps); backend coverage was 95.39% statements/lines, 86.84% branches, and 100% functions on the configured backend scope. `npm run lint` and `npm run build` passed locally. Docker is unavailable in this environment. These are local checks, not GitHub Actions or deployment evidence. |
| 2026-12-05 | Added an online cart, delivery checkout, Paymob hosted-payment adapter and signed callback, order/receipt records, buyer order history, seller fulfillment controls, and GWT criteria aligned with the original 15-story backlog. | Add Paymob sandbox credentials privately, run a sandbox transaction through the deployed callback, and reconcile the revised criteria and four-slice MVP mapping with the team/Jira. | Mocked Paymob integration tests verify checkout amount, inventory locks/releases, signed callback, payment state, receipt data, and seller fulfillment. `npm test` passed 21 Node tests and 6 Gherkin scenarios; measured backend coverage is 94.83% statements/lines, 81.37% branches, and 97.82% functions. `npm run lint` and npm run build passed locally. No live Paymob credentials were used. |
| 2026-12-05 | Added a local-only demo payment path so the team can walk through checkout and the receipt without Paymob credentials or a charge. | Keep demo mode enabled only in local ignored `.env`; add Paymob sandbox credentials and verify the real callback before marking online payment complete. | Demo confirmation is gated off in production and tested separately from the real Paymob callback. |

AI-generated code is not evidence of team review, member contribution, user feedback, or sprint activity. The team must be able to explain the code and its tests individually.

## 2026-12-07 checkout update

Changed checkout so cash and card selections both place the order immediately and show the receipt. Card choice is recorded as not charged; no card details are collected and no payment provider is contacted. The team should run both checkout choices locally and align the course/Jira wording with the no-charge card behavior. Tests and build were not run for this change.

| 2026-12-05 | Updated listing condition/category and local cover-photo input; added editable profile page; implemented fixed governorate shipping, cash-on-delivery/card choice, place-order receipt, and same-origin checkout return. | Team should run local flows, confirm delivery/payment wording and COD collection process, and review the changed acceptance criteria in Jira. | 
pm run lint and 
pm run build passed locally after the changes. Checkout integration test expectations were updated for EGP 60 Cairo/Giza shipping; full tests were not rerun in this turn. |
