# Box2Box Admin Dashboard: screens still waiting for APIs

Prepared 9 December 2026 by comparing the admin dashboard with the staging Swagger docs (v1.3.0, https://staging-api.box2box.africa/docs).

**Already covered by the API:** admin login + 2FA, admin management, branches, admin presence, own account, user management (list, detail, suspend, delete, bulk actions, summary, statistics), and the countries/states/areas lookups.

Everything below still runs on sample data in the dashboard and needs endpoints.

---

## 1. Dashboard overview (`/dashboard`)
- Top stat cards (users, boxes, bookings, revenue, etc.)
- Heat map of box activity by location
- Charts: Revenue, Delivery volume, Box distribution by city, Battery health, User distribution
- Tables: New users, Recent box updates, Inventory snapshot, Recent reports, Fraud flag triggers, Bookings, Active deliveries

## 2. Users: the parts of the existing API that are still missing (`/users`, `/users/[id]`)
- Each user's wallet balance, earnings, deliveries, total spend, reward points (the API currently returns `null` with "not available")
- Rider list columns: rider score, acceptance rate, average delivery time, total orders
- User profile tabs: **Bookings, Boxes, Wallet, Rewards, Referrals, Reports**
- User profile charts: activity, spending trend, booking types (delivery vs storage)
- Booking activity detail page (`/users/[id]/activity/[bookingId]`)

## 3. Box management (`/box-management`)
- Box list with filters, plus summary cards and charts
- Box detail (`/box-management/[id]`) with tabs: Cabinets, Battery, Bookings, Code usage, Reports, Reviews, Box activity
- Box report detail (`/box-management/[id]/report/[reportId]`)
- Actions: unlock box/cabinet, flag box, disable box, make unavailable, update box details

## 4. Box registration (`/box-registration`)
- List of registered box units
- Register a new box (serial number, cabinet type, host, GPS location, master PIN)
- Box unit detail and confirm-action flows (disable, activate, maintenance, unlock all)

## 5. Inventory: Boxes (`/inventory`)
- Box model list with stock summary
- Create / edit a box model
- Box model detail: stock by location, stock units, parts used, activity history
- Box unit detail: parts fitted, replace part, return to stock, assign to order
- Update model stock, low-stock threshold

## 6. Inventory: Accessories (`/inventory/accessories`)
- Accessory list, stock list, categories list
- Create / edit an accessory
- Accessory detail: stock units, unit detail, update unit, update / edit stock
- Category detail page (`/inventory/accessories/categories/[id]`)

## 7. Inventory: Parts (`/inventory/parts`)
- Parts list, stock list, categories list, suppliers list
- Create / edit a part
- Part detail: stock by location, stock units, unit detail, edit unit, update / edit stock
- Category detail (`/inventory/parts/categories/[id]`)
- Supplier detail (`/inventory/parts/suppliers/[id]`)

## 8. Inventory log (`/inventory/log`)
- Stat cards and charts
- Low-stock / inventory alerts
- Tables: box models, accessories, parts movement

## 9. Orders (`/orders`)
- Order list with stats and charts
- Order detail (`/orders/[id]`): order info, buyer & delivery info, order items, payment summary and schedule
- Actions: assign stock, update delivery status, batch update item status, cancel order, refund order

## 10. Rewards (`/rewards`)
- Configuration page: points rules, badges, referrals, history tables and stat cards
- Point earning rules: create, view, edit (`/rewards/rules/...`)
- Badges: create (with image upload), view, edit (`/rewards/badges/...`)
- Point usage page (`/rewards/point-usage`): usage breakdown and history

## 11. Transactions (`/transactions`)
- Stat cards and charts
- Tabs: Bookings, Deposits, Earnings, Withdrawals, Subscriptions, Hardware sales
- Transaction detail (`/transactions/[id]`), booking detail (`/transactions/bookings/[id]`)
- Subscription user detail (`/transactions/subscriptions/[id]`): payments, saved cards, retry payment, delete card
- Fund wallet (3-step flow)

## 12. Revenue configuration (`/transactions/revenue-configuration`)
- Revenue rules: list, create, view, edit, delete
- Promotions: list, create, view, edit, delete
- Subscription plans: list, create, view, edit, delete
- Activity history page (`/transactions/revenue-configuration/activity`)

## 13. Support (`/support`)
- Reports list with stats and charts; tabs: All, Theft, Payment, Cleanliness, Parcel mishandling
- Report detail (`/support/reports/[id]`)
- Actions: resolve report, escalate report
- Support email page (`/support/email`)

## 14. Fraud alert (`/fraud-alert`)
- Fraud log list with stats and charts
- Alert detail (`/fraud-alert/[id]`), resolve alert
- Configuration: alert triggers list, create, edit, delete (`/fraud-alert/configuration/...`)

## 15. Service countries (`/countries`)
- `GET /v1/countries` exists, but there are no admin endpoints to add a service country, turn **Service status** on/off, turn **Allow new intake** on/off, or show users per country

## 16. Tutorials (`/tutorials`)
- Tutorial video list with stats (views, engagement rate, last viewed)
- Upload video, edit video, delete video, show/hide toggle, target app (Owner / Customer / Rider)

---

## Questions about endpoints that already exist

1. **Admin forgot password:** customers, riders and owners have password reset, but admins don't. The dashboard has a Forgot password screen.
2. **First-time 2FA setup:** login returns `enrollment_required: true` for an admin who has no authenticator. The Figma has no setup screen in the login flow. Should one be designed?
3. **Disable 2FA:** the Account page design has "Disable 2FA", but the API only allows *replacing* the authenticator. Which one is correct?
4. **Admin invite:** what dashboard URL does the invite email link to, for `POST /v1/admin/activation/complete`?
5. **Create admin:** the form has one "Full name" field; the API wants `first_name` and `last_name`. Is splitting on our side OK?
6. **Delete user:** the API needs the admin's `current_password`, but the design only asks for the word "delete". Confirm.
7. **Account summary cards** (Total actions, Admin impact, Inventory impact): which endpoint feeds these?
8. **Test login:** please share a staging admin account (with its authenticator set up) for the dashboard team.
