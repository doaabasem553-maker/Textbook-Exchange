# Given-When-Then acceptance criteria for the original backlog

These criteria are drafts aligned with the 15 stories in [docs/week4/stories.md](../week4/stories.md). Confirm them with the team and add them to the corresponding Jira stories.

| Story | Given | When | Then |
|---|---|---|---|
| US-01 User Registration | A student has a valid name, email, and password | They submit the registration form | An account is created, the password is hashed, and duplicate email is rejected. |
| US-02 User Login | A registered student has valid credentials | They submit the login form | They enter their account; invalid credentials are rejected without revealing whether the email exists. |
| US-03 Manage Profile | A student is signed in | They change and save supported profile fields | Their own profile is updated and other users cannot change it. |
| US-04 Browse Available Books | A visitor opens the marketplace | Available listings are loaded | The visitor sees active books with title, author, price, condition, and listing photo. |
| US-05 Search for Books | Active listings contain different titles and authors | The buyer searches by a title or author phrase | Matching listings appear regardless of letter case; unrelated listings are excluded. |
| US-06 Filter Books | Listings have subjects and prices | The buyer chooses a subject and price range | Only listings matching both selected filters are shown; clearing filters restores all active results. |
| US-07 View Book Details | A buyer opens an active listing | The detail view loads | It shows the title, author, photo, subject, price, condition, and seller/delivery information. |
| US-08 Create Book Listing | A seller is signed in and provides required book details | They submit the listing form | The listing is saved under that seller with a valid price, condition, and photo. |
| US-09 Manage Book Listings | A seller owns a listing | They edit or remove it | Their change is saved; another seller cannot change that listing. |
| US-10 Add Book to Cart | A buyer views an available book | They add or remove it from the cart | The cart reflects the change and displays the correct total using server-side prices. |
| US-11 Checkout | A buyer has items in the cart | They provide valid delivery details and continue | An order is created with an itemized summary and the delivery information is attached. |
| US-12 Online Payment | A buyer has entered valid delivery details and selected card | They place the order | The app immediately creates the order and shows a receipt that says card payment was not processed; it collects no card details, contacts no payment provider, and takes no money. |
| US-13 View Orders | A buyer is signed in and has placed orders | They open their order history | They see each order's items, total, payment status, and receipt/delivery details. |
| US-14 Manage Sales Orders | A seller has a paid order containing their book | They open sales orders | They see the order and delivery details for their own item and can manage its fulfillment. |
| US-15 Update Delivery Status | A paid sales item belongs to the signed-in seller | They advance its delivery status | The status changes in order from processing to shipped to delivered and is visible to the buyer. |
