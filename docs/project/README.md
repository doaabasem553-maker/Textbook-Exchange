# VoltStack Agile project workspace

This folder provides the working Agile artifacts requested for the project. Sprint structures and blank templates are proposed planning material. Leave outcomes blank until the team completes the activity and records evidence.

## Product vision

For university students who need affordable course materials, VoltStack is an online textbook marketplace that helps students discover, buy, and sell used books. Buyers can choose cash on delivery or select card at checkout. Either choice places the order and shows a receipt immediately; card is recorded as not charged. Sellers manage placed orders and delivery status.

## Product goal and MVP boundary

The marketplace MVP supports student accounts, searchable listings, book details, seller listings, cart, delivery details, cash-on-delivery orders, card-choice orders with no charge, receipts, and seller sales-order management. No card details are collected and no payment provider is contacted. Profile editing, price-range filters, chat, ratings, and multi-campus discovery remain backlog work. The existing reservation flow remains available as an additional feature.

## Definition of Ready

A story is Ready when it has a clear user and outcome, testable acceptance criteria, an estimate, known dependencies, and enough design or domain detail to start. The team has discussed unresolved questions and has capacity for the story in the sprint.

## Definition of Done

A story is Done when its acceptance criteria pass; code is reviewed; relevant tests pass; lint and production build pass; the feature is usable at mobile and desktop sizes; security and access rules are enforced server-side; documentation is updated; and evidence is linked. A passing local run does not imply GitHub CI has run.

## Backlog source and MVP grouping

The committed source backlog is [docs/week4/stories.md](../week4/stories.md): 15 stories in five Jira epic headings. Its estimation and forecast mark the MVP stories. The four rows below group the work into four end-to-end MVP slices for the evaluation; they do not rename or erase the Jira history.

| MVP slice | Stories in the committed plan | Goal |
|---|---|---|
| Account management | US-01 to US-02 (US-03 is later) | A student can register and log in. |
| Browse and search | US-04, US-05, US-07 (US-06 is later) | A buyer can find and inspect a textbook. |
| Book listings | US-08 (US-09 is later in the original forecast) | A seller can publish a book listing. |
| Checkout and fulfillment | US-10, US-11, US-12, US-14 (US-13 and US-15 are later in the original forecast) | A buyer selects cash or card, places an order, and receives a receipt; the seller sees the placed order. Card selection does not process a payment. |

The original Jira epic headings divide checkout/payment and orders/delivery into two epics. The evaluation asks for four MVP epics, so the team should show this four-slice mapping on the board and confirm it with the instructor. Point estimates and the MVP line remain as recorded in [docs/week4/estimation.md](../week4/estimation.md).

Given-When-Then acceptance criteria aligned to all 15 story descriptions are in [acceptance-criteria.md](acceptance-criteria.md). Paste or link the agreed criteria on each Jira story; these local criteria do not prove Jira has been updated.
## Five sprint plans

These are proposed scope plans aligned to the university's required Sprint 0–4 structure. Dates, capacity, sprint goals, and actual commitments should be filled in by the team.

| Sprint | Required structure | Proposed sprint goal | Planned focus | Candidate stories |
|---|---|---|---|---|
| Sprint 0 | Setup | Agree the online marketplace boundary and prepare the repository, environments, backlog, and quality workflow. | Repository, architecture, workflow, simulated checkout setup, baseline quality checks. | US-01, engineering setup |
| Sprint 1 | Walking Skeleton | Let a student register, browse listings, and inspect a textbook. | One thin end-to-end path from account to book detail. | US-01, US-02, US-04, US-07 |
| Sprint 2 | Deliver | Let a seller list a book and a buyer assemble an order with delivery details. | Listing creation, cart, and checkout form. | US-08, US-10, US-11 |
| Sprint 3 | MVP and Feedback | Complete card-choice order placement and seller order handling, then test the MVP with students. | Receipt clearly states that card was not charged, sales orders, and user feedback. | US-12, US-14 |
| Sprint 4 | Improve | Deliver prioritized feedback and prepare a verified release. | Close accepted gaps, improve usability, and verify deployment/release evidence. | Feedback stories; later US-03, US-06, US-09, US-13, US-15 as agreed |

These are proposed goals, not evidence of historical sprint commitments or outcomes. Update them to match the actual sprint records and Jira.

### Sprint plan template

- Sprint number/name:
- Dates and team capacity:
- Sprint goal:
- Selected stories and point total:
- Dependencies/risks:
- Planned engineering and testing tasks:
- Sprint review date and evidence link (leave blank until held):
- Retrospective date and evidence link (leave blank until held):

## Working templates

- [`templates/standup.md`](templates/standup.md)
- [`templates/pair-programming.md`](templates/pair-programming.md)
- [`templates/sprint-review.md`](templates/sprint-review.md)
- [`templates/retrospective.md`](templates/retrospective.md)
- [`templates/user-feedback.md`](templates/user-feedback.md)
- [`templates/release-notes.md`](templates/release-notes.md)
- [`templates/agile-metrics.md`](templates/agile-metrics.md)

Stand-up note files can be kept under `docs/project/standups/`. Templates are not evidence that a session occurred.

## TDD evidence

The current pure rule tests live in `tests/reservationRules.test.js`; test names encode expected reservation behavior. Run `npm test` and record the observed date, command, result, and relevant commit when it exists in [`evidence/tdd-log.md`](evidence/tdd-log.md). These rule tests do not prove MongoDB/API integration behavior.

## BDD scenarios

Executable Gherkin scenarios are in [`features/reservations.feature`](../../features/reservations.feature). Cucumber runs these with `npm run test:bdd --prefix backend`; root `npm test` runs both the Node rule tests and Cucumber scenarios.

## Agile metrics

Track actual sprint data only: planned and completed points, carryover, cycle time, escaped defects, and feedback themes. Do not estimate missing history. Use the blank metrics template and state each metric's source and reporting window.

## Release notes

Use the release template for a release that actually exists. Do not label unshipped code as released. Distinguish local verification from GitHub Actions results.

## Agile evidence checklist

- [ ] Product vision and MVP scope reviewed by the team.
- [ ] Stories refined with the team; estimates and acceptance criteria agreed.
- [ ] Each sprint plan contains real dates, goal, capacity, and selected stories.
- [ ] Stand-ups, pair sessions, reviews, and retrospectives recorded only when held.
- [ ] TDD log links actual test-first changes and observed runs.
- [x] Gherkin scenarios mapped to an automated Cucumber run; retain actual run results with each change.
- [ ] User feedback is recorded with date, consent/anonymous status, method, and evidence.
- [ ] Metrics include source, time period, and actual values.
- [ ] Release notes match a real release and include known limitations.
- [ ] GitHub Actions evidence links an actual workflow run.
- [ ] Coverage report is attached to a successful GitHub Actions run and meets the course threshold.
- [ ] Docker image build and deployment evidence is recorded.
- [ ] Release tag and public deployment URL are recorded after the team approves the release.

## Evaluation artifacts still requiring team evidence

- Record the actual Sprint 4 retrospective and action owners in [`evidence/sprint4-retro.md`](evidence/sprint4-retro.md).
- Record at least three real student feedback sessions and link two findings to completed Sprint 4 stories in [`evidence/user-feedback-log.md`](evidence/user-feedback-log.md).
- Record the public URL and live smoke-test results in [`evidence/deployment-record.md`](evidence/deployment-record.md).
- Fill the team contribution checklist and rehearse the 10-minute demo using [`evidence/team-contributions.md`](evidence/team-contributions.md) and [`evidence/demo-run-sheet.md`](evidence/demo-run-sheet.md).
- Configure repository branch protection, confirm each teammate has a real authored commit, create the approved `v1.0` tag, and link the successful GitHub Actions run. These actions require the actual team/repository accounts and must not be represented by local templates.
