# VoltStack

VoltStack is a student-to-student textbook marketplace. Students can browse and list books, add them to a cart, and place orders with cash on delivery or a card selection that is not charged. Either option immediately shows a delivery receipt. Sellers can manage orders and delivery status.

## Project layout

```text
frontend/       React + Vite student experience
backend/        Express API, Mongoose models, auth and business rules
tests/          Executable Node tests for business rules
features/       Gherkin acceptance scenarios
docs/project/   Product and Agile working documents
```

The existing `week4/`, `week5/`, and other coursework files remain in place.

## Run locally

Requirements: Node.js 22 or newer and MongoDB 6 or newer.

1. Copy `.env.example` to `.env` and set a private `JWT_SECRET` and `MONGODB_URI`.
2. Install dependencies from the repository root:

   ```sh
   npm install
   npm install --prefix backend
   npm install --prefix frontend
   ```

3. Start the API and frontend together:

   ```sh
   npm run dev
   ```

The Vite app runs at `http://localhost:5173`, and the API runs at `http://localhost:4000`. Vite proxies `/api` requests to the local API, so signup and other API calls use the same origin. The API health endpoint is `/api/health`.

After entering delivery details, choose **Cash on delivery** or **Credit or debit card** and place the order. Either choice immediately creates the order and shows the receipt. The card choice is recorded as not charged: no card details are collected, no payment provider is contacted, and no money is taken.

To run verification locally:

```sh
npm test
npm run lint
npm run build
```

`npm test` runs the Node unit and MongoDB-backed API integration tests with an 80% minimum backend coverage threshold, then runs the Gherkin scenarios. Start MongoDB before running it.

## Run the complete app with Docker

With Docker Desktop running and a `JWT_SECRET` set in the shell, run:

```sh
docker compose up --build
```

Open `http://localhost:8080`. Docker Compose starts MongoDB, the API, and the frontend; the frontend container proxies `/api` calls to the API container.

## Public deployment

GitHub Pages only serves static files, so it cannot host this app's Express API. Deploy the full app with Vercel and a hosted MongoDB database such as MongoDB Atlas. In Vercel, import this repository, set the project root to the repository root, and configure `MONGODB_URI` (Atlas connection string), `JWT_SECRET` (a long random secret), and `CLIENT_URL` (the deployed app's public origin). No payment-provider credentials are needed. The API health check is `/api/health`.

The repository configuration prepares a Vercel deployment; it does not by itself prove a public deployment is live. Record the actual Vercel URL and verify signup, login, browsing, both checkout choices, receipt, and seller order flow against the deployed database before the evaluation.

To grant moderator access, create a user through registration and update that account's `role` to `moderator` in the MongoDB `users` collection. Public registration never assigns moderator privileges.

## Reservation and safety rules

- A book may have only one pending or confirmed reservation. A partial unique MongoDB index backs this rule.
- A pending reservation expires 48 hours after it is created. A backend job checks every minute and releases expired books.
- Checkout uses server-side listing prices and fixed shipping: EGP 60 for Cairo or Giza, EGP 120 for other governorates. Buyers can choose cash on delivery or card; either choice places the order immediately. Card orders are recorded as not charged.
- No card details are collected and no payment provider is contacted. Cash-on-delivery orders are paid when delivered; card-choice orders require the buyer and seller to arrange payment separately.
- Sold and removed listings cannot be reserved.
- Students can edit or remove only their own listings. Moderators may remove listings.
- Only the seller can confirm or complete a reservation.

## Current project status

Sprint plans and templates are planning artifacts. No sprint review, retrospective, meeting, contribution, user feedback, or CI result is reported as completed unless evidence is recorded in `docs/project/`. Backend coverage is reported for the Express app, API routes, middleware, controllers, models, and services; it does not represent frontend coverage.

## Agile documentation

See [`docs/project/README.md`](docs/project/README.md) for product vision, backlog, sprint plans, working templates, and the evidence checklist.
