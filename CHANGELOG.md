# Changelog

All notable changes to the **Box2Box Admin Dashboard** frontend project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added - 2026-12-15 (Batch 38: Rider Profile, Responsive Profile Tables, Users API)

- **Rider profile view** (`RiderProfileTabContent.tsx`, new; `/users/{id}?type=rider`): Deliveries, Wallet, Rewards, Referrals, Reports tabs from the rider Figma; rider header ("Last ride", no Default address / Delivery mode); rider summary cards (Trust score, Completion Rate, Total Deliveries, Avg Delivery Time, Wallet balance) and chart titles (Usage trend / Activity Chart, Earning Trend, Delivery efficiency). Filters reuse the box owner filter modal (Deliveries uses the Bookings filter). Static data.
- **Profile tables responsive** (`ProfileTabKit.tsx`, new, shared by customer and rider): tables sit in a sideways-scroll wrapper with a minimum width, like the box owner tables; no squashed or cut columns at half screen. Reports 3-dots menu is drawn fixed and opens upward on the last rows (Rule 9).
- **Users list connected** (`users/page.tsx`): rows from `GET /v1/admin/users` (tab = role, Status filter, search, 50 per page, real paging); tab counts and Total users chart from the summary and per-role totals; Users by status pie from `/users/summary`; Active users and growth % from `/users/statistics` (This week dropdown). Suspend / Reactivate / Delete (single and bulk) call the API; delete asks for the SuperAdmin password in a second pop-up. Pagination moved out of the table card, line above it removed (Rule 1); row menu no longer clipped, opens upward on last rows (Rule 9). Location (unless the API has an address), wallet, rider numbers and photo stay as sample values.
- **User profile top connected** (`UserProfileDetailView.tsx`): name, id, status, email, phone, user type, joined date from `GET /v1/admin/{customers|riders|owners}/{id}`; Suspend/Reactivate and Delete (with password) call the API. Tabs, charts and activity sidebar stay sample.
- Account page: session location line put back as static text until the API sends a location.
- New `src/services/userService.ts`. `ConfirmPasswordModal` got a `fallbackName` prop ("this user").
- `docs/Box2Box-Account-Users-Backend-Requests.pdf`: backend asks for the Account and Users pages.

### Added - 2026-12-15 (Batch 37: Account Page Connected to the API)

- **Account page** (`AccountView.tsx`): sample data removed. Profile (name, email, phone, role, branch, joined, last active, online dot) from `GET /v1/admin/account`; Active sessions from `GET /v1/admin/account/sessions` with Sign out (`DELETE …/sessions/{id}`) and Sign out all (`DELETE …/sessions/others`, keeps this browser signed in); Activity history from `GET /v1/admin/account/activity` (the Duration choice filters the loaded items, since the API has no date filter); Session log from `GET /v1/admin/account/session-history`; Summary cards use `GET /v1/admin/admins/{own id}/summary` (Admin/Inventory impact show "—" until the API sends them). Design unchanged; the 2FA rows are untouched.
- **Update password pop-up** (`modals/UpdatePasswordModal.tsx`): boxes start empty (were pre-filled with "123456"); saves with `PUT /v1/admin/account/password`, shows the API error under the boxes, then logs out (the API ends every session) and goes to the login page.
- New `src/services/accountService.ts`; shared helpers moved to `src/lib/displayFormat.ts` (used by Account and Admin details).

### Added - 2026-12-14 (Batch 36: Admin Management Connected to the API — Branches, Admins, Admin Details & First-Time 2FA Setup)

- **Branches tab** (`AdminManagementView.tsx`): sample rows removed; list, search, paging and delete now use `GET/DELETE /v1/admin/branches` through the new `src/services/branchService.ts`. Shows loading, error (with Try again) and empty states.
- **New branch** (`CreateBranchView.tsx`, `modals/SelectLocationModal.tsx`): Country → State → City lists come from `GET /v1/countries`, `/countries/{id}/states`, `/states/{id}/areas` (new `src/services/geographyService.ts`); "All" removed from City; Save & Exit / Save & Continue call `POST /v1/admin/branches`.
- **Admins tab**: sample rows removed; list, search, status filter and paging use `GET /v1/admin/admins`; Enable/Disable uses `PUT /v1/admin/admins/{id}/enabled`. Delete shows a message (the API needs the Super Admin's password; the Figma pop-up has no password box).
- **New admin** (`CreateAdminView.tsx`): Full name is split into first/last name; roles from `GET /v1/admin/staff-roles`; one branch from the branches API; Save calls `POST /v1/admin/admins` (invitation). Inactive Save button now carries the pulsing badge (Rule 5).
- **Role / branch pickers** (`modals/SelectRoleModal.tsx`, `modals/SelectBranchModal.tsx`): accept API options, a single-choice mode and an empty message; Edit admin still uses the built-in lists.
- **Admin details** (`AdminDetailView.tsx`): profile, Summary (Daily/Weekly/Monthly), Activity history (Duration) and Session log now come from `GET /v1/admin/admins/{id}`, `/summary`, `/activity`, `/session-history` (new `src/services/adminService.ts`).
- **Edit branch** (`EditBranchView.tsx`): sample values removed; the form loads `GET /v1/admin/branches/{id}` and saves only changed fields with `PATCH`. Update button stays inactive until something changes (Rule 5).
- **Edit admin** (`EditAdminView.tsx`): loads `GET /v1/admin/admins/{id}`; saves name (`PATCH`), roles (`PUT …/roles`) and branch (`PUT …/branch`) only when changed. Email and phone are read-only (the API changes them only through a verification-code flow).
- **Delete admin, step 2** (`ConfirmPasswordModal.tsx`, new): after "delete" is typed, a second pop-up (same layout as `DeleteConfirmModal`) asks for the Super Admin password, then calls `DELETE /v1/admin/admins/{id}`. A wrong password shows an error and keeps the pop-up open; the API client got a `keepSessionOn401` option so a wrong password does not log the admin out.
- **First-time 2FA setup** (`app/login/2fa/page.tsx`, `app/login/page.tsx`): when login says enrollment is required, the 2FA page shows the QR code and setup key from `POST /v1/admin/auth/mfa/enrollment`, a 5-minute countdown, then the backup codes once after verification.

### Added - 2026-12-10 (Batch 35: Customer Profile View)
- **Customer profile ([`CustomerProfileTabContent.tsx`](src/components/dashboard/users/CustomerProfileTabContent.tsx), [`UserProfileDetailView.tsx`](src/components/dashboard/users/UserProfileDetailView.tsx))**:
  - Users of type Customer now open `/users/<id>?type=customer`, which shows the customer profile from Figma ("Desktop - User - customer - view profile"): 5 tabs (Bookings, Wallet, Rewards, Referrals, Reports) with no Boxes tab. `?tab=boxes` on a customer falls back to Bookings.
  - Each tab has the Figma stat cards, table columns and rows:
    - Bookings: Order ID, Pick up, Drop off, Type, Date, Amount, Status.
    - Wallet: Txn ID, Method, Type, Date, Amount, Status.
    - Rewards: Action, Points (green for earned, red for spent), Date.
    - Referrals: User (avatar, name, phone, email), User type, Date joined, Wallet balance, Status.
    - Reports: Report ID, Title / Description, Category, Booking / Txn ID, Date, Severity, Status, Action.
  - Tables follow Rules 1, 6 and 9: border-only card with no fill, no line under the last row, no horizontal scroll, and pagination directly under the table with the chevrons next to the count. The Reports action menu (View, which opens the support report) opens upward on the last rows.
  - Box owners and riders (no `type`) keep the existing profile view unchanged.
- **Customer filters ([`UserProfileFilterModal.tsx`](src/components/dashboard/users/UserProfileFilterModal.tsx))**: new `variant="customer"` with one tabbed modal per tab, matching Figma:
  - Bookings: Status, Type, Duration.
  - Wallet: Method, Type, Duration.
  - Rewards: Type, Duration.
  - Referrals: User type, Status, Duration.
  - Reports: Report type, Status, Duration.
  - The customer Duration options are Today, Last 7, 30 or 60 days, and Custom. The owner filters are unchanged.
- **Users list ([`users/page.tsx`](src/app/(admin)/users/page.tsx))**: the name cell, row and View action send customers to the customer profile.

### Added - 2026-12-09 (Batch 34: Real Admin Login via Box2Box API, API Client Foundation, Route Guard & Backend Gap Report)
- **API proxy ([`next.config.ts`](next.config.ts), `.env.local`, `.env.example`)**:
  - Added a `rewrites()` proxy: browser calls to `/b2b-api/*` are forwarded to `BOX2BOX_API_ORIGIN` (staging: `https://staging-api.box2box.africa`). The staging API sends no CORS headers, so direct browser calls would be blocked.
  - `NEXT_PUBLIC_API_BASE_URL` now points at `/b2b-api` (replacing the placeholder `api.box2box.internal` URL).
- **API foundation (`src/lib/api/`, `src/lib/auth/`, `src/services/`)**:
  - [`client.ts`](src/lib/api/client.ts): shared `api.get/post/put/patch/delete` helper. Adds JSON headers and the `Bearer` token, unwraps the `{ success, message, status, data }` envelope, builds query strings, and on a `401` clears the session and redirects to `/login?next=...`. Includes `Paginated<T>` for list endpoints.
  - [`errors.ts`](src/lib/api/errors.ts): `ApiError` and `getApiErrorMessage()` for the backend's problem+json errors (`code`, `title`, `detail`, field `errors`).
  - [`session.ts`](src/lib/auth/session.ts): access token + expiry in `localStorage`, the 5-minute login challenge in `sessionStorage`, and a `useSession()` hook that stays in sync across tabs.
  - [`authService.ts`](src/services/authService.ts): `login`, `getMfaEnrollment`, `verifyMfa`, `getMe`, `sendHeartbeat`, `logout` (Swagger tag "Admin authentication").
- **Route guard ([`AuthGuard.tsx`](src/components/auth/AuthGuard.tsx), [`(admin)/layout.tsx`](src/app/(admin)/layout.tsx))**:
  - Every dashboard page now requires a login; logged-out visitors are sent to `/login?next=<page>`.
  - Sends `POST /v1/admin/auth/heartbeat` every 60 seconds while logged in, so the admin shows as Online in Admin management.
- **Login flow ([`login/page.tsx`](src/app/login/page.tsx), [`login/2fa/page.tsx`](src/app/login/2fa/page.tsx), [`LogoutModal.tsx`](src/components/dashboard/modals/LogoutModal.tsx))**:
  - Login calls `POST /v1/admin/auth/login`, then the 2FA page calls `POST /v1/admin/auth/mfa/verify` with the 6-digit authenticator code and lands on `/dashboard` (or the `?next=` page).
  - Removed the hard-coded demo email and the bullet-character password/code values; added inline error messages ("Incorrect email or password.", wrong/expired code, network errors) and numeric 6-digit code input.
  - An already logged-in admin who opens `/login` goes straight to `/dashboard`; opening `/login/2fa` without a login in progress goes back to `/login`.
  - Accounts with `enrollment_required: true` (no authenticator yet) get a message instead of a setup screen, because the Figma login flow has no first-time 2FA setup screen.
  - Logout now revokes the session on the server (`POST /v1/admin/auth/logout`) before clearing it locally.
  - **Development-only empty-form login:** with `NEXT_PUBLIC_DEV_LOGIN_BYPASS=true` in `.env.local`, submitting the login form completely empty opens the dashboard (or the `?next=` page) without calling the API, for working on screens before a staging admin account exists. A filled-in form always uses the real login (wrong details show an error; correct ones go to the 2FA page), and a half-filled form asks for both fields. The bypass session has no token (API calls return 401), sends no heartbeat, lasts 12 hours, and is ignored in production builds.
- **Backend gap report ([`docs/backend-missing-apis.md`](docs/backend-missing-apis.md))**: every screen still on mock data, grouped by module, plus 8 questions about existing endpoints, for the backend developer.

### Added - 2026-12-01 (Batch 33: Visual Fidelity, Rule 6 Zero Extra Contrast, Rule 7 Edge-to-Edge Summary Slider, Header Route Highlighting, Country SVG Flags, and Left-Aligned Floating Input Tutorial Forms)
- **Header & Navigation State ([`DashboardHeader.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardHeader.tsx), [`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx))**:
  - Updated `getActiveTab()` in `DashboardShell.tsx` to return `'countries'` on `/countries*` and `'tutorials'` on `/tutorials*`, preventing the left sidebar from falsely highlighting `Dashboard`.
  - Updated header titles to `'Countries'` (`/countries`), `'Tutorials'` (`/tutorials`), `'Upload video'` (`/tutorials/new`), and `'Edit video'` (`/tutorials/[id]/edit`) matching Figma designs.
  - Added active pathname highlighting to the Globe (`/countries`) and Film (`/tutorials*`) header action icon buttons using `var(--admin-selected-menu, #F7DF1E33)` background fill, `#DEC91B` border/color, and thicker `strokeWidth={2.4}`.
- **Account Management Layout & Contrast Fix ([`AccountView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/account/AccountView.tsx))**:
  - Enforced Rule 6 (Zero Extra Contrast): replaced elevated `#141416` dark gray card/button backgrounds with natural transparent backgrounds demarcated by `1px solid rgba(255, 255, 255, 0.08)` borders and wired `useAdmin()`.
  - Fixed sub-column grid constraints (`minmax(250px, 276px) minmax(0, 1fr)` with `minWidth: 0`) so right-aligned elements (`Update password`, `Set up 2FA`, `Daily` dropdown, `Duration` dropdown, and `13:25` activity timestamps) stay completely visible and never clip behind the static `Session log` sidebar.
  - Wrapped `Summary` stat cards in a bordered container with `padding: '20px 0'`, top header featuring a working `Daily / Weekly / Monthly` dropdown menu, and Rule 7 edge-to-edge drag-to-scroll track matching [`SlidableStats.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/SlidableStats.tsx) (showing 3 cards initially while allowing drag/scroll to reveal the 4th card `Inventory Impact: 45%`).
  - Wired `Duration` button in `Activity history` to open [`FilterDurationModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/modals/FilterDurationModal.tsx).
- **Service Countries Layout, SVG Flags & Contrast Fix ([`CountriesView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/countries/CountriesView.tsx), [`NewCountryModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/countries/modals/NewCountryModal.tsx), [`CountryFlag.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/countries/CountryFlag.tsx))**:
  - Moved the `Search` bar directly beside the `New country` button on the top-right header row, removed the `+` icon from `New country`, and enforced Rule 6 transparent backgrounds on Search, table card, and pagination buttons.
  - Created [`CountryFlag.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/countries/CountryFlag.tsx) rendering `/image/Nigeria.svg` for Nigeria, `/image/algeria.svg` for Algeria, and crisp circular SVG flags for all other countries instead of Windows fallback text initials (`NG`, `GH`).
  - Added creation timestamps underneath `Added by` names, unified toggle thumbs to white `#FFFFFF`, and aligned Rule 1 pagination chevrons directly next to the range counter (`1 - 5 of 5`).
- **Manage Tutorials & Left-Aligned Floating Forms ([`TutorialsView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/tutorials/TutorialsView.tsx), [`UploadTutorialView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/tutorials/UploadTutorialView.tsx), [`EditTutorialView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/tutorials/EditTutorialView.tsx))**:
  - `TutorialsView`: Removed `+` icon from `Upload video` button, removed `#141416` extra contrast across stat cards/table/controls (Rule 6), added green `+X% today` deltas to stat cards, removed underline below `Box Models (3)`, updated video thumbnails to `/image/box1.png`, removed avatars from `Uploaded by` and added upload timestamps below underlined admin names, rendered `App` column as comma-separated plain text without pills, and fixed Rule 1 adjacent pagination chevrons.
  - `UploadTutorialView` & `EditTutorialView`: Removed `#141416` background on the `Rule Overview` container (Rule 6 transparent card with Rule 10 `#141416` opaque inputs), replaced heading with `Rule Overview`, placed `Title` and single-line `Description` `<input>` side by side with floating inside-input labels matching [`TriggerForm.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/fraud/configuration/TriggerForm.tsx), placed `App` selector and upload dropzone/preview in the left half column below `Title`, and placed action buttons cleanly below and outside the `Rule Overview` container.
- **TypeScript Fix ([`EditBadgeView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/EditBadgeView.tsx))**:
  - Removed 3 duplicate stray JSX style lines causing `TS1381`/`TS1382`.

### Added - 2026-11-30 (Batch 32: Rule 1 Decoupling in Point Usage, Account Management View with Rule 11 Static Right Sidebar & 2FA Flow, Service Countries View with Decoupled Table & Selection Modal, Manage Tutorials Suite with Left-Aligned Forms & Modals)
- **Point Usage View ([`PointUsageView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/PointUsageView.tsx))**:
  - Remediated both "Usage breakdown" and "History" tabs to comply with Rule 1.
  - Table card containers and inner wrappers set to `overflow: 'visible'`.
  - Removed bottom border on last rows of `<tbody>`.
  - Decoupled pagination section moved outside table container card directly onto the page background with adjacent `< >` buttons (`gap: '6px'`) and no top divider line.
- **Account Management View & Security Flow ([`AccountView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/account/AccountView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/account/page.tsx))**:
  - Implemented 2-column layout adhering strictly to Rule 11 (Static Right Sidebar Independent Scrolling): central middle column scrolls independently with subtle scrollbar, while Session Log `<aside>` remains fixed with a continuous 1px hairline border from top to bottom.
  - Left sub-column card: Avatar with online dot indicator, user name "Aku Cynthia", Active badge, detailed meta (Email, Phone, Permissions, Branches, Joined, Last active), horizontal divider, and Active sessions section with "Sign out all" (red) and individual session status/sign out.
  - Right sub-column:
    - Security settings: Password row with yellow "Update password" trigger; 2FA row with yellow "Set up 2FA" or red "Disable 2FA" trigger.
    - Summary stat cards track: Rule 7 edge-to-edge scrolling horizontal track (Active duration: 4hrs, Total actions: 94, Admin Impact: 20%, Inventory Impact: 45%) with "Daily" filter.
    - Activity history: Contained box with fixed `maxHeight` and independent internal scrolling feed.
  - Session log static sidebar: Date groups (June 03, June 01, May 28) with login/logout status, locations, devices, and Active pills.
  - Modals:
    - [`UpdatePasswordModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/account/modals/UpdatePasswordModal.tsx): Current/New password fields with eye visibility toggles, Discard, and yellow "Update password" button with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
    - [`Setup2FAModalStep1.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/account/modals/Setup2FAModalStep1.tsx): Secret key display box with copy button and copy toast, SVG QR code, Discard, and yellow "Continue set up" button with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
    - [`Setup2FAModalStep2.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/account/modals/Setup2FAModalStep2.tsx): 6-digit code input with Paste icon, Discard, and yellow "Complete set up" button with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
    - [`Disable2FAModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/account/modals/Disable2FAModal.tsx): Warning shield icon, confirmation prompt, Cancel, and red "Disable 2FA" button with `<Box2BoxPulsingBadge size={14} inverted={true} />`.
- **Service Countries Management ([`CountriesView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/countries/CountriesView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/countries/page.tsx))**:
  - Wired header Globe icon button in [`DashboardHeader.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardHeader.tsx) to navigate to `/countries`.
  - Header with "Service countries", subtitle, and `+ New country` yellow button with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
  - Rule 1 Table Decoupling: Decoupled search input hangs cleanly above table card on page background.
  - Decoupled Table Card (`overflow: 'visible'`): Columns for Country (flag + name), Users, Share of Total users, Added by, Service status (interactive toggle), and Allow new intake (interactive toggle).
  - Decoupled pagination section directly underneath table card with adjacent `< >` buttons.
  - [`NewCountryModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/countries/modals/NewCountryModal.tsx): Country multi-selector modal with search bar, checkboxes for countries with flags, Rule 8 fixed container height & right-aligned checkboxes, `All` toggle, Discard, and yellow "Add country" button with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Manage Tutorials Suite ([`TutorialsView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/tutorials/TutorialsView.tsx), [`UploadTutorialView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/tutorials/UploadTutorialView.tsx), [`EditTutorialView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/tutorials/EditTutorialView.tsx))**:
  - Wired header Film icon button in [`DashboardHeader.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardHeader.tsx) to navigate to `/tutorials`.
  - `TutorialsView`: 6 stat cards, decoupled table section with "Box Models (3)" tab, search bar, and Filter button. Columns for Video (thumbnail with play overlay + title + description), Uploaded by, App, Visibility toggle, Views, Engagement rate, Last viewed, and 3-dots action menu with Rule 9 upward positioning for bottom rows.
  - Decoupled pagination directly under table card on page background.
  - Modals:
    - [`SelectAppModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/tutorials/modals/SelectAppModal.tsx): Type 1 selection modal with `All`, `Owner App`, `Customer App`, `Rider App`, Discard, and yellow Save with pulsing badge.
    - [`TutorialFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/tutorials/modals/TutorialFilterModal.tsx): Type 4 two-tabbed filter modal (App and Duration) with Rule 8 fixed container height and right-aligned indicators.
    - [`DeleteTutorialModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/tutorials/modals/DeleteTutorialModal.tsx): Red trash badge, confirmation prompt, Cancel, and red "Delete video" button with `<Box2BoxPulsingBadge size={14} inverted={true} />`.
    - [`TutorialDeletedToast.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/tutorials/modals/TutorialDeletedToast.tsx): Centered toast confirming tutorial deletion.
  - Left-Aligned Form Layouts:
    - [`UploadTutorialView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/tutorials/UploadTutorialView.tsx) (`/tutorials/new`): STRICTLY left-aligned container (`maxWidth: '560px'`), Title, Description, App select dropdown opening `SelectAppModal`, video dropzone with plus icon, Rule 5 inactive button states for "Upload & exit" and "Upload & continue" with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
    - [`EditTutorialView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/tutorials/EditTutorialView.tsx) (`/tutorials/[id]/edit`): STRICTLY left-aligned container (`maxWidth: '560px'`), prefilled Title "How to use Bpts", Description, App "Customer, Owner", `/image/transaction-successful.svg` video thumbnail with play overlay and remove icon, and yellow "Update video" button with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Navigation & Layout Integration ([`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx), [`DashboardSidebar.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardSidebar.tsx))**:
  - Bound Stephanie profile card click to navigate to `/account`.
  - Added header title derivations for `/account` ('Account'), `/countries` ('Service countries'), `/tutorials` ('Manage tutorials'), `/tutorials/new` ('Upload video'), and `/tutorials/[id]/edit` ('Edit video').
  - Included `/account` in `isSplitLayoutPage` for seamless Rule 11 static right sidebar execution.
  - Added back chevron navigation for `/tutorials/new` and `/tutorials/[id]/edit` returning to `/tutorials`.

### Added - 2026-11-24 (Batch 31: App-Wide Rule 1 Table Decoupling & Rule 9 Action Dropdown Audit Across Orders, Rewards, Admin Management, Transactions, Revenue Configuration, and Support Reports)
- **Orders Main View ([`OrdersView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/OrdersView.tsx), Image 1)**:
  - Eliminated redundant outer wrapper card that encased both the table and pagination.
  - Table card container exclusively encloses rows and table-internal batch action bars; set `overflow: 'visible'`.
  - Removed extra divider line under the last row in `<tbody>` (`borderBottom: index === orders.length - 1 ? 'none' : ...`).
  - Action dropdown menu positions upward for bottom rows (`top: isNearBottom ? 'auto' : '42px'`, `bottom: isNearBottom ? '32px' : 'auto'`, `zIndex: 50`).
  - Decoupled pagination section (`1 - 100 of 5,000,045 < >`) positioned directly underneath the table card on the page background with adjacent chevrons and no top hairline border.
- **Order Details View ([`OrderItemsSection.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/OrderItemsSection.tsx), [`OrderPaymentSummarySection.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/OrderPaymentSummarySection.tsx), Image 2)**:
  - `OrderItemsSection`: Removed inner card container padding; moved padding to cells and top batch action bar; set container `overflow: 'visible'`; eliminated last row bottom border; upward action dropdown positioning.
  - `OrderPaymentSummarySection`: Decoupled "Payment summary" title cleanly above the table card container; footer pills placed cleanly below on the page background; removed last row bottom border.
- **Rewards Configuration Tables ([`PointsTable.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/PointsTable.tsx), [`BadgesTable.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/BadgesTable.tsx), [`ReferralsTable.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/ReferralsTable.tsx), [`HistoryTable.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/HistoryTable.tsx), Image 3)**:
  - Removed container `padding: '20px'` across all 4 tables so row dividing borders extend cleanly to container edges.
  - Table card containers set to `overflow: 'visible'`.
  - Removed bottom border on last rows of `<tbody>`.
  - In `PointsTable` and `BadgesTable`: action dropdown menu positions upward on bottom rows (`bottom: isNearBottom ? '32px' : 'auto'`, `zIndex: 50`).
  - Decoupled pagination section sits cleanly directly below each table card on the page background with adjacent `< >` buttons and no top border.
- **Rewards Rule & Badge Detail Views ([`PointRuleDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/PointRuleDetailView.tsx), [`BadgeDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/BadgeDetailView.tsx), Images 4 & 5)**:
  - Removed table card padding; set `overflow: 'visible'`; row borders touch edges.
  - Removed last row bottom border in `<tbody>`.
  - Decoupled pagination section moved outside table container card onto the page background with adjacent chevrons and no top border.
- **Admin Management View ([`AdminManagementView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/AdminManagementView.tsx), Image 6)**:
  - Across both Admins and Branches tables: set `overflow: 'visible'`; removed last row bottom border.
  - Action dropdown menu positions upward on bottom rows (`top: isNearBottom ? 'auto' : '45px'`, `bottom: isNearBottom ? '32px' : 'auto'`, `zIndex: 50`).
  - Decoupled pagination sections positioned directly outside the table cards on the page background with adjacent chevrons.
- **Transactions Tabs ([`BookingsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/BookingsTab.tsx), [`EarningsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/EarningsTab.tsx), [`DepositsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/DepositsTab.tsx), [`WithdrawalsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/WithdrawalsTab.tsx), [`SubscriptionsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/SubscriptionsTab.tsx), [`HardwareSalesTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/HardwareSalesTab.tsx), Image 7)**:
  - Across all 6 transaction tabs: table card container set to `overflow: 'visible'`; removed bottom border from the last row in `<tbody>`.
  - Added decoupled pagination sections directly below each table container on the page background with adjacent `< >` chevrons.
- **Revenue Configuration Views ([`RevenueRuleDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/RevenueRuleDetailView.tsx), [`PromotionDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/PromotionDetailView.tsx), [`RevenueConfigurationView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/RevenueConfigurationView.tsx), [`SubscriptionPlanDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/SubscriptionPlanDetailView.tsx), Images 8, 9, 10, 11, 12)**:
  - `RevenueRuleDetailView` & `PromotionDetailView`: Container `overflow: 'visible'`, removed last row bottom border, removed table-internal pagination bar, decoupled pagination outside under table card with adjacent chevrons.
  - `RevenueConfigurationView`: Replaced `overflowX: 'auto'` with `overflow: 'visible'` across all 3 tables (Revenue Rules, Promotions, Subscriptions); removed bottom border from last rows in `<tbody>`; verified upward dropdown positioning (`zIndex: 50`, `bottom: isLastRows ? '32px' : 'auto'`).
  - `SubscriptionPlanDetailView`: Container and inner wrapper set to `overflow: 'visible'`, removed last row bottom border, decoupled pagination section outside table card directly onto page background with adjacent `< >` chevrons and no top divider line.
- **Support Reports Tabs ([`AllReportsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/tabs/AllReportsTab.tsx), [`CleanlinessReportsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/tabs/CleanlinessReportsTab.tsx), [`ParcelMishandlingReportsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/tabs/ParcelMishandlingReportsTab.tsx), [`TheftReportsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/tabs/TheftReportsTab.tsx), [`PaymentReportsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/tabs/PaymentReportsTab.tsx), Image 13)**:
  - Replaced inner wrapper `overflowX: 'auto'` with `overflow: 'visible'` across all 5 support tabs, preventing horizontal/vertical scrollbars and dropdown clipping on 3-dots action menus.
  - Removed last row bottom border in `<tbody>`.
  - Added decoupled pagination sections (`1 - 100 of 5,000,045 < >`) directly below table container cards on the page background with adjacent chevrons.

### Added - 2026-11-24 (Batch 30: Inventory Table Decoupling, Rule 1 Pagination Unification, Rule 9 Upward Action Dropdowns, Container Overflow Normalization, and Next.js Image Component Crash Elimination)
- **Part Supplier Detail View ([`PartSupplierDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartSupplierDetailView.tsx), Images 1 & 2)**:
  - Separated top supplier header ("Abc Ltd #1234567879...") into an isolated container (`borderRadius: 16px`, `border: 1px solid ${borderColor}`, `padding: 20px 24px`).
  - Stat cards (Total Parts Purchased, Total Amount Spent, Avg Price Per Part, Total Faulty Parts, Total Available Parts) float directly on the page background without an outer bounding container.
  - Table container card set to `overflow: 'visible'`.
  - Removed extra bottom border from the last row in `<tbody>` (`borderBottom: index === parts.length - 1 ? 'none' : ...`).
  - Action dropdown menu positions upward for bottom rows (`top: isNearBottom ? 'auto' : '100%'`, `bottom: isNearBottom ? '32px' : 'auto'`, `zIndex: 50`).
  - Decoupled pagination section (`1 - 100 of 5,000,045 < >`) moved outside and directly below the table card container on the page background with adjacent chevrons and no divider line.
- **Part Category Detail View ([`PartCategoryDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartCategoryDetailView.tsx), Image 3)**:
  - Table container set to `overflow: 'visible'`.
  - Removed extra bottom border from the last row in `<tbody>`.
  - Action dropdown menu positions upward for bottom rows (`top: isNearBottom ? 'auto' : '100%'`, `bottom: isNearBottom ? '32px' : 'auto'`, `zIndex: 50`), eliminating inner table container scrollbars.
  - Decoupled pagination moved outside and directly below the table card on the page background with adjacent chevrons and no top border line.
- **Part Detail View ([`PartDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartDetailView.tsx), Images 4 & 5)**:
  - Removed extra wrapping card padding (`padding: '20px'`); set table container to `overflow: 'visible'`.
  - In both stock locations table and units table: removed bottom border from the last row and removed horizontal divider before pagination.
  - Action dropdown menu positions upward on bottom rows (`top: isNearBottom ? 'auto' : '100%'`, `bottom: isNearBottom ? '32px' : 'auto'`, `zIndex: 50`).
  - Decoupled pagination placed directly below table container with adjacent `< >` buttons.
- **Inventory Parts Main View ([`InventoryPartsView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/InventoryPartsView.tsx), Image 7)**:
  - Removed redundant outer card container that improperly wrapped both table card and pagination.
  - Table card container set to `overflow: 'visible'`.
  - Across all 4 tabs (`Parts`, `Stock`, `Category`, `Supplier`): removed extra line under the last row in `<tbody>` and updated dropdown menu to upward positioning (`top: isNearBottom ? 'auto' : '100%'`, `bottom: isNearBottom ? '32px' : 'auto'`, `zIndex: 50`).
  - Decoupled pagination section sits cleanly directly below table container on page background with adjacent `< >` buttons and no top divider line.
- **Inventory Log View Tables Restoration ([`InventoryLogView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/log/InventoryLogView.tsx), Images 8 & 9)**:
  - Replaced Next.js `<Image>` with standard HTML `<img>` across Box models, Accessories, and Parts tables, preventing silent image loading crashes and restoring table visibility.
  - Table container cards set to `overflow: 'visible'`.
  - Removed extra bottom border from the last row in `<tbody>` across all 3 tables.
  - Decoupled pagination moved outside each table container directly onto the page background with adjacent chevrons and no `borderTop`.
- **Inventory Unit Detail View ([`InventoryUnitDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryUnitDetailView.tsx), Image 12)**:
  - Set table card container to `overflow: 'visible'`.
  - Removed extra bottom border on the last row of `<tbody>`.
  - Action dropdown ("Replace parts" / "Mark as faulty") positioned upward on bottom rows (`top: isNearBottom ? 'auto' : '100%'`, `bottom: isNearBottom ? '32px' : 'auto'`, `zIndex: 50`), preventing dropdown from clipping or hiding behind the container.
  - Added decoupled pagination directly below the table card on the page background with adjacent chevrons.
- **Accessory Unit Detail View ([`AccessoryUnitDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/AccessoryUnitDetailView.tsx), Images 10 & 11)**:
  - Removed redundant double-nested card container that encased the "Parts" title and an inner table card. "Parts" title now sits cleanly above the table on the page background.
  - Table container card set to `overflow: 'visible'`.
  - Removed bottom border on the last row of `<tbody>`.
  - Action dropdown positioned upward on bottom rows (`top: isNearBottom ? 'auto' : '100%'`, `bottom: isNearBottom ? '32px' : 'auto'`, `zIndex: 50`).
  - Added decoupled pagination directly below the table card with adjacent `< >` buttons on the page background.
- **Accessory Detail View ([`AccessoryDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/AccessoryDetailView.tsx))**:
  - Across both Mode 1 (locations breakdown) and Mode 2 (units breakdown):
    - Table container card set to `overflow: 'visible'`.
    - Removed bottom border on the last row of `<tbody>`.
    - Action dropdown positioned upward on bottom rows (`top: isNearBottom ? 'auto' : '100%'`, `bottom: isNearBottom ? '32px' : 'auto'`, `zIndex: 50`).
    - Decoupled pagination moved outside the table container card onto the page background with adjacent chevrons and no `borderTop`.
- **Inventory Box Model Detail View ([`InventoryBoxModelDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryBoxModelDetailView.tsx))**:
  - Across both Mode 1 (locations breakdown) and Mode 2 (units breakdown):
    - Table container card set to `overflow: 'visible'`.
    - Removed bottom border on the last row of `<tbody>`.
    - Action dropdown positioned upward on bottom rows (`top: isNearBottom ? 'auto' : '100%'`, `bottom: isNearBottom ? '32px' : 'auto'`, `zIndex: 50`).
    - Decoupled pagination moved outside the table container card onto the page background with adjacent chevrons and no `borderTop`.
- **Inventory Boxes Main View ([`InventoryBoxesView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryBoxesView.tsx)) & Accessories Main View ([`InventoryAccessoriesView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/InventoryAccessoriesView.tsx))**:
  - Table container cards set to `overflow: 'visible'`.
  - Removed bottom border on the last row of `<tbody>` across all tabs.
  - Action dropdowns positioned upward on bottom rows (`top: isNearBottom ? 'auto' : '100%'`, `bottom: isNearBottom ? '32px' : 'auto'`, `zIndex: 50`).
  - Decoupled pagination moved outside table container card directly onto the page background with adjacent chevrons and no `borderTop`.

### Added - 2026-11-21 (Batch 29: Universal Rule 11 Split Layout & Independent Right Sidebar Scrolling Across Inventory, Orders, & Rewards)
- **Global Split Layout Route Registration ([`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx))**:
  - Registered all detail, category, unit, log, order, and rewards views in `isSplitLayoutPage`:
    - `isInventoryDetailPage` (`/inventory/boxes/[modelId]`, `/inventory/boxes/[modelId]/unit/[unitId]`)
    - `isInventoryAccessoryDetailPage` (`/inventory/accessories/[accessoryId]`)
    - `isInventoryCategoryDetailPage` (`/inventory/accessories/categories/[categoryId]`)
    - `isInventoryPartDetailPage` (`/inventory/parts/[partId]`)
    - `isInventoryPartUnitDetailPage` (`/inventory/parts/[partId]` unit view)
    - `isInventoryPartCategoryDetailPage` (`/inventory/parts/categories/[categoryId]`)
    - `isInventoryPartSupplierDetailPage` (`/inventory/parts/suppliers/[supplierId]`)
    - `isInventoryLogPage` (`/inventory/log`)
    - `isOrderDetailPage` (`/orders/[orderId]`)
    - `isPointRuleDetailPage` (`/rewards/rules/[id]`)
    - `isBadgeDetailPage` (`/rewards/badges/[id]`)
    - `isCreateBadgePage` (`/rewards/badges/new`)
    - `isEditBadgePage` (`/rewards/badges/[id]/edit`)
    - `isCreatePointRulePage` (`/rewards/rules/new`)
    - `isEditPointRulePage` (`/rewards/rules/[id]/edit`)
    - `isPointUsagePage` (`/rewards/point-usage`)
  - Ensures `<main>` applies `padding: 0px` and `overflowY: 'hidden'`, letting each view's middle column scroll independently while right sidebars remain fixed in place.
- **Inventory Box Management Views ([`InventoryBoxModelDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryBoxModelDetailView.tsx), [`InventoryUnitDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryUnitDetailView.tsx))**:
  - Implemented the universal Rule 11 contract: outer container `height: '100%'`, `overflow: 'hidden'`.
  - Middle column scrolls independently (`height: '100%'`, `overflowY: 'auto'`, `padding: '20px 24px 80px 24px'`, `.custom-scrollbar`).
  - Right sidebar replaced with `<aside className="custom-scrollbar hide-on-mobile">` (`width: 320px`, `height: '100%'`, `overflowY: 'auto'`, `borderLeft: 1px solid ${borderColor}`, `padding: '20px 24px 80px 24px'`).
- **Inventory Accessories Views ([`AccessoryDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/AccessoryDetailView.tsx), [`AccessoryUnitDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/AccessoryUnitDetailView.tsx), [`CategoryDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/CategoryDetailView.tsx))**:
  - Implemented Rule 11 independent scrolling and fixed `<aside>` sidebars across accessory overview, units breakdown, accessory unit detail, and category detail views.
  - Resolved tag nesting in `AccessoryUnitDetailView.tsx` where premature closing tag caused layout disconnection.
- **Inventory Parts & Supplier Views ([`PartDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartDetailView.tsx), [`PartUnitDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartUnitDetailView.tsx), [`PartSupplierDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartSupplierDetailView.tsx), [`PartCategoryDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartCategoryDetailView.tsx))**:
  - Implemented Rule 11 independent scrolling and full-height continuous dividing hairline borders with static `<aside>` activity history sidebars across parts overview, unit detail, supplier detail, and parts category detail views.
- **Inventory Log 2-Column Split View ([`InventoryLogView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/log/InventoryLogView.tsx))**:
  - Restructured outer container into independent flex layout: main middle column (header + stats + charts + 3 tables) scrolls independently with `overflowY: 'auto'` and `padding: '20px 24px 80px 24px'`.
  - Right alerts sidebar converted to `<aside className="custom-scrollbar hide-on-mobile inventory-log-alerts-sidebar">` (`width: 280px`, `height: '100%'`, `overflowY: 'auto'`).
- **Orders Detail View ([`OrderDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/OrderDetailView.tsx))**:
  - Converted order detail page into independent Rule 11 flex layout: 4 central content cards scroll independently with scrollbar at dividing line; right activity history sidebar `<aside>` is fixed in place.
- **Rewards Management Views ([`PointRuleDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/PointRuleDetailView.tsx), [`BadgeDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/BadgeDetailView.tsx), [`CreateBadgeView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/CreateBadgeView.tsx), [`EditBadgeView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/EditBadgeView.tsx), [`CreatePointRuleView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/CreatePointRuleView.tsx), [`EditPointRuleView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/EditPointRuleView.tsx), [`PointUsageView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/PointUsageView.tsx))**:
  - Detail & Point Usage views: Middle column scrolls independently; right `<aside>` activity history stays static with full-height border.
  - Creation & Edit views (Rule 4): Form column scrolls independently; right column `<aside>` renders a clean summary header with empty space below and continuous hairline dividing border.

### Added - 2026-11-20 (Batch 28: Fraud Log Irregular Pointed Trends, Translucent Gradients, Staggered Distribution Bars & Rule 11 Verification)
- **Fraud Log Independent Pointed Trends & Downward Gradients ([`FraudLogView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/fraud/FraudLogView.tsx), Figma Image 4)**:
  - Re-plotted all 5 series lines (`Low Battery Health`, `High Theft Report`, `Suspicious Withdrawals`, `Low Ratings`, `Forced Access`) with independent, non-synchronized trajectories featuring sharp pointed peaks and crossings matching Figma Image 4.
  - Low Battery Health (Purple) peaks near 1900; Forced Access (Red) exhibits a steep drop followed by a surge; Yellow, Orange, and Teal fluctuate and diverge naturally.
  - Added SVG gradient area fills with downward translucency (`stopOpacity="0.18"` to `0.0`), pulling toward the bottom grid line without overlapping awkwardly.
- **Alert Distribution Staggered Progress Bars ([`FraudLogView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/fraud/FraudLogView.tsx), Figma Image 4)**:
  - Replaced narrow locked percentage fills with authentic proportional bar widths matching Figma Image 4:
    1. `High Theft Report`: 180 (18%) | Width: `55%` (Yellow `#F5C842`)
    2. `Low Ratings`: 580 (30%) | Width: `72%` (Orange `#F97316`)
    3. `Suspicious Withdrawals`: 30 (2%) | Width: `30%` (Teal `#06B6D4`)
    4. `Low Battery Health`: 125 (22%) | Width: `65%` (Purple `#A855F7`)
    5. `Forced Access`: 450 (42%) | Width: `88%` (Red `#EF4444`)
- **Universal Static Right Sidebar Verification (Rule 11)**:
  - Verified and guaranteed station of stillness for right sidebars across Booking Details, Transaction Details, User Profile, Box Management Details, Support Reports, Admin Details, Revenue Configuration, and Fraud Configuration.

### Added - 2026-11-20 (Batch 27: Rule 11 Right Sidebar Staticity, Full-Page Activity Scroll & Spacer Fix, FilterDurationModal, and Left-Aligned Trigger Forms)
- **Rule 11 Split Layout & Station of Stillness Restoration ([`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx), [`RevenueConfigurationView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/RevenueConfigurationView.tsx))**:
  - Expanded `isSplitLayoutPage` in `DashboardShell.tsx` to include all routes with right sidebars (`isBookingDetailPage`, `isTransactionDetailPage`, `isUserProfilePage`, `isSubscriptionUserDetailPage`, `isRevenueRuleDetailPage`, `isPromotionDetailPage`, `isSubscriptionDetailPage`, `isRevenueConfigMainPage`, `isBoxDetailsPage`, `isViewReportPage`, `isAdminDetailPage`, `isSupportReportDetailPage`, `isAlertDetailPage`, `isFraudConfigurationPage`, and inventory detail routes).
  - Main middle column scrolls independently with vertical scrollbar at the dividing line (`borderLeft: 1px solid ${borderColor}`).
  - Right sidebar (`<aside>`) remains fixed in place and only scrolls internally if content exceeds screen height, with its scrollbar at the far right edge of the screen.
- **Activity History Dedicated Page Scroll & Spacer Fix ([`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx), [`ActivityHistoryView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/ActivityHistoryView.tsx))**:
  - Gated the bottom 72px phantom spacer in `DashboardShell.tsx` with `!isActivityPage`, eliminating the blank black space at the bottom of full-page activity feeds.
  - Removed nested scroll containers and bottom padding in `ActivityHistoryView.tsx` to restore smooth, non-truncated single-page scrolling.
- **Filter Duration Modal ([`FilterDurationModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/modals/FilterDurationModal.tsx), [`ActivityHistoryView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/ActivityHistoryView.tsx), Figma Image 6)**:
  - Implemented centered modal dialog with circular close `(X)` button, radio items (`Today`, `Last 7 days`, `Last 30 days`, `Last 60 days`, `Custom`) with yellow dot indicators, `Discard` button, and vibrant yellow `Save` button with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Left-Aligned Trigger Forms & Edit Mode Pruning ([`TriggerForm.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/fraud/configuration/TriggerForm.tsx), Figma Images 4 & 8)**:
  - Shifted trigger form from centered (`margin: 0 auto`) to left-aligned (`margin: 0`, `maxWidth: '820px'`) matching Figma Image 8.
  - Pruned redundant `Threshold type` input in Edit mode (`mode === 'edit'`) to balance 8 fields into 4 clean rows of 2 (Row 1: Trigger type & Metric, Row 2: Condition & Threshold, Row 3: Time value & Time window, Row 4: Scope & Auto-Event).

### Added - 2026-11-20 (Batch 26: Fraud Alert Configuration Module - Alert Triggers Table, Shared Activity Sidebar, New & Edit Trigger Forms with Floating Labels, Dropdown Cards, Centered Delete Modal & Toast)
- **Fraud Alert Configuration Main View ([`FraudConfigurationView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/fraud/configuration/FraudConfigurationView.tsx), Figma Image 1)**:
  - Main column layout with `Alert triggers` title, subtitle, and vibrant yellow `+ New Trigger` button equipped with `<Box2BoxPulsingBadge size={14} inverted={false} />` (Rule 2), navigating to `/fraud-alert/configuration/new`.
  - Alert triggers table featuring columns: `Trigger Type`, `Scope`, `Metric`, `Condition`, `Threshold`, `Time`, `Auto-Event`, `Status` (interactive yellow toggle switches), and `Action` (3-dots menu with `View`, `Edit`, `Delete`).
  - Right sidebar with shared `Activity history` and `See more` navigation to full activity history (Rule 11 split layout).
- **Reusable Shared Activity History Sidebar ([`SharedActivityHistorySidebar.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/common/SharedActivityHistorySidebar.tsx))**:
  - Extracted shared activity history feed component reused between Revenue Configuration and Fraud Alert Configuration.
- **Full-Page Activity History Scroll Fix ([`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx), [`ActivityHistoryView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/ActivityHistoryView.tsx))**:
  - Removed full-page activity view from `isSplitLayoutPage` in `DashboardShell.tsx`, allowing `<main>` to scroll with `overflowY: 'auto'` so activity messages are never truncated below the screen.
  - Added `height: '100%'` and `overflowY: 'auto'` to `ActivityHistoryView.tsx`.
- **New & Edit Trigger Forms with Floating Labels & Relative Dropdown Cards ([`TriggerForm.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/fraud/configuration/TriggerForm.tsx), Figma Images 2, 3, 4, 5)**:
  - Single-container form layout with 2 columns of inputs (Rule 10 subtle dark fill `#141416` bounded by 1px border).
  - Floating labels: labels shift to top-left when focused/filled.
  - Dropdowns appear directly in front of the clicked field:
    1. `Trigger type` (Instant-select radio list)
    2. `Metric` (Instant-select radio list)
    3. `Condition` (Instant-select radio list)
    4. `Threshold type` (Instant-select radio list)
    5. `Time window` (Instant-select radio list)
    6. `Scope` (Checkboxes with dynamic `Distance (KM)` input note when `Radius` is selected)
    7. `Auto event` (Multi-select checkboxes)
  - `Create trigger` button in inactive `#352F17` state with pulsing badge until required fields are filled.
  - Pre-filled `EditTriggerView.tsx` matching Figma Image 5 with active `Update trigger` button.
- **Delete Trigger Modal & Centered Custom Deletion Toast ([`DeleteTriggerModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/fraud/configuration/modals/DeleteTriggerModal.tsx), [`TriggerDeletedModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/fraud/configuration/modals/TriggerDeletedModal.tsx), Figma Image 6)**:
  - Delete confirmation modal with red circle `X` and red button with pulsing badge (Rule 2).
  - Centered custom modal dialog in the middle of the screen matching Figma Image 6 right card.

### Added - 2026-11-20 (Batch 25: Fraud Alert Module Strict Figma Alignment - Zero Contrast Rule 6, Pointed Line Charts, Decoupled Pagination, Compact Detail Views & Clean Activity History)
- **Zero Extra Contrast & Natural Background Enforcement ([`AGENTS.md`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/AGENTS.md) Rule 6)**:
  - Eliminated all elevated dark gray/contrast `#141416` blocks across cards, stat cards, charts, data tables, and detail containers.
  - Set all containers to inherit the natural page background (`transparent` / `#0D0D0E`) cleanly demarcated solely by subtle 1px border lines (`rgba(255, 255, 255, 0.08)`).
- **Time Period Dropdown ([`FraudLogView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/fraud/FraudLogView.tsx), Figma Image 2)**:
  - Implemented the opaque dropdown menu (`Today`, `This week`, `This month`, `This year`) on the top right `This week ▾` trigger.
- **Pointed Line Chart & Legend Position ([`FraudLogView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/fraud/FraudLogView.tsx), Figma Image 2)**:
  - Replaced smooth wave curves with authentic sharp, bent/pointed straight line segments connecting data points matching Figma.
  - Relocated chart legend directly underneath the `Alert Trend` title (rather than pushed to the far right).
- **Table Hygiene, 6th Row, Vertical Action Dropdown & Decoupled Pagination ([`FraudLogView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/fraud/FraudLogView.tsx), Figma Images 2 & 4)**:
  - Added the 6th row (`Forced Access Detected`) matching Figma Image 4.
  - Refactored 3-dots action dropdown menu to stack options `View` and `Mark resolved` vertically in a small, clean container with neutral white text styling (removing yellow text and eliminating side-by-side or scrollbar overflow).
  - Applied `overflow: visible` to table card, preventing any horizontal or vertical scrollbars when opening dropdowns.
  - Added decoupled **Pagination** (`1 - 100 of 5,000,045 < >`) standing cleanly on the page background directly beneath the table container (Rule 1).
- **Alert Detail View Strict Figma Alignment ([`AlertDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/fraud/AlertDetailView.tsx), Figma Image 6)**:
  - Compacted spacing so the entire view fits on screen without forced vertical scrolling.
  - **Container 1**: Aligned `Mybox-12345` (underlined, not clickable), `High Theft Reports`, `Critical` badge, and `Pending`/`Resolved` badge all on ONE SINGLE horizontal row. Positioned trigger description and auto-event/date row directly beneath without internal dividing lines.
  - **Container 2**: Formatted `Trigger breakdown` without internal row dividers.
  - **Container 3**: Formatted `Linked participants` without dividers, with underlined non-clickable names and right-aligned yellow mail icon + `Send email` links.
  - **Right Sidebar**: Formatted `Activity history` feed strictly matching Figma Image 6 without divider lines separating entries.

### Added - 2026-11-19 (Batch 24: Support Report Detail View Figma Alignment & Table Status/Severity Badges Fix)
- **Support Report Detail View Redesign ([`SupportReportDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/SupportReportDetailView.tsx), Figma Images 2–5)**:
  - Rebuilt `SupportReportDetailView.tsx` from scratch to strictly match the exact Figma layouts:
    - **Top Section**: Single container with title `Report title written by user appear here`, reference `R-123456`, small green badge `Resolved`, small red/yellow badge (`High`/`Medium`), description `Report description appear here`, and a single-line meta info row (`Category`, `Date`, underlined `Booking/Txn ID`, and `Linked box` conditionally omitted for `Payment`).
    - **Middle Section**: Two side-by-side containers:
      - Left: `Report attachment` featuring `opened-cabinet.svg` from `/image/opened-cabinet.svg`.
      - Right: `Report participants` with clean transparent layout featuring yellow mail icon (`<Mail size={14} color="#F5C842" />`) and yellow `Send email` text (eliminating bulky yellow button). Dynamically adjusts participant count: 3 for Theft & Parcel mishandling (Reporter, Box Owner, Rider), 2 for Cleanliness (Reporter, Box Owner), 1 for Payment (Reporter).
    - **Bottom Section**: Single container `Report summary` displaying timestamps for `Reported on` and `Resolved on` with zero extra clutter.
    - **Right Sidebar**: Clean, completely colourless `Activity history` feed removing all colored left border stripes, styled with exact text hierarchy and spacing matching Figma.
    - **Header Button**: Top action button displays `Action` equipped with pulsing badge when viewing reports.
- **Table Status & Severity Badges Standardized ([`ParcelMishandlingReportsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/tabs/ParcelMishandlingReportsTab.tsx), [`TheftReportsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/tabs/TheftReportsTab.tsx), [`PaymentReportsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/tabs/PaymentReportsTab.tsx), [`CleanlinessReportsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/tabs/CleanlinessReportsTab.tsx))**:
  - `Status` column:
    - `Pending`: Dark gray text (`#71717A`) inside light gray pill badge (`rgba(113, 113, 122, 0.15)`).
    - `In progress`: Dark yellow text (`#F5C842`) inside light yellow pill badge (`rgba(245, 200, 66, 0.15)`) with `whiteSpace: 'nowrap'` preventing word wrapping.
    - `Resolved`: Green text (`#10B981`) inside light green pill badge (`rgba(16, 185, 129, 0.15)`).
  - `Severity` column: All items enclosed in lighter shade pill badges (`High`: `#EF4444` on `rgba(239, 68, 68, 0.15)`, `Medium`: `#F59E0B` on `rgba(245, 158, 11, 0.15)`, `Low`: `#10B981` on `rgba(16, 185, 129, 0.15)`).
  - Cleanliness table 3-dots action menu enabled with active `Escalate` and `Resolve` options.

### Added - 2026-11-19 (Batch 23: Support Charts Carousel Draggable Redo, Sub-Stat Cards Alignment, Table Columns & Category-Aware Detail Views)
- **Top Charts Carousel Interactive Overhaul ([`ReportsChartsSection.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/ReportsChartsSection.tsx), Figma Image 1)**:
  - Implemented true click-and-drag mouse scrolling matching `TransactionStatsCards.tsx` (`ref={scrollRef}`, `onMouseDown`, `onMouseMove`, `onMouseUp`, `onMouseLeave`, `isDragging`, `startX`, `scrollLeft`).
  - Applied edge-to-edge layout (Rule 7) via `margin: '0 -24px'`, `padding: '0 24px'`, floating directly on background without container bounds.
  - Sized cards to `226px` so 5 cards fit standard screens and the 6th card shows only its initial border sliver (~14px) until dragged.
  - Enforced uniform `210px` card height and `110px` bottom visualization container, aligning all chart baselines in a straight horizontal line.
  - **Card 1 (Reports Category)**: 4-segment semicircle gauge arc with smooth circular strokes (`r=68`, `strokeWidth=24`): Box `#0EA5E9` (15%), Security `#A855F7` (25%), Delivery `#F5C842` (35%), Financial `#06B6D4` (25%) with inner percentage text.
  - **Card 2 (Resolution Rate) & Card 4 (Resolution Speed)**: Active yellow arcs strictly follow track curves (`r=68`, identical radius and center) with zero stepping outside.
  - **Card 3 (Report Status)**: Full solid circular pie chart with slices meeting at center (50, 50), labels `70%`, `42%`, `20%`.
  - **Card 5 (Reports by Location)**: Exactly 8 location bars (`LAG`, `IBD`, `ABJ`, `PHC`, `KAN`, `ENU`, `BEN`, `KAD`), Y-axis scale (`1000`, `800`, `600`, `400`, `200`, `0`), horizontal dotted gridlines, and tooltip `Owerri 20000` positioned cleanly above the bar inside dotted boundaries.
- **Support Table Tabs & Sub-Stat Cards Alignment ([`ParcelMishandlingReportsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/tabs/ParcelMishandlingReportsTab.tsx), [`TheftReportsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/tabs/TheftReportsTab.tsx), [`PaymentReportsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/tabs/PaymentReportsTab.tsx))**:
  - `ParcelMishandlingReportsTab.tsx`: Added 5 sub-stat cards matching Figma Image 2 (`Total Reports: 80,000`, `Pending: 7,935`, `Resolved: 2,050`, `Escalated: 72`, `Avg. Resolution time: 12hrs`), added `Resolution time` column (`35h:15m:12s`), and routed to `/support/reports/[id]?category=Parcel%20mishandling`.
  - `TheftReportsTab.tsx`: Added 5 sub-stat cards matching Figma Image 3 (`Total Reports: 80,000`, `Pending: 7,935`, `Resolved: 2,050`, `Escalated: 72`, `Avg. Resolution time: 12hrs`), removed redundant Category column, and routed to `/support/reports/[id]?category=Theft`.
  - `PaymentReportsTab.tsx`: Added distinct sub-stat cards matching Figma Image 4 (`Total Reports: 80,000`, `Failed Deposits: 7,935`, `Failed Withdrawals: 2,050`, `Resolved Reports: 2,372`, `Avg. Resolution time: 12hrs`), removed redundant Category column, and routed to `/support/reports/[id]?category=Payment`.
  - `CleanlinessReportsTab.tsx` & `AllReportsTab.tsx`: Appended category query param to navigation links.
  - `ReportsFilterModal.tsx`: Added `useEffect` to synchronize local filter state upon open and filter state updates.
- **Category-Aware Detail Views ([`SupportReportDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/SupportReportDetailView.tsx), Figma Images 5–8)**:
  - Dynamically extracts `category` from `useSearchParams().get('category')`.
  - Rendered category-specific participants: 3 for Theft & Parcel mishandling (Reporter, Box Owner, Rider), 2 for Cleanliness (Reporter, Box Owner), 1 for Payment (Reporter).
  - Conditionally omitted `Linked box` row for Payment reports.
  - Equipped all participant `Send email` buttons with `<Box2BoxPulsingBadge size={14} inverted={false} />` (Rule 2).
  - Wrapped detail content in `<Suspense>` for safe SSR/client streaming navigation.

### Added - 2026-11-17 (Batch 22: True Split-Scroll Architecture Refactor, Support Charts & Solid Pie Redo, Table Hygiene & Dedicated Support Report Details Route)
- **True Split-Scroll Architecture Refactor ([`AGENTS.md`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/AGENTS.md) Rule 11)**:
  - Fixed full-screen scrolling regression on all 2-column detail views by redesigning layout architecture in [`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx):
    - Configured `<main>` for split-layout views with `padding: 0; overflowY: 'hidden'; height: 100%'`.
    - Central/middle column rendered with `height: 100%; overflowY: 'auto'; padding: '20px 24px 80px 24px'; className: 'custom-scrollbar'`, relocating the vertical scrollbar directly to the dividing hairline line.
    - Right sidebar `<aside>` static with `height: 100%; overflowY: 'auto'; borderLeft: 1px solid ${borderColor}; padding: '20px 24px 80px 24px'`, scrolling independently only when activity history exceeds viewport.
    - Added subtle 5px scrollbars via `.custom-scrollbar` with smooth transparent tracks.
    - Standardized across all 11 detail pages:
      - `BookingDetailView.tsx`
      - `TransactionDetailView.tsx`
      - `UserProfileDetailView.tsx`
      - `SubscriptionUserDetailView.tsx`
      - `RevenueRuleDetailView.tsx`
      - `PromotionDetailView.tsx`
      - `SubscriptionPlanDetailView.tsx`
      - `src/app/(admin)/box-management/[id]/page.tsx`
      - `src/app/(admin)/box-management/[id]/report/[reportId]/page.tsx`
      - `src/components/admin-mgt/AdminDetailView.tsx`
      - `BookingActivityDetailView.tsx` & `src/app/(admin)/users/[id]/activity/[bookingId]/page.tsx`
- **Sidebar Tab State for Support ([`DashboardSidebar.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardSidebar.tsx))**:
  - Ensured the yellow active container highlights child subitem `Reports` (`support_reports`), while parent `Support` retains plain text styling.
- **Support Charts Carousel Overhaul ([`ReportsChartsSection.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/ReportsChartsSection.tsx), Figma Image 3)**:
  - Adjusted card width to `218px` with `14px` gap so 5 cards fit cleanly across screen and 6th card peeks at the edge.
  - Card 1: 4 sync colors with `Financial` positioned underneath `Box` in legend, gauge arc with inner percentage text.
  - Card 2: 80% constrained yellow arc gauge, `15,000,000` metric.
  - Card 3: Refactored to **FULL SOLID CIRCULAR PIE CHART** (filled slices meeting at center, eliminating hollow donut).
  - Card 4: 4hrs resolution speed gauge.
  - Card 5: Bar chart with Y-axis scale (`1000`, `800`, `600`, `400`, `200`, `0`), horizontal dotted gridlines, location labels, and active tooltip box displaying `Owerri` and `20000`.
  - Card 6: Replicated bar chart peeking at right edge.
- **Table Hygiene & Tab Rules ([`ReportsView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/ReportsView.tsx), Support Tabs)**:
  - Removed underline border across the tab toolbar; active tab is indicated solely by vibrant yellow text `#F5C842`.
  - `Status` column: Updated `Pending` to ash/gray `#71717A` pill badge (not yellow); `In progress` has `whiteSpace: 'nowrap'`.
  - `Severity` column: Enclosed in badge pill with tinted background.
  - `Reporter` column: Name underlined and clickable, navigating to `/users/1`.
  - `Report ID` column: ID underlined and clickable, navigating to dedicated `/support/reports/[id]`.
  - Action menu `View` routes to `/support/reports/[id]`.
- **Dedicated Support Report Details View ([`SupportReportDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/SupportReportDetailView.tsx) & `/support/reports/[id]`, Figma Image 5)**:
  - Created dedicated route at `/support/reports/[id]` (separate from box-management).
  - Header: `< View report` with `Actions` button (Resolve and Escalate options with pulsing badge).
  - Middle column:
    - Section 1: Report Title, Reference (`R-123456`), Resolved & High badges, description, and meta row.
    - Section 2: Attachment container and Participants container with `Send email` buttons equipped with pulsing badge.
    - Section 3: Report summary container with dates and resolution statement.
  - Right sidebar: Static vertical line and independent activity history feed.


### Added - 2026-11-16 (Batch 21: Pulsing Badge Everywhere Rule Codification, Static Right Sidebar Independent Scrolling, Failed Deposit Report Flow, Subscriptions Action Navigation, and Comprehensive Support & Reports Module)
- **Universal Pulsing Badge Rule Expansion ([`AGENTS.md`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/AGENTS.md) Rule 2 & 5)**:
  - Codified that **EVERY** yellow action button across the dashboard (both active and inactive/incognito `#352F17` states) MUST be equipped with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
  - Codified that **EVERY** red action button on modal popups (e.g., `Delete`, `Delete card`, `Delete rule`, `Logout`) MUST be equipped with `<Box2BoxPulsingBadge size={14} inverted={true} />`.
  - Updated all creation and editing forms (`CreateRevenueRuleView`, `EditRevenueRuleView`, `CreatePromotionView`, `EditPromotionView`, `CreateSubscriptionPlanView`, `EditSubscriptionPlanView`) and `FundWalletModal` so the pulsing badge is permanently present even when buttons are disabled/inactive.
  - Added inverted pulsing badge to `DeleteCardModal`, `DeleteRevenueItemModal`, and `LogoutModal`.
- **Independent Static Right Sidebar Scrolling Rule ([`AGENTS.md`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/AGENTS.md) Rule 11)**:
  - Standardized all 2-column and 3-column pages with a right sidebar (`<aside>`):
    - Parent layout container configured with `alignItems: 'start'` so the sidebar never stretches or locks to the center column's scrolling height.
    - Right sidebar `<aside>` styled with `position: 'sticky', top: '0px', maxHeight: 'calc(100vh - 120px)', minHeight: 'calc(100vh - 120px)', overflowY: 'auto'`, with the 1px vertical border line running continuously from top to bottom.
    - Successfully updated across:
      - [`UserProfileDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/users/UserProfileDetailView.tsx)
      - [`BookingDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/BookingDetailView.tsx)
      - [`TransactionDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/TransactionDetailView.tsx)
      - [`SubscriptionUserDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/SubscriptionUserDetailView.tsx)
      - [`RevenueRuleDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/RevenueRuleDetailView.tsx)
      - [`PromotionDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/PromotionDetailView.tsx)
      - [`SubscriptionPlanDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/SubscriptionPlanDetailView.tsx)
      - [`box-management/[id]/page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/box-management/[id]/page.tsx)
      - [`box-management/[id]/report/[reportId]/page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/box-management/[id]/report/[reportId]/page.tsx)
      - [`BookingActivityDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/users/BookingActivityDetailView.tsx)
- **Fund Wallet / Refund Button Incognito State & Failed Deposit Report ([`TransactionDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/TransactionDetailView.tsx), Figma Image 2 & 5)**:
  - Header button conditionally renders inactive/incognito mode (`#352F17` background, `#736B42` text, with pulsing badge) when transaction status is `Successful`.
  - Inactive/incognito button activates to vibrant yellow gradient with black text and pulsing badge when transaction status is `Failed` (or pending).
  - Clicking active `Fund wallet` opens `FundWalletModal`. Submitting updates state to `Successful` and deactivates the button to incognito mode.
  - Added Section 3 `Report` card matching Figma Image 2 for failed deposits (`R-123456`, `Pending` amber badge, Title, Description, Date `Aug 15, 2024 | 12:50 PM`, and receipt image thumbnail `/image/Container report.svg`).
  - Added `Failed transaction report` activity history item for failed deposits.
- **Subscriptions Tab Action Column & Customer Routing ([`SubscriptionsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/SubscriptionsTab.tsx))**:
  - Wired Action column `View` button to route directly to `/transactions/[id]?type=subscription`.
  - Customer name and avatar clicks navigate directly to `/users/1`.
- **Revenue Rules Detail Page Actions ([`RevenueRuleDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/RevenueRuleDetailView.tsx))**:
  - Wired header actions with `Edit` (routes to `/transactions/revenue-configuration/rules/[ruleId]/edit`) and `Delete` (opens `DeleteRevenueItemModal` equipped with inverted red pulsing badge).
- **Comprehensive Support & Reports Module Architecture ([`ReportsView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/ReportsView.tsx), Figma Images 3, 4, 5)**:
  - **Sidebar Integration ([`DashboardSidebar.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardSidebar.tsx))**: Subitems under `Support` updated to `Reports` (`/support` or `/support/reports`) and `Email` (`/support/email`), automatically opening on support routes.
  - **Header Title ([`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx))**: Returns `Support` for all `/support` routes.
  - **Top Headline & Time Filter**: `Reports and Support` headline with `This week ▾` time dropdown popover.
  - **Top Charts Carousel ([`ReportsChartsSection.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/ReportsChartsSection.tsx), Image 3)**:
    - 5 Edge-to-edge scrollable chart cards floating on natural background: `Reports Category` (gauge arc + legend), `Resolution Rate` (yellow gauge arc with 80%), `Report Status` (pie chart with 70%, 42%, 20%), `Resolution Speed` (gauge arc with 4hrs), `Reports by Location` (bar chart with locations and arrows).
  - **Decoupled Global Stat Cards Row**: 6 decoupled stat metrics (`Total Reports`, `High Severity Reports`, `Resolution Rate`, `Avg. Resolution time`, `Pending Reports`, `Resolved reports`).
  - **Decoupled Tabs Navigation**: `All (5,000,045)`, `Cleanliness (1,980)`, `Parcel mishandling (400)`, `Theft (3,890)`, `Payment (4,900)`.
  - **Tab-Specific Sub-Stat Cards Row ([`CleanlinessReportsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/tabs/CleanlinessReportsTab.tsx), Image 4)**: 5 sub-stat cards (`Total Reports`, `Pending Reports`, `Resolved Reports`, `Escalated Reports`, `Avg. Resolution time`).
  - **Context-Aware 3-Dots Action Menu**: In `CleanlinessReportsTab`, `Escalate` and `Resolve` are rendered in dim white/gray `#71717A` (`cursor: not-allowed`), while in other tabs they open their respective action modals.
  - **Unified 3-Tab Filter Modal ([`ReportsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/support/modals/ReportsFilterModal.tsx))**: `Severity`, `Status`, `Duration` with fixed 440px height, right-aligned controls, Discard, and Save with pulsing badge.
  - **Interactive Modals Suite (Image 5)**:
    - `EscalateReportModal`: Escalation confirmation with yellow button and pulsing badge.
    - `ResolveReportModal`: Textarea with 150 char counter, inactive `#352F17` button with pulsing badge that activates to yellow when text is entered.
    - `ReportResolvedToast`: Toast modal confirming report resolution with green checkmark badge.
  - **Next.js Route Structure**: Created `src/app/(admin)/support/page.tsx`, `src/app/(admin)/support/reports/page.tsx`, and `src/app/(admin)/support/email/page.tsx`.

### Added - 2026-11-11 (Batch 20: Fund Wallet Button Gradient Fix, Filter Modal Hairline Divider Elimination, Subscriptions User Detail Hub, 3-Tab Payment Filter Modal, and Card Management Flow)
- **Header "Fund Wallet" Button Yellow Color & Gradient Fix ([`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx))**:
  - Replaced the previous button background with the official gradient `background: linear-gradient(91.38deg, #F7DF1E 27.12%, #C6B218 68.33%)` and black text `#000000`, preserving `<Box2BoxPulsingBadge size={14} inverted={false} />`.
  - Added header integration for subscription payment transaction details rendering the `Refund` button.
- **Filter Modal Hairline Divider Elimination (App-wide)**:
  - Removed the redundant hairline divider (`<div style={{ height: '1px', backgroundColor: borderColor }} />`) immediately below modal header titles across 10 filter modals:
    - [`BookingsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/modals/BookingsFilterModal.tsx)
    - [`DepositsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/modals/DepositsFilterModal.tsx)
    - [`EarningsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/modals/EarningsFilterModal.tsx)
    - [`HardwareSalesFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/modals/HardwareSalesFilterModal.tsx)
    - [`SubscriptionsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/modals/SubscriptionsFilterModal.tsx)
    - [`WithdrawalsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/modals/WithdrawalsFilterModal.tsx)
    - [`RevenueRuleDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/RevenueRuleDetailView.tsx)
    - [`SubscriptionDetailsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/SubscriptionDetailsFilterModal.tsx)
    - [`PromotionFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/PromotionFilterModal.tsx)
    - [`BoxBookingsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/box-management/BoxBookingsFilterModal.tsx)
  - Modals now cleanly present only the underline tab border separating tabs from options without redundant stacked lines.
- **Subscriptions Tab Clickable ID & UserAvatar ([`SubscriptionsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/SubscriptionsTab.tsx))**:
  - Made `Subscription ID` (`#196723`) clickable with underline (`textDecoration: 'underline'`) navigating directly to `/transactions/subscriptions/[id]`.
  - Replaced raw avatar markup with `<UserAvatar />` supporting `/image/order.svg` and initial fallback.
- **Subscription User Detail View & Multi-Tab Hub ([`SubscriptionUserDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/SubscriptionUserDetailView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/subscriptions/[id]/page.tsx), Figma Images 1 & 3)**:
  - **Header Actions**: Integrated with `DashboardShell.tsx` and `DashboardHeader.tsx` featuring `Actions` button with dropdown containing `Auto renewal` (interactive toggle switch) and `Retry payment` (opens retry modal).
  - **Top Subscriber Details Section**: Displays subscriber avatar with online status badge, name (`Aku Cynthia`), ID (`#198725`), active status pill, and 2-row billing metadata grid including `Renews in 21 days` in yellow.
  - **Tab 1: Payment History (Image 1)**: Decoupled search and `Filter` button, 4 stat cards (`Total Paid`, `Number of Renewals`, `Failed Payments`, `Successful payments`), data table with underlined clickable `Txn ID` routing to `/transactions/[id]?type=subscription`, and decoupled standalone pagination.
  - **Tab 2: Payment Methods (Image 3)**: Decoupled search bar (no stat cards, no filter button), data table (`Card`, `Date added`, `Last used`, `Action`), and decoupled standalone pagination.
  - **Continuous Vertical Dividing Line**: Right sidebar border extends continuously from top to bottom (`minHeight: 'calc(100vh - 140px)'`, `alignSelf: 'stretch'`) displaying the full subscription activity history.
- **Subscription Payment Filter Modal ([`SubscriptionPaymentFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/subscriptions/SubscriptionPaymentFilterModal.tsx), Figma Image 2)**:
  - Single 3-tabbed filter modal (`Plan`, `Status`, `Duration`) with fixed 440px height, right-aligned checkbox/radio indicators, `Discard` button, and yellow `Save` button with pulsing badge.
- **Interactive Modals Suite ([`RetryPaymentModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/subscriptions/RetryPaymentModal.tsx), [`DeleteCardModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/subscriptions/DeleteCardModal.tsx), [`CardDeletedModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/subscriptions/CardDeletedModal.tsx), Figma Image 4)**:
  - `RetryPaymentModal`: Prompts debit retry confirmation with `Cancel` and vibrant yellow `Retry payment` button with pulsing badge.
  - `DeleteCardModal`: Card removal confirmation modal with central circular red `(X)` icon and `Delete card` action.
  - `CardDeletedModal`: Centered screen modal confirmation with auto-dismiss confirming card deletion.
- **Subscription Transaction Details Type ([`TransactionDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/TransactionDetailView.tsx), Figma Image 5)**:
  - Added support for `type=subscription` showing `Basic plan sub` payment breakdown, card metadata (`Mastercard | 2098****898`), and subscription renewal activity history.

### Added - 2026-11-06 (Batch 19: Tracking Timeline Directional Pointed Arrows, Report Side Color Demarcation, 3-Step Fund Wallet Modal Flow, Table User Avatars, and Unified Transaction Details Views)
- **Tracking Timeline Directional Pointed Dotted Arrows ([`BookingDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/BookingDetailView.tsx), Figma Image 1)**:
  - Added downward directional pointed dotted arrow SVGs connecting each stage of the 4-step tracking timeline (`Pick-up confirmed` ➔ `In transit` ➔ `Nearing drop-off` ➔ `Delivered`) with consistent stroke dash and pointed arrow heads matching Image 1.
- **Activity History Report Color Indicator ([`BookingDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/BookingDetailView.tsx), Image 1)**:
  - Implemented left-edge colored indicators (`borderLeft: '2.5px solid ...'`, `paddingLeft: '8px'`) specifically for activity entries containing "report" in their title.
  - Formatted resolved reports (`Cleanliness report`, `Package mishandled report`) with a clean gray border (`#71717A`) and green `#22C55E` status text, while non-report items remain without left borders.
  - Extended the 2-column layout container with `minHeight: 'calc(100vh - 140px)'` and `alignSelf: 'stretch'` so the demarcating border runs continuously from the top to the bottom of the screen.
- **3-Step Fund Wallet Modal Process & Header Integration ([`FundWalletModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/modals/FundWalletModal.tsx), [`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx), [`AdminContext.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/layout/AdminContext.tsx), Figma Image 2)**:
  - Header `Fund wallet` button styled in muted dark gold (`#2A2614` background, `#F5C842` text), wired to trigger the modal through `AdminContext` (`onFundWalletClick`).
  - **Card 1 (Initial Modal)**: Textarea with `Enter note` placeholder, character limit counter (`0/150`), helper text (`By funding user wallet, this user's account will be funded with ₦${amount}`), white `Cancel` button, and inactive/disabled `Fund wallet` button (`#352F17` background, `#736B42` text, `cursor: not-allowed`).
  - **Card 2 (Active Modal)**: Once a note is typed, character counter updates (`50/150`), and `Fund wallet` button activates to vibrant yellow `#F5C842` with black text and `<Box2BoxPulsingBadge size={14} inverted={false} />`.
  - **Card 3 (Success Modal)**: On submit, transitions to `Wallet funded` modal featuring a prominent green circular checkmark badge (`#10B981`) and `Wallet funded successfully` confirmation message.
- **Flexible Table User Avatars with Initial Fallback ([`UserAvatar.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/common/UserAvatar.tsx))**:
  - Created reusable `UserAvatar` component that displays the user's avatar image (defaulting to `/image/order.svg`), with automatic graceful error fallback to the user's initial avatar.
  - Implemented across all transaction tables: [`BookingsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/BookingsTab.tsx), [`EarningsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/EarningsTab.tsx), [`DepositsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/DepositsTab.tsx), and [`WithdrawalsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/WithdrawalsTab.tsx).
- **Clickable Table ID Underlines without Yellow Hover**:
  - Standardized `Order ID` in Bookings and `Txn ID` in Deposits and Withdrawals to feature a clean underline (`textDecoration: 'underline'`), removing the unwanted yellow hover effect while navigating smoothly to detail views.
- **Unified & Differentiated Transaction Details Views ([`TransactionDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/TransactionDetailView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/[id]/page.tsx), Figma Images 3, 4, & 5)**:
  - **Earnings Details (Image 3)**:
    - Section 1: `#1234567879` `Successful`, `Transaction type` (Earning), `Date` (Aug 02, 2024 | 11:56 AM), `Amount` (₦250). Combined `User Aku Cynthia` and `Booking ID 123456` clickable to `/users/1?tab=Bookings`.
    - Section 2: Payment type (`Earnings`), Amount (`₦250`), Transaction fee (`₦0`), and Total (`₦250`).
    - Right Sidebar: `Earnings payment received` (₦250, System Auto).
  - **Deposit Details (Image 4)**:
    - Section 1: `#1234567879` `Successful` (or `Failed`), `Transaction type` (Deposit), `Payment method` (Bank transfer), `Date`, `Amount` (₦300,000), `Processing time` (15s), `User` (Aku Cynthia) clickable to `/users/1?tab=Bookings`.
    - Section 2: `Bank transfer`, `Amount` (₦299,955), `Transaction fee` (₦50), `No fee weekend promo` (- ₦5), and Total (`₦300,000`).
    - Right Sidebar: `Transaction successful` / `Bank transfer completed` / `Deposit request initiated`.
  - **Withdrawals Details (Image 5)**:
    - Section 1: `#1234567879` `Successful` (or `Failed`), `Transaction type` (Withdrawal), `Payment method` (Bank transfer), `Date`, `Amount` (₦300,000), `Processing time` (15s), `User` (Aku Cynthia) clickable to `/users/1?tab=Bookings`.
    - Section 2: `Bank transfer`, `Account` (`8907134685 | GTB`), `Amount` (₦299,955), `Transaction fee` (₦50), `No fee weekend promo` (- ₦5), and Total (`₦300,000`).
    - Right Sidebar: `Transaction successful` (or `Withdrawal failed`), `Withdrawal transfer sent`, `Withdrawal request initiated`.
  - **Dynamic Status Indicator**: Displays a red `Failed` badge (`rgba(239, 68, 68, 0.15)` fill with `#EF4444` text) for failed transactions and green for successful ones.
  - **Continuous Dividing Line**: Right sidebar border runs continuously from top to bottom across all views.

### Added - 2026-11-06 (Batch 18: App-Wide Implementation of Rule 10 Form Input Opaque Background Standard)
- **App-wide Form Input Opaque Background Alignment ([`AGENTS.md`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/AGENTS.md) Rule 10)**:
  - Applied the subtle dark opaque fill (`#141416` in dark mode, `#FFFFFF` / `#F9FAFB` in light mode) bounded by the subtle 1px border across all remaining creation, editing, and configuration forms throughout the codebase:
    - **Rewards Management**: [`CreateBadgeView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/CreateBadgeView.tsx), [`EditBadgeView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/EditBadgeView.tsx), [`CreatePointRuleView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/CreatePointRuleView.tsx), [`EditPointRuleView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/EditPointRuleView.tsx).
    - **Admin & Branch Management**: [`CreateAdminView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/CreateAdminView.tsx), [`EditAdminView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/EditAdminView.tsx), [`CreateBranchView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/CreateBranchView.tsx), [`EditBranchView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/EditBranchView.tsx).
    - **Inventory Parts**: [`NewPartView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/NewPartView.tsx), [`EditPartView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/EditPartView.tsx), [`EditPartStockView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/EditPartStockView.tsx), [`UpdatePartStockView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/UpdatePartStockView.tsx).
    - **Inventory Accessories**: [`NewAccessoryView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/NewAccessoryView.tsx), [`EditAccessoryView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/EditAccessoryView.tsx), [`EditAccessoryStockView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/EditAccessoryStockView.tsx), [`UpdateAccessoryStockView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/UpdateAccessoryStockView.tsx), [`UpdateUnitView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/UpdateUnitView.tsx).
    - **Inventory Box Models**: [`InventoryBoxModelFormView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryBoxModelFormView.tsx), [`UpdateModelStockView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/UpdateModelStockView.tsx).
  - Ensured all input elements, select dropdown triggers, textareas, and field containers stand out cleanly against the `#0D0D0E` natural page/card background with consistent 1px border demarcation.

### Added - 2026-11-05 (Batch 17: Subscription Plan Management Suite, Booking & Transaction Details Integration, Form Input Opaque Background Standard, and User Tab Deep-Linking)
- **Promotion Creation View Width Correction ([`CreatePromotionView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/CreatePromotionView.tsx))**:
  - Fixed Section 2 (`Promo rules`) grid structure from full-width stretch to clean 2-column format (`gridTemplateColumns: '1fr 1fr'`), ensuring the `Type` field resides strictly on the left column matching the top section layout.
- **Form Input Opaque Background Standard & Rule 10 ([`AGENTS.md`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/AGENTS.md))**:
  - Implemented subtle dark opaque fill (`#141416` in dark mode, `#FFFFFF` in light mode) across form inputs (`CreateRevenueRuleView`, `EditRevenueRuleView`, `CreatePromotionView`, `EditPromotionView`, `CreateSubscriptionPlanView`, and `EditSubscriptionPlanView`) bounded by standard 1px borders.
  - Formally codified **Rule 10: Form Input Opaque Background Standard** in [`AGENTS.md`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/AGENTS.md).
- **Subscription Plan Creation View & Instant-Select Radio Popover ([`CreateSubscriptionPlanView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/CreateSubscriptionPlanView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/revenue-configuration/subscriptions/new/page.tsx), Figma Images 1 & 2)**:
  - Form container `About plan` with 5 floating label inputs: `Plan name`, `Price` (with ₦ indicator), `Duration`, `Duration unit` (with dropdown chevron), and `Description` (left column only).
  - Built custom `Select duration unit` modal popover matching Image 2 (`Days`, `Weeks`, `Months` with circular radio indicators and instant selection).
  - Submit button styled with **Rule 5 Form Inactive Button State** until valid, illuminating yellow with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Edit Subscription Plan View ([`EditSubscriptionPlanView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/EditSubscriptionPlanView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/revenue-configuration/subscriptions/[id]/edit/page.tsx))**:
  - Pre-filled with accurate data (`Basic`, `5000`, `7`, `Days`, description) and submit button `Update plan`.
- **Subscription Plan Details View & Filter Modal ([`SubscriptionPlanDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/SubscriptionPlanDetailView.tsx), [`SubscriptionDetailsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/SubscriptionDetailsFilterModal.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/revenue-configuration/subscriptions/[id]/page.tsx), Image 3)**:
  - Header `< Subscription details` with yellow `Actions` button (dropdown `Edit` & `Delete`).
  - Top overview container: `Basic plan` `#19B725`, green active pill, description, and metadata row.
  - Decoupled toolbar (**Rule 1**): `Subscribers` heading, search input, and `Filter ⌄` button.
  - 4 Stat cards: `Total subscribers` (`6,000`), `Active Subscribers` (`4,000`), `Total Revenue` (`₦2,000,000`), and `Renewal Rate` (`18%`).
  - Subscribers data table with 8 columns and pagination.
  - Standardized Type 1 & 4 filter modal (`Status` checkboxes with `'All'` toggle and `Duration` radios).
  - Continuous vertical dividing border (`borderLeft: 1px solid rgba(255, 255, 255, 0.08)`) for activity history feed.
  - Fully wired `+ New plan`, `View`, `Edit`, and `Delete` actions in [`RevenueConfigurationView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/RevenueConfigurationView.tsx).
- **Booking Details View & Cross-Module Deep-Linking ([`BookingDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/BookingDetailView.tsx), [`BookingsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/BookingsTab.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/bookings/[id]/page.tsx), Image 4)**:
  - Made the `Order ID` column in Bookings table clickable, routing to `/transactions/bookings/[id]`.
  - Section 1 (`Order Information`): `#1234567879` `Picked up` badge; customer (`Aku Cynthia`), rider (`Ahmed Musa`), distance (`30m`), ETA (`13mins`), actual delivery time (`12mins`), and demurrage (`00:00:00`) all navigate to `/users/1?tab=Bookings`.
  - Section 2 (`Location Information`): Underlined pick-up and drop-off locations navigate to `/box-management/MyBox-123456`.
  - Section 3 (`Payment Information`): Underlined `Transaction ID` (`123456`) navigates to `/transactions/123456`.
  - Section 4 (`Tracking Information`): 4-step vertical tracking timeline (`Pick-up confirmed`, `In transit`, `Nearing drop-off`, `Delivered`).
  - Continuous vertical border Activity history feed where underlined entries navigate to `/users/1?tab=Bookings`.
- **Transaction Details View ([`TransactionDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/TransactionDetailView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/[id]/page.tsx), Image 5)**:
  - Header displays `< Transaction details` with yellow `Fund wallet` button.
  - Section 1 (`Transaction Information`): `#1234567879` `Successful` badge; clickable user (`Aku Cynthia`) and booking ID (`123456`) routing to `/users/1?tab=Bookings`.
  - Section 2 (`Payment Information`): Detailed payment fee breakdown and total (`₦2,950`).
  - Continuous vertical border Activity history feed.
- **User Profile Deep-Linking Support ([`UserProfileDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/users/UserProfileDetailView.tsx))**:
  - Added URL search parameter parsing (`?tab=Bookings`) to ensure arriving on user details maintains focus on the requested tab.


### Added - 2026-11-05 (Batch 16: Promotion Management Suite, Decoupled Promotion Details, Dynamic Delete Confirmation Modals, Upward Dropdown Positioning, and App-wide Continuous Dividing Lines)
- **Promotion Creation View & Multi-Level Select Popovers ([`CreatePromotionView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/CreatePromotionView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/revenue-configuration/promotions/new/page.tsx), Figma Images 2 & 3)**:
  - Wired `+ New promo` button in `RevenueConfigurationView` to navigate to `/transactions/revenue-configuration/promotions/new`.
  - Built 2 section container forms: `About promo` (Promo name, Apply to, Start date, End date) and `Promo rules` (Type).
  - Implemented inside-input floating label transitions across all fields, shifting smoothly to the top-left on focus or when holding content.
  - Built custom floating popover dropdowns matching Figma Image 3:
    - `Apply to` popover (Card 1): Multi-select checkbox dropdown with `'All'` toggle, 8 options with square 4px border-radius checkboxes, hairline divider, and bottom action row with `Discard` and vibrant yellow `Save` button with pulsing badge (Rule 3 Type 1 Modal Standard).
    - `Select promo type` popover (Cards 2 & 3): Expandable radio menu featuring `Discount` dropdown (expanding with right-aligned radio options for `Amount (₦)` and `Percent (%)`) and `Disable fees` radio option.
  - Enforced **Rule 5 Form Inactive Button State** on `Create promotion` button (`#352F17` background, `#736B42` text, not-allowed) until required form fields are complete, illuminating vibrant yellow `#F5C842` with black text and `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Edit Promotion View ([`EditPromotionView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/EditPromotionView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/revenue-configuration/promotions/[id]/edit/page.tsx), Image 4)**:
  - Wired `Edit` action on the Promotions table to `/transactions/revenue-configuration/promotions/[id]/edit`.
  - Pre-filled with accurate data matching Image 4: Promo name (`Discount weekend`), Apply to (`Deposit fee, withdrawal fee, box fee commission`), Start date (`Apr 10, 2026`), End date (`Apr 12, 2026`), Type (`Discount`), and dynamic second field `Value (percent)` (`10`).
  - Submit button styled as `Update promotion` with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Promotion Details Page & Filter Modal ([`PromotionDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/PromotionDetailView.tsx), [`PromotionFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/PromotionFilterModal.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/revenue-configuration/promotions/[id]/page.tsx), Image 5)**:
  - Header configured with `< Promotion details` and dynamic header `Actions` dropdown with `Edit` and `Delete` options.
  - Top promotion overview card: Title `No fees weekend`, `#19B725` ID, green active badge (`rgba(25, 183, 37, 0.15)`), metadata chips (`Type: Discount`, `Apply to: Delivery fee | Booking fee | Box fee commission`, `Start date: Aug 02, 2024 | 11:56 AM`, `End date: Aug 02, 2024 | 11:56 AM`), and amber countdown indicator `Ends in 21 days` (`#E5A83B`).
  - Decoupled toolbar (**Rule 1 Table Decoupling Rule**): `Transaction history` heading, search input, and `Filter ⌄` button hanging directly on page background above the table.
  - 5 Stat cards: `Total Transactions` (`6,000`), `Participating Users` (`4,000`), `Total Savings` (`₦2,000,000`), `Revenue Impact` (`1,200,000`), and `Conversion Boost` (`+18%`).
  - Contained transactions table: `Txn ID`, `User`, `Type`, `Date`, `Original amount`, `Promo amount`, `Final amount`, and bottom pagination (`1 - 100 of 5,000,045`).
  - Standardized `PromotionFilterModal` adhering to Type 4 filter modal specifications (440px fixed container height, underline text tabs for `Plan`, `Status`, `Duration`, right-aligned indicators, and Save button with pulsing badge).
  - Right sidebar: Chronological activity history feed separated by a continuous 1px dividing border.
- **Dynamic Delete Confirmation Modal & Success Card ([`DeleteRevenueItemModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/DeleteRevenueItemModal.tsx), Figma Image 1)**:
  - Built unified 2-step modal strictly matching Figma Image 1 (`media_1793899822700_d6504c11.jpg`):
    - **Step 1 (Confirmation Card)**: Title `Delete {itemType}`, solid red circle with white X icon (`#EF4444`), descriptive text `Deleting a {itemType} removes all the data about the {itemType}`, question `Are you sure you want to delete this {itemType}?`, and buttons `Cancel` and red `Delete {itemType}`.
    - **Step 2 (Success Card / Toast)**: Title `{ItemType} deleted`, solid red circle with white X icon, and confirmation message `You successfully deleted this {itemType}` with auto-dismissal.
  - Dynamically inherits the table context: `'revenue rule'`, `'promotion'`, or `'subscription'`.
  - Wired to all three tables in [`RevenueConfigurationView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/RevenueConfigurationView.tsx) and header actions in [`PromotionDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/PromotionDetailView.tsx).
- **Table Action Dropdown Upward Positioning & Rule 9 ([`RevenueConfigurationView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/RevenueConfigurationView.tsx), [`AGENTS.md`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/AGENTS.md))**:
  - Implemented dynamic bottom-row detection across all 3 tables (`index >= items.length - 2`): menus on lower rows open upward with `top: 'auto'`, `bottom: '32px'`, and `zIndex: 50`, preventing dropdowns from clipping or falling behind table containers.
  - Added **Rule 9: Table Action Dropdown Positioning Rule** to [`AGENTS.md`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/AGENTS.md).
- **Users Management Initial State & Sidebar Dropdown Fix ([`UsersManagementView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/users/UsersManagementView.tsx), [`app/(admin)/users/page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/users/page.tsx), [`DashboardSidebar.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardSidebar.tsx))**:
  - Fixed pre-checked user rows on initial page load by resetting `selectedUserIds` to an empty array (`[]`).
  - Fixed sidebar auto-opening the Inventory menu on load by setting initial dropdown toggle state `inventory: false`.
- **App-wide Continuous Running Dividing Lines ([`UserProfileDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/users/UserProfileDetailView.tsx), [`app/(admin)/box-management/[id]/page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/box-management/[id]/page.tsx), [`RevenueRuleDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/RevenueRuleDetailView.tsx), [`PromotionDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/PromotionDetailView.tsx))**:
  - Standardized grid-based layout structure (`display: 'grid'`, `gridTemplateColumns: 'minmax(0, 1fr) ...px'`, `alignItems: 'stretch'`) with `borderLeft: 1px solid rgba(255, 255, 255, 0.08)` and `alignSelf: 'stretch'` on right sidebars, ensuring the 1px vertical border stretches continuously across the full page height and naturally grows with dynamic content.

### Added - 2026-11-05 (Batch 15: Revenue Rule Edit Route & Floating Labels, User Details Actions & Modal Fidelity, Box Details Header Modals & Filter Standardization, and Opaque Inventory Search Dropdowns)
- **Revenue Configuration Edit Rule Page & Floating Labels ([`EditRevenueRuleView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/EditRevenueRuleView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/revenue-configuration/rules/[id]/edit/page.tsx), Images 1 & 2)**:
  - Resolved 404 on `/transactions/revenue-configuration/rules/[id]/edit` by updating route parameters to Next.js 16 compliant `use(params)` promise resolution.
  - Implemented inside-input floating label behavior matching Image 2 across both `EditRevenueRuleView` and `CreateRevenueRuleView`:
    - Labels (`Rule name`, `Apply to`, `Type`, `Value (Percent)` / `Value (Amount)`) reside centered inside the input field as placeholders when empty and unfocused.
    - Upon click/focus or when containing a value, labels smoothly animate and float to the top-left edge inside the container in small text (`11px`, `subtextColor`), with the active value/input cleanly positioned beneath it (`14px`, `textColor`).
    - Pre-filled with accurate values matching Image 2 (`Box usage commission`, `Box usage fee`, `Percent`, `10%`).
    - Submit button styled as `Update rule` equipped with official `<Box2BoxPulsingBadge size={14} inverted={false} />` (Rule 2), enforcing **Rule 5 Form Inactive Button State** when incomplete.
- **User Details Page Header Actions & Natural Scroll Activity Feed ([`UserProfileDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/users/UserProfileDetailView.tsx), [`UserConfirmModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/users/UserConfirmModal.tsx), Figma Image 4)**:
  - Configured dedicated header `Actions` dropdown on `/users/[id]` with contextual options:
    - `Suspend user` equipped with interactive toggle switch (`hasToggle: true`, `isToggled: isUserSuspended`), opening the suspend modal.
    - `Delete user` in danger red (`#EF4444`), opening the delete modal.
  - Updated `UserConfirmModal.tsx` visual fidelity strictly matching Figma Image 4:
    - Suspend modal icon: Solid gold avatar silhouette with dark cross mark in the head (`#F5C842` fill, no enclosing border ring) matching Figma design.
    - Delete modal icon: Solid red circle (`#EF4444`) with clean white cross mark.
    - Muted reddish-brown button state (`#351C1C`) until the magic keyword (`"suspend"` or `"delete"`) is entered, illuminating active red (`#DC2626`) once confirmed.
    - Action confirmation toasts: "User suspended" / "User deleted".
  - Removed internal `overflowY: 'auto'` from the activity history container on the right sidebar, mapping all chronological entries directly on the page so the entire view scrolls together naturally without nested scrollbars.
- **Box Management Details Page Actions, Modals & Filter Standardization ([`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/box-management/[id]/page.tsx), [`BoxBookingsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/box-management/BoxBookingsFilterModal.tsx), Image 5)**:
  - Re-connected header `Actions` dropdown with all 5 contextual box options:
    - `Unlock box` -> opens `UnlockBoxModal`
    - `Make unavailable` (with notification toggle switch) -> opens `MakeUnavailableModal`
    - `Disable box` (with notification toggle switch) -> opens `DisableBoxModal`
    - `Flag box` (with notification toggle switch) -> opens `FlagBoxModal`
    - `Update box` -> opens `UpdateBoxModal`
  - Added thin dividing vertical border line (`borderLeft: 1px solid rgba(255, 255, 255, 0.08)`, `paddingLeft: 24px`, `alignSelf: stretch`) cleanly demarcating the main column from the Owner Info & Deployment History side column from top to bottom.
  - Standardized `BoxBookingsFilterModal` to strict **Type 1 & Type 4 Filter Modal Standards** (Rules 3, 6, & 8):
    - Standard fixed container height `440px` with inner scrollable area (`flex: 1`, `overflowY: 'auto'`).
    - Standard title `Filter` + circular close `(X)` button, 1px horizontal hairline divider.
    - Clean underline text tabs (`Cabinet`, `Usage`, `Type`, `Duration`) with 2px bottom yellow accent bar.
    - Eliminated dark contrast container pills on options (`backgroundColor: 'transparent'`), utilizing right-aligned square checkboxes (`4px` border-radius, `#F5C842` checkmark) and right-aligned circular radios.
    - Full-width bottom action row with neutral dark `Discard` button and vibrant yellow `Save` button with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Inventory Parts Forms Opaque Search Dropdowns ([`PartsSearchDropdown.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartsSearchDropdown.tsx), [`NewPartView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/NewPartView.tsx), [`EditPartView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/EditPartView.tsx), [`EditPartStockView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/EditPartStockView.tsx), [`UpdatePartStockView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/UpdatePartStockView.tsx))**:
  - Eliminated transparent backgrounds on dropdown popovers across all Parts forms (`NewPartView`, `EditPartView`, `EditPartStockView`, `UpdatePartStockView`), replacing them with 100% solid opaque backgrounds (`isLightMode ? '#FFFFFF' : '#141416'`) to prevent seeing through behind the menus.
  - Added title header with circular close `(X)` button and 1px hairline divider.
  - Integrated real-time search input directly beneath header for instant category and supplier filtering.
  - Styled options with clean hover transitions and right-aligned circular radio indicators.

### Added - 2026-11-04 (Batch 14: Admin Details Container Sectioning, Natural Revenue Sidebar Partitioning, New/Edit Rule Forms with Floating Popovers, and Decoupled Revenue Rules Details Page)
- **Admin Management Details View Sectioning ([`AdminDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/AdminDetailView.tsx), Image 1)**:
  - Enclosed the Summary stats section (`Summary` header, daily/weekly/monthly dropdown, and 4 stat cards) within a thin-bordered container card (`borderRadius: 16px`, `border: 1px solid rgba(255, 255, 255, 0.08)`, `padding: 24px`) matching the top profile card.
  - Enclosed the Activity history section underneath within its own thin-bordered container card (`borderRadius: 16px`, `border: 1px solid rgba(255, 255, 255, 0.08)`, `padding: 24px`), eliminating uncontained items.
- **Revenue Configuration Right Sidebar & Centered Activity Page ([`RevenueConfigurationView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/RevenueConfigurationView.tsx), [`ActivityHistoryView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/ActivityHistoryView.tsx), Image 2)**:
  - Divided the main screen into a natural 3-column layout where the right column is partitioned by a continuous 1px border line from top to bottom (`borderLeft: 1px solid ${borderColor}`, `paddingLeft: 28px`), completely removing the wrapping card container around activity history items.
  - Converted the `Activity history / See more` header row into an interactive clickable button row with hover feedback to navigate to `/transactions/revenue-configuration/activity`.
  - Centralized the full activity history container on `/transactions/revenue-configuration/activity` with `maxWidth: 780px` and `margin: 0 auto`, matching the users activity history page standard.
- **New Revenue Rule Form Page ([`CreateRevenueRuleView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/CreateRevenueRuleView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/revenue-configuration/rules/new/page.tsx), Images 3 & 4)**:
  - Wired `+ New rule` yellow button with pulsing badge to navigate to `/transactions/revenue-configuration/rules/new`.
  - Header displays `< New rule` (configured in `DashboardShell.tsx`).
  - Container card titled `About rule` with 2-column input fields: `Rule name`, `Apply to` selector, `Type` selector, and `Value`.
  - Implemented floating selector popovers anchored directly over the field clicked:
    - `Apply to` popover: Title `Apply to` + circular close `(X)`, hairline divider, right-aligned circular radio indicators (`Box usage fee`, `Delivery fee`, `Deposit amount`, `Withdrawal amount`).
    - `Select type` popover: Title `Select type` + circular close `(X)`, hairline divider, right-aligned circular radio indicators (`Fixed amount`, `Percentage`).
  - Form submit button `Create rule`: Strictly enforces **Rule 5 Form Inactive Button State** (`#352F17` background, `#736B42` text, not-allowed, no badge) until all required fields are filled, then illuminates in vibrant yellow `#F5C842` with black text and `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Edit Revenue Rule Page ([`EditRevenueRuleView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/EditRevenueRuleView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/revenue-configuration/rules/[id]/edit/page.tsx))**:
  - Wired `Edit` action on the Revenue rules table three-dot menu to `/transactions/revenue-configuration/rules/[id]/edit`.
  - Pre-filled with rule values (`Box fee commission`, `Box usage fee`, `Fixed amount`, `200`) and submit button `Save changes` with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
  - Header configured with `< Edit rule`.
- **Revenue Rules Details View ([`RevenueRuleDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/RevenueRuleDetailView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/revenue-configuration/rules/[id]/page.tsx), Image 5)**:
  - Wired `View` action on the Revenue rules table three-dot menu to `/transactions/revenue-configuration/rules/[id]`.
  - Header configured with `< Revenue rules details` and yellow `Actions` button.
  - Two-column layout with vertical 1px dividing border line (`borderLeft: 1px solid ${borderColor}`, `paddingLeft: 24px`) separating main column from the right Activity history feed (`Rule updated`, `Rule created`).
  - Top detailed info container: `Booking commission` `#198725` `Active` green badge, subtitle description, and inline metadata chips (`Apply To: Box usage fee`, `Fee Type: Percentage`, `Value: 10%`).
  - Decoupled Table & Stats (Rule 1 Table Decoupling):
    - Toolbar with `Transaction history` title, search input, and `Filter ⌄` button hanging cleanly ABOVE the stat cards and table directly on the page background.
    - 4 Summary stat cards: `Total Transactions Affected` (80,000), `Revenue Generated` (₦500,000,000), `Average Fee Per Transaction` (₦20), `Contribution to platform revenue` (35%).
    - Standalone table card container: Columns `Txn ID`, `User`, `Base Amount`, `Adjustment`, `Final Amount`, `Date`, with pagination `1 - 100 of 5,000,045`.
  - Standardized Type 4 Tabbed Filter Modal (Rule 3 & 8):
    - Fixed container height 440px with inner scrollable area.
    - `User` tab: Checkboxes for `All`, `Customer`, `Rider`, `Box owner` with right-aligned square checkboxes.
    - `Duration` tab: Radio buttons for `Today`, `Last 7 days`, `Last 30 days`, `Last 60 days`, `Custom` with right-aligned circular radios.
    - Action buttons: `Discard` + vibrant yellow `Save` button with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **DashboardShell Route Mapping ([`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx))**:
  - Added header titles, back button navigation, and Action button logic for all revenue rule subroutes.
- **Dashboard Overview Right Sidebar Divider ([`RightSidebar.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/RightSidebar.tsx), Image 1)**:
  - Added clean explicit border dividers (`borderTop: 1px solid rgba(255, 255, 255, 0.12)`) separating the message sections (`Reports`, `Flag triggers`, `New bookings`, `Active deliveries`) without modifying other features.
- **User Profile Detail View Fidelity Update ([`UserProfileDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/users/UserProfileDetailView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/users/[id]/page.tsx), Figma Image 2)**:
  - Topmost metadata section updated to match Figma Image 2:
    - User type updated to `Customer`.
    - Replaced `Last ride` with `Last booking: Aug 02, 2024 | 11:56 AM`.
    - Replaced `Box owned: 5` with `Default address: A5 4567 MyBox locker 232TE6`.
  - Right sidebar activity history section decoupled from container wrapping into a dedicated border-separated section (`borderLeft: 1px solid rgba(255, 255, 255, 0.08)`).
  - Wired entire `Activity history / See more` header row as a clickable action button triggering activity navigation.
  - Restricted coloured left border lines purely to messages containing `"report"` (`Cleanliness report` green, `Theft report` red); all other activity entries (`#BK-123456`, `Booked partition`, `Collected package`, `Wallet deposit`) render borderless.
  - Added the second day history feed (`June 02, 2025`) matching Figma Image 2.
  - Eliminated duplicate code in `/users/[id]/page.tsx` by directly delegating to `UserProfileDetailView`.
- **Activity History Dedicated Page & Duration Modal ([`ActivityHistoryPageView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/users/ActivityHistoryPageView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/users/[id]/activity/page.tsx), Figma Image 4)**:
  - Encased activity history feed within a centered container card (`maxWidth: 780px`, `margin: 0 auto`, `borderRadius: 16px`, `border: 1px solid rgba(255, 255, 255, 0.08)`) matching Figma Image 4.
  - Category tabs (`All`, `Booking`, `Wallet`, `Rewards`, `Referrals`, `Reports`) rendered cleanly with active yellow color `#F5C842` and clean spacing without dividing hairline.
  - Implemented standardized **Type 1 Duration Filter Modal** (`Filtered duration`) featuring circular close `(X)` button, hairline divider, right-aligned square checkboxes with `All` option, and bottom `Discard` + yellow `Save` button with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **App-Wide Opaque Dropdown Menus Fix**:
  - Replaced transparent `cardBg` with solid opaque backgrounds (`isLightMode ? '#FFFFFF' : '#1C1C20'`) on floating dropdown menus across:
    - [`OrdersView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/OrdersView.tsx)
    - [`InventoryLogView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/log/InventoryLogView.tsx)
    - [`InventoryAccessoriesView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/InventoryAccessoriesView.tsx)
    - [`InventoryBoxesView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryBoxesView.tsx)
    - [`InventoryPartsView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/InventoryPartsView.tsx)
    - [`box-management/page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/box-management/page.tsx)
    - [`PointUsageView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/PointUsageView.tsx)

### Added - 2026-10-30 (Batch 12: Subscriptions & Hardware Sales Tabs, Filter Modals, Revenue Configuration Page with 3 Decoupled Tables, and Unified Activity History Page)
- **Subscriptions Tab ([`SubscriptionsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/SubscriptionsTab.tsx), Figma Image 1)**:
  - Implemented 5 key subscription summary stat cards floating above the table: `Total Subscription Revenue` (₦80,000, +12% today), `Active Subscriptions` (7,935, +12% today), `Churn rate` (72%, +2% today), `Retention rate` (28%, +2% today), and `Subscription renewal rate` (78%, +2% today).
  - Built subscriptions table with decoupled search & filter toolbar containing columns: `Subscription ID`, `Customer` (with avatar photo, name, phone, email), `Plan` (7 days, 1 month, 3 months), `Amount` (₦300,000,000.000), `Start date`, `End date`, `Status` (Active green pill, Inactive neutral pill), and `Action` (vibrant yellow `View` button).
- **Subscriptions Filter Modal ([`SubscriptionsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/modals/SubscriptionsFilterModal.tsx), Figma Image 1)**:
  - Standardized Type 1 & 4 modal layout with fixed `height: 440px` and scrollable inner area.
  - 3 clean underline text tabs:
    1. `Status`: `All`, `Active`, `Inactive` (square checkboxes with 4px border radius, yellow checkmarks, right-aligned).
    2. `Plan`: `All`, `7 days`, `1 month`, `3 months`, `6 months`, `12 months` (right-aligned checkboxes).
    3. `Duration`: `Today`, `Last 7 days`, `Last 30 days`, `Last 60 days`, `Custom` (right-aligned circular radios).
  - Full-width bottom action row with neutral dark `Discard` button and vibrant yellow `Save` button equipped with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Hardware Sales Tab ([`HardwareSalesTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/HardwareSalesTab.tsx), Figma Image 2)**:
  - Implemented 5 hardware sales summary cards: `Total Box Sales` (₦80,000, +12% today), `Total Accessories sale` (7,935, +12% today), `Avg sales value` (₦2,050, +4% today), `Total Box Sold` (72, +2% today), and `Total Accessories Sold` (28, +2% today).
  - Built hardware sales table with decoupled toolbar and columns: `Order ID`, `User` (avatar photo, name, phone, email), `Item summary` (e.g. Box (2), Battery (1)), `Total qty`, `Total amount`, `Amount paid`, `Payment status` (Paid green badge, Partially paid amber badge), and `Date`.
- **Hardware Sales Filter Modal ([`HardwareSalesFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/modals/HardwareSalesFilterModal.tsx), Figma Image 2)**:
  - Standardized modal with 2 tabs:
    1. `Status`: `All`, `Paid`, `Partially paid` (right-aligned checkboxes).
    2. `Duration`: `Today`, `Last 7 days`, `Last 30 days`, `Last 60 days` (right-aligned circular radios).
  - Equipped with `Discard` and yellow `Save` button with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Revenue Configuration Page ([`RevenueConfigurationView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/RevenueConfigurationView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/revenue-configuration/page.tsx), Figma Images 3 & 4)**:
  - Responsive two-column layout matching design:
    - Left column with 3 decoupled tables adhering strictly to Table Decoupling Rule 1:
      1. `Revenue rules`: Title + `+ New rule` yellow button with pulsing badge, columns: `Rule name`, `Applies to`, `Type`, `Value`, `Status` (interactive toggle switch), `Action` (three dots `...` dropdown with `View`, `Edit`, and `Delete`).
      2. `Promotions`: Title + `+ New promo` yellow button with pulsing badge, columns: `Promo name`, `Duration`, `Applies to`, `Type`, `Value`, `Status` (toggle switch), `Action` (three dots `...` dropdown with `View`, `Edit`, and `Delete`).
      3. `Subscriptions`: Title + `+ New plan` yellow button with pulsing badge, columns: `Subscription name`, `Duration`, `Amount`, `Subscribers`, `Revenue`, `Status` (toggle switch), `Action` (three dots `...` dropdown with `View`, `Edit`, and `Delete`).
    - Right column with `Activity history` feed preview grouped by date (`June 03, 2025` and `June 02, 2025`) and a clickable `See more` navigation button.
- **Activity History Dedicated Page ([`ActivityHistoryView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/revenue/ActivityHistoryView.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/transactions/revenue-configuration/activity/page.tsx), Figma Image 5)**:
  - Single unified container holding the whole activity feed strictly separated by date only with zero extra container wrapping.
  - Underline category tabs at the top: `All`, `Revenue rule`, `Promotion`, `Subscription`, alongside a `Duration` dropdown filter.
  - Chronological activity entries showing title, subtitle, author, timestamp, and role pills (`Admin` / `Auto`).
- **Dashboard Shell & Navigation Integration ([`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx))**:
  - Wired top header `Revenue configuration` button with `Box2BoxPulsingBadge` on `/transactions` to route directly to `/transactions/revenue-configuration`.
  - Configured breadcrumb titles (`< Revenue configuration`, `< Activity history`), back button triggers, and header action visibility.

### Added - 2026-10-29 (Batch 11: 6-Card Horizontal Charts Suite, Battery Health Half-Pie Gauge, Box Distribution City Paging, Modal Popups, Slidable Stats Trailing Spacing, Right Sidebar Clean Spacing, and Sidebar Active Theme)
- **Charts Section Visibility & Full 6-Card Suite ([`ChartsSection.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/ChartsSection.tsx))**:
  - Resolved the collapsed chart section issue by assigning explicit `flexShrink: 0`, `height: '270px'`, and `minHeight: '270px'`, preventing flexbox auto-compression inside `<main>`.
  - Expanded from 3 to all **6 charts** in a horizontal draggable track matching Figma Images 2–4:
    1. `UserDistributionCard`
    2. `UserGrowthCard`
    3. `RevenueCard`
    4. `DeliveryVolumeCard`
    5. `BoxDistributionCard`
    6. `BatteryHealthCard`
  - Added trailing breathing room spacer (`16px`) so the rightmost card stops cleanly away from the edge when scrolled horizontally.
- **Delivery Volume Line Graph ([`DeliveryVolumeCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/charts/DeliveryVolumeCard.tsx), Figma Image 2)**:
  - Built cubic bezier spline curve for 200,000,000 parcels delivered with golden yellow gradient fill, key milestone circular markers, `Mon` through `Sun` day axis, vertical Y-axis line with values from `90M` down to `0`, and functional `Daily / Weekly / Monthly` dropdown.
- **Box Distribution Dual Bar Chart with City Paging ([`BoxDistributionCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/charts/BoxDistributionCard.tsx), Figma Images 3 & 4)**:
  - Implemented dual bar chart with active yellow bars and inactive white/grey bars across 200 Cities.
  - Interactive `<` and `>` chevron buttons switch seamlessly between Page 1 cities (`Lag`, `Abj`, `Phc`, `Kan`, `Enu`, `Iba`, `Ben`, `Kad`, `Jos`, `Uyo`, `War`, `Cal`) and Page 2 cities (`Mai`, `Abe`, `Aku`, `Awa`, `Mak`, `Bau`, `Sok`, `Yol`, `Ada`, `Min`, `Dut`, `Jal`).
  - Added dotted horizontal grid lines for `1M`, `800K`, `600K`, `400K`, `200K`, `0` and a functional `Daily / Weekly / Monthly` dropdown.
- **Battery Health 5-Color Half-Pie Gauge ([`BatteryHealthCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/charts/BatteryHealthCard.tsx), Figma Images 3 & 4)**:
  - Modeled 180° semi-circular gauge with 5 distinct segments matching Figma:
    - 25% Medium Gold Yellow (`#D4A72C`) - Excellent
    - 25% Bright Vibrant Yellow (`#F5C842`) - Good
    - 15% Purple/Violet (`#A855F7`) - Fair
    - 25% Orange (`#F97316`) - Poor
    - 10% Red (`#EF4444`) - Critical
  - Centered all percentage numbers directly inside the colored arc segments.
  - Implemented two-line centered legend and top-right info button `(!)` triggering the `BatteryHealthModal`.
- **Interactive Modals Suite ([`UserDistributionModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/modals/UserDistributionModal.tsx), [`BatteryHealthModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/modals/BatteryHealthModal.tsx), [`LogoutModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/modals/LogoutModal.tsx), Figma Image 5)**:
  - `UserDistributionModal`: Features vibrant yellow team/users icon (`#F5C842`) and descriptive text.
  - `BatteryHealthModal`: Features vibrant yellow battery graphic (`#F5C842`) and descriptive text explaining Good, Low, and Critical status.
  - `LogoutModal`: Features yellow exit door graphic with white outgoing arrow, prompt question, neutral white `Cancel` button, and red `Log out` button.
  - Modals configured with `zIndex: 9999` and `backdropFilter: blur(4px)`.
- **Slidable Stats Trailing Spacing Fix ([`SlidableStats.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/SlidableStats.tsx))**:
  - Added trailing spacer element (`width: '12px', gridRow: '1 / -1'`) so that when the stat card track is scrolled to the far right, the 4th cards (`Total Units` & `On-time SLA`) retain their clean 22px margin from the container edge, while preserving edge-to-edge flow during scroll.
- **Right Sidebar Clean Spacing ([`RightSidebar.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/RightSidebar.tsx))**:
  - Removed item-level dividing borders from `New bookings` and `Active deliveries` entries.
  - Centered section dividers with generous margin (`margin: '24px 0'`) to give clean breathing room between feeds without visual clutter.
- **Left Sidebar Active State Styling & Modal Trigger ([`DashboardSidebar.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardSidebar.tsx))**:
  - Updated active navigation item text color and icon color to `var(--Text-primary, #DEC91B)`.
  - Updated active background to `var(--admin-selected-menu, #F7DF1E33)` (transparent yellow tint instead of solid opaque yellow).
  - Wired the red `Logout` button to open the `LogoutModal` instead of an immediate route push.

### Added - 2026-10-28 (Batch 10: 100% Figma Dashboard Overview Polish, Right Sidebar Realignment, Table Structure Rule Bend, and Navigation Chevron Decoupling)
- **Left Navigation Chevron Toggle Decoupling ([`DashboardSidebar.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardSidebar.tsx))**:
  - Decoupled submenu expansion chevron icon from row navigation. Clicking specifically the chevron toggles open/close state without navigating or leaving the current screen (`e.stopPropagation()`).
  - Clicking anywhere else on the row navigates to the first sub-item / parent default route (`/inventory` for Inventory, `/rewards` for Rewards, etc.) and auto-expands the dropdown.
- **Overview Stat Cards 4th-Card Peek Layout ([`SlidableStats.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/SlidableStats.tsx))**:
  - Adjusted `gridAutoColumns` to `clamp(124px, calc((100% - 66px) / 3.25), 150px)` and card padding to `12px 12px`, ensuring exactly 3 cards are fully visible while the 4th card peeks out slightly at the right edge across screen widths.
- **Charts Section Drag & Layout Stabilization ([`ChartsSection.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/ChartsSection.tsx))**:
  - Removed full-bleed negative margins that caused chart overlap or vertical shifting when scrolling downward.
  - Set `overflowY: 'hidden'` and constrained drag interactions purely to the horizontal axis (`scrollLeft`) so cards stay firmly positioned without creeping under the stats container.
- **User Distribution Half-Pie Chart ([`UserDistributionCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/charts/UserDistributionCard.tsx))**:
  - Replaced incorrect green/teal color with 3 harmonious shades of yellow (`#F5C842` vibrant yellow, `#D49A15` warm medium gold, `#85580A` deep amber bronze) matching Figma Image 1.
  - Centered rating percentage labels (`50%`, `25%`, `25%`) precisely inside their respective arc segments.
  - Expanded card height and surrounding padding to `260px` with generous internal spacing.
- **User Growth Line Graph ([`UserGrowthCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/charts/UserGrowthCard.tsx))**:
  - Added explicit vertical Y-axis line indicating where values read from.
  - Expanded SVG height and added generous bottom breathing room so month labels (`Jan` through `Dec`) do not sit directly on the card's bottom edge.
- **Revenue Bar Chart Suite ([`RevenueCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/charts/RevenueCard.tsx))**:
  - Extended chart to full 7-day week from `Mon` through `Sun` (resolving truncated 5-day issue).
  - Added horizontal dotted grid lines (`strokeDasharray="2 3"`) across all Y-ticks (`1B`, `800M`, `600M`, `400M`, `200M`, `0`) and added vertical Y-axis line.
  - Formatted bars with rounded tops (`rx="3"`) in vibrant yellow `#F5C842`.
- **Quick Actions Styling & Route Links ([`QuickActions.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/QuickActions.tsx), [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/dashboard/page.tsx))**:
  - Replaced glowing yellow icon containers with neutral dark gray rounded containers (`#1C1C20`) and muted light gray icons (`#9CA3AF`).
  - Updated icons to match Figma (Storefront for `Inventory`, Play square for `Tutorials`).
  - Wired routes: `User Management` -> `/users`, `Box management` -> `/box-management`, `Inventory` -> `/inventory`, `Transactions` -> `/transactions`.
- **Dashboard Tables Rule Bend & Column Realignment ([`DashboardTables.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardTables.tsx), [`dashboardMockData.ts`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/lib/dashboardMockData.ts), [`dashboard.ts`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/types/dashboard.ts))**:
  - Placed table titles and `See more` links directly inside the top header row of the table container cards as giant clickable action buttons navigating to `/users`, `/box-management`, and `/inventory`.
  - **New users update**: User names underlined, stacked with phone number and email address; location in bright light white; date joined paired with time stamp.
  - **Recent Box update**: Battery health values enclosed within badge-like cards of matching colors (`Excellent`, `Good`, `Fair`, `Poor`, `Critical`).
  - **Recent inventory update**: Column renamed to `Stock` featuring item thumbnail images (`/image/box1.png`, etc.) alongside item name and description.
- **Right Sidebar Activity Feeds ([`RightSidebar.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/RightSidebar.tsx))**:
  - Replaced placeholder emoji with official SVG assets (`package-report.svg`, `cleanliness-report.svg`, `theft-report.svg`, `payment-report.svg`) from `/public/image/`.
  - Made section dates bold and prominent (`June 05, 2025`).
  - Removed underline from `Disable box` yellow action text in Flag triggers.
  - Removed left color borders and colored status text from `New bookings` and `Active deliveries` (colourless presentation matching Figma).
  - Wired `New bookings` and `Active Deliveries` header rows to `/transactions`.

### Added - 2026-10-21 (Batch 9: Zero Extra Contrast & Table Decoupling App-wide Overhaul, Rule 8 Fixed-Height Modal Sizing Standard, Tabbed Location Modal with Cascading Filters, Admin Avatar Update, Transactions Component Modularization & Full Tabs Suite)
- **Rulebook Update: Rule 8 Standard Modal Sizing & Right-Aligned Controls ([`AGENTS.md`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/AGENTS.md) & [`.agents/rules/box2box-rules.md`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/.agents/rules/box2box-rules.md))**:
  - Enforced fixed container height (`height: 440px`) across all tabbed modals so modal dimensions remain perfectly stable without jumping or resizing when switching between tabs with differing item counts.
  - Mandated far right alignment for checkboxes and radio indicators (`display: flex; align-items: center; justify-content: space-between`) with text labels on the left.
- **Rule 6 (Zero Extra Contrast) & Rule 1 (Table Decoupling) App-Wide Overhaul**:
  - **Dashboard Overview ([`SlidableStats.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/SlidableStats.tsx), [`HeatMapCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/HeatMapCard.tsx), [`UserDistributionCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/UserDistributionCard.tsx), [`UserGrowthCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/UserGrowthCard.tsx), [`RevenueCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/RevenueCard.tsx), [`QuickActions.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/QuickActions.tsx))**:
    - Replaced elevated dark gray / lighter black fills (`#161619`, `#1A1A1E`, `#1E1E22`) with `transparent` and natural deep black (`#0D0D0E`), demarcated using subtle 1px border lines (`rgba(255, 255, 255, 0.08)`).
    - Removed dark box-shadows.
  - **Dashboard Tables Decoupling ([`DashboardTables.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardTables.tsx))**:
    - Decoupled `New users update`, `Recent Box update`, and `Recent inventory update` titles and `See more` buttons cleanly above their table card containers directly on the page background.
    - Set table card containers to `transparent` background in dark mode.
- **Multi-Purpose Tabbed Location Modal ([`SelectLocationModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/modals/SelectLocationModal.tsx), Figma Image 2)**:
  - Rebuilt modal with header `Select location`, circular close button, search input, and inline breadcrumb tabs `Country / State / City` highlighting active yellow (`#F5C842`).
  - Implemented cascading location filtering: selecting a Country filters available States; selecting a State filters available Cities.
  - Added right-aligned circular radio indicators.
  - Integrated with [`CreateBranchView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/CreateBranchView.tsx) and [`EditBranchView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/EditBranchView.tsx).
- **Admin Detail Avatar Asset Replacement ([`AdminDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/AdminDetailView.tsx))**:
  - Replaced temporary `AC` initials avatar with the official `/image/admin-mgt.svg` asset from the `public/image/` directory.
- **Top Header Toolbar Alignment ([`DashboardHeader.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardHeader.tsx))**:
  - Repositioned `headerExtra` (e.g. `Revenue configuration` button) to the right-hand header toolbar directly before the search input instead of being grouped with the screen title.
- **Transactions Component Modularization & Table Tabs Extension ([`src/components/transactions/`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/))**:
  - Split monolithic transactions view into focused modular subcomponents:
    - [`TransactionCharts.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/TransactionCharts.tsx): Built with a true solid 3-color pie chart (no donut hole), curved bar chart with prominent semi-circle top curves, wavy golden gradient revenue trend, and 180° gauge chart.
    - [`TransactionStatsCards.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/TransactionStatsCards.tsx): 8 edge-to-edge draggable summary cards.
    - Modular tab components under `tabs/`:
      - [`BookingsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/BookingsTab.tsx): 5 summary cards + Bookings table.
      - [`EarningsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/EarningsTab.tsx): 5 summary cards (`Total Earnings`, `Avg Earnings Value`, `Rider Earnings: 70%`, `Box Owner Earnings: 28%`, `Earnings growth: 28%`) + Earnings table with yellow `View` action (Figma Image 3).
      - [`DepositsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/DepositsTab.tsx): 6 summary cards (`Total Deposits`, `Deposit Transactions`, `Avg Deposit Value`, `Card funding: 70%`, `Bank transfer: 28%`, `Earning transfer: 2%`) + Deposits table without action column (Figma Image 4).
      - [`WithdrawalsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/tabs/WithdrawalsTab.tsx): 5 summary cards (`Total Withdrawals value`, `Withdrawal Requests`, `Avg withdrawal value`, `Pending Withdrawals value: 72,000`, `Pending Withdrawals: 28`) + Withdrawals table without action column (Figma Image 5).
    - Modular filter modals under `modals/`:
      - [`BookingsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/modals/BookingsFilterModal.tsx): Fixed 440px height, right-aligned checkboxes/radios (`Status`, `Type`, `Duration`).
      - [`EarningsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/modals/EarningsFilterModal.tsx): Fixed 440px height, right-aligned checkboxes/radios (`Status`, `Type`, `Amount`, `Duration`).
      - [`DepositsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/modals/DepositsFilterModal.tsx): Fixed 440px height, right-aligned checkboxes/radios (`Status`, `Method`, `User type`, `Duration`).
      - [`WithdrawalsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/modals/WithdrawalsFilterModal.tsx): Fixed 440px height, right-aligned checkboxes/radios (`Status`, `User type`, `Duration`).
    - [`TransactionsView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/TransactionsView.tsx): Orchestrates the top charts, edge-to-edge cards, decoupled toolbar, active tab views, and modal invocations.

### Added - 2026-10-21 (Batch 8: Rule 7 Edge-to-Edge Standard, Branch Creation & Edit Flows, Location Modal, Admin Detail View, Toggle Switch in Admin Menu, Platform Transactions Suite)
- **Rulebook Update: Edge-to-Edge Scrolling Standard ([`AGENTS.md`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/AGENTS.md) & [`.agents/rules/box2box-rules.md`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/.agents/rules/box2box-rules.md))**:
  - Added Rule 7 prohibiting wrapping horizontal scrolling or draggable tracks in parent card containers or border boxes. Tracks float directly on page background with edge-to-edge negative margins and padding to touch screen bounds cleanly.
- **Redundant Legacy Folder Deletion**:
  - Permanently removed `src/components/dashboard/box/` to ensure `src/components/box-management/` remains the single canonical source of truth for all box operations.
- **Branch Creation View ([`CreateBranchView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/CreateBranchView.tsx) & `/admin-mgt/branches/new`, Figma Image 1)**:
  - Built `About branch` form card adhering to Rule 6 (Zero Extra Contrast).
  - Form fields: `Branch name`, `Address`, `Country`, `State`, `City`.
  - Implemented Rule 5 Form Inactive State: `Save & Exit` remains muted until all fields are filled, then turns vibrant yellow (`#F5C842`) with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
  - Secondary `Save & Continue` action button.
- **Multi-Purpose Location Modal ([`SelectLocationModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/modals/SelectLocationModal.tsx), Figma Image 2)**:
  - Versatile modal supporting `country` (Nigeria 🇳🇬), `state`, and `city` selection with search and circular radio selection.
- **Branch Edit View ([`EditBranchView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/EditBranchView.tsx) & `/admin-mgt/branches/[id]/edit`, Figma Image 3)**:
  - Pre-filled with exact Figma values: `Awka warehouse`, `13 Ziks avenue. Awka`, `Nigeria`, `Anambra`, `Awka`.
  - Single vibrant yellow `Update branch` button equipped with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Admin Detail View ([`AdminDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/AdminDetailView.tsx) & `/admin-mgt/[id]`, Figma Image 4)**:
  - Header with back arrow `<` and yellow `Action` button equipped with pulsing badge.
  - Profile card: avatar with green status indicator, name `Aku Cynthia`, `Active` status pill, and metadata grid (`Email`, `Phone`, `Permissions: Inventory | Admin | Support`, `Branches: Awka | Lagos | Onitsha`, `Joined`, `Added by: Constance Ibekwe`, `Last active`).
  - `Summary` section with 4 stat cards (`Active duration: 4hrs`, `Total actions: 94`, `Admin impact: 20%`, `Inventory impact: 45%`, dropdown `Daily ▾`).
  - `Activity history` timeline with grouped dates.
  - Right `Session log` panel separated by a thin 1px vertical border line.
- **Admin Action Menu Updates ([`AdminManagementView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/AdminManagementView.tsx))**:
  - Added mini toggle switch in `Disable`/`Enable` action menu option.
  - Connected `New branch` button to `/admin-mgt/branches/new`.
  - Connected `View` option in admin row action menu to `/admin-mgt/[id]`.
  - Connected `Edit` option in branch row action menu to `/admin-mgt/branches/[id]/edit`.
- **Platform Transactions Suite ([`TransactionsView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/TransactionsView.tsx) & `/transactions`, Figma Image 5)**:
  - Top header with `Transactions` title and yellow `Revenue configuration` button with pulsing badge.
  - Top description: `Platform Transactions` / `Track all financial activity and configure revenue` with `This week ▾` filter dropdown.
  - 4 Detailed Charts:
    1. `Revenue trend` (Line graph with smooth wavy bezier curve and golden gradient area).
    2. `Revenue breakdown` (Circular 3-color donut: 42% Booking, 38% Subscription, 20% Box sales).
    3. `Deposit vs Withdrawals` (Dual-color bar chart with prominent semi-circle curved top tips and Wed net tooltip).
    4. `Box usage revenue` (180° half-pie gauge: 75% Storage, 25% B2B Delivery).
  - 8 Edge-to-Edge Draggable Stat Cards floating directly on page background (`Total revenue`, `Total box sales`, `Total storage revenue`, `Total B2B delivery revenue`, `Total withdrawals`, `Total earnings`, `Total deposits: ₦1,020 (+4% today)`, `Total subscriptions: 72,000 (2% today)`).
  - Decoupled table toolbar with 6 tabs (`Bookings`, `Earnings`, `Deposits`, `Withdrawals`, `Subscriptions`, `Hardware sales`), search, and `Filter ▾` button.
  - 5 Summary Stat Cards for Bookings.
  - Bookings Table Container with natural background, subtle 1px border, customer avatars, locker links, and status pills.
  - Built [`TransactionFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/transactions/TransactionFilterModal.tsx) adhering to Rule 3 Type 4 Tabbed Filter standard (`Status`, `Type`, `Duration`).
- **Dashboard Shell & Header Updates ([`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx), [`DashboardHeader.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardHeader.tsx))**:
  - Added `headerExtra` prop to `DashboardHeader` to mount top action buttons directly beside screen titles.
  - Mapped titles and back routes for `/admin-mgt/branches/new`, `/admin-mgt/branches/[id]/edit`, `/admin-mgt/[id]`, and `/transactions`.

### Added - 2026-10-21 (Batch 7: Point Usage Full-Height Sidebar Layout, New & Edit Admin Views, Role & Branch Modals, Box Management Audit)
- **Point Usage Full-Height Sidebar Layout Realignment ([`PointUsageView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/PointUsageView.tsx), Figma Image 2)**:
  - Restructured layout into a two-column flex arrangement matching Figma Image 2.
  - The main left column encloses the header, `Redemption configuration` card, `Usage Analytics` (stat cards), and the decoupled tables (`Usage breakdown` / `History`).
  - Moved `Activity history` into a right sidebar panel separated by a thin 1px vertical border line (`borderLeft: 1px solid ${borderColor}`, `paddingLeft: 24px`, `alignSelf: stretch`) running continuously from top to bottom, scrolling naturally alongside the main column content.
- **New Admin View ([`CreateAdminView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/CreateAdminView.tsx) & `/admin-mgt/new`, Figma Image 1)**:
  - Header with back arrow `< New Admin` returning to `/admin-mgt`.
  - `About admin` card adhering strictly to Zero Extra Contrast Rule.
  - Form fields: `Full name`, `Email address`, `Phone number`, `Permissions`, `Branch`.
  - Inactive button state for `Save & Exit` until required fields and modal selections are filled.
  - Active state turns `Save & Exit` vibrant yellow with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Edit Admin View ([`EditAdminView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/EditAdminView.tsx) & `/admin-mgt/[id]/edit`, Figma Image 5)**:
  - Header with back arrow `< Edit Admin` returning to `/admin-mgt`.
  - Pre-filled with exact Figma values (`John Ejioffor`, `johnejioffor@box2box.com`, `08156234568`, `Support`, `Lagos, Abuja, Owerri`).
  - Single yellow action button: **`Update admin`** equipped with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Role & Branch Selection Modals ([`SelectRoleModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/modals/SelectRoleModal.tsx) & [`SelectBranchModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/modals/SelectBranchModal.tsx), Figma Image 4)**:
  - Real-time search filter input with magnifying glass icon.
  - Checkbox selection list with 4px border radius and vibrant yellow check indicators (`Customer support`, `Warehouse manager`, etc., and branch locations).
  - Bottom action buttons: `Discard` and yellow `Save` with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Admin Management Navigation & Routing ([`AdminManagementView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/AdminManagementView.tsx) & [`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx))**:
  - Connected `New admin` button to `/admin-mgt/new`.
  - Connected `Edit` option in table row action menu to `/admin-mgt/[id]/edit`.
  - Configured `DashboardShell.tsx` to handle `New Admin` and `Edit Admin` titles and back navigation.
- **Box Management Component Audit**:
  - Audited `src/components/dashboard/box/` vs `src/components/box-management/`. Verified that all active application routes (`/box-management` and `/box-management/[id]`) already exclusively import and run from `src/components/box-management/`, confirming proper modular isolation.

### Added - 2026-10-20 (Batch 6: Creation & Edit Dividing Borders, Zero Extra Contrast Rule, Point Usage Hub, Admin Management Suite)
- **Thin Vertical Dividing Border in Creation/Edit Pages ([`CreateBadgeView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/CreateBadgeView.tsx), [`EditBadgeView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/EditBadgeView.tsx), [`CreatePointRuleView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/CreatePointRuleView.tsx), [`EditPointRuleView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/EditPointRuleView.tsx))**:
  - Implemented a clean, subtle 1px border line (`borderLeft: 1px solid ${borderColor}`, `paddingLeft: 24px`, `alignSelf: stretch`) separating the left form column from the right summary panel (`Badge summary` / `Rule summary`) across all four creation and edit views.
- **Rulebook Update: Zero Extra Contrast & Natural Background Rule ([`AGENTS.md`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/AGENTS.md) & [`.agents/rules/box2box-rules.md`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/.agents/rules/box2box-rules.md))**:
  - Formalized Rule 6 prohibiting elevated gray cards, lighter black fills, and extra texture/contrast on dark mode cards, containers, sections, forms, and inputs. Preserves natural deep background with subtle 1px borders.
- **Point Usage Hub ([`PointUsageView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/PointUsageView.tsx) & `/rewards/point-usage`, Figma Images 1 & 2)**:
  - Top `Redemption configuration` card: on/off status toggle switch, `How many points equal ₦1` numeric input (`1Bpts = ₦1`), and `Where can points be used` input.
  - Built [`SelectFeeModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/modals/SelectFeeModal.tsx): Type 1 Selection Modal with checkboxes (`All`, `Box usage fee`, `Delivery fee`, `Deposit fee`, `Withdrawal fee`), `Discard` button, and yellow `Save` button with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
  - Right `Activity history` timeline with exact Figma entries and timestamps.
  - `Usage Analytics` section with 5 stat cards (`Total Points Redeemed`, `Redeemed Points Value`, `Total Unredeemed Points`, `Unredeemed Points Value`, `Transactions Using Points`) and `This week ▾` pill.
  - Decoupled tables obeying Table Decoupling Rule:
    - Tab 1: `Usage breakdown` (Columns: `Fee type`, `Total points used`, `Naira value`, `% of total usage`, `App`). Filter button opens 2-tab modal: `App` & `Fee` with checkboxes.
    - Tab 2: `History` (Columns: `Txn ID`, `User`, `Fee type`, `Points used`, `Naira Value`, `Date`, `App`). Filter button opens 3-tab modal: `App`, `Fee`, `Duration` (radio options).
    - Built [`PointUsageFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/PointUsageFilterModal.tsx) adhering to Rule 3 Type 4.
- **Admin Management Suite ([`AdminManagementView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/AdminManagementView.tsx) & `/admin-mgt`, Figma Images 3, 4, 5)**:
  - Top header with `Admin & Access Management`, yellow `New admin` with `<Box2BoxPulsingBadge size={14} inverted={false} />`, and dark `New branch`.
  - Decoupled tabs: `Admins` and `Branches`.
  - Tab 1 `Admins` (Image 3): Decoupled search and filter toolbar. Built [`AdminFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/AdminFilterModal.tsx) with 3 tabs: `Status` (`All`, `Online`, `Offline`, `Disabled`), `Permission` (`All` + 12 categories), and `Branches` (`All` + 5 branches). Table columns: `Admin`, `Permissions`, `Branches`, `Status` (pill badges: `Online` green, `Disabled` red, `Offline` gray), `Last activity`, `Added by`, `Action` (`⋮` with `View`, `Edit`, `Disable` toggle, and `Delete`).
  - Tab 2 `Branches` (Image 4): Decoupled search input only (no filter button). Table columns: `Name`, `Address`, `Location`, `Total admins`, `Added by`, `Action` (`⋮` with `Edit`, `Delete`).
  - Safety-Locked Delete Modal ([`DeleteConfirmModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/admin-mgt/DeleteConfirmModal.tsx), Image 5): Large red circular `X` badge, input requiring user to type `'delete'` before button activates. On delete, triggers red `X` toast (`Branch deleted` / `Admin deleted`) and deletes row.
  - Linked `Admin mgt.` navigation in [`DashboardSidebar.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardSidebar.tsx) and wired routes in [`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx).

### Added - 2026-10-20 (Batch 5: Point & Badge Details, Edit Flows, 9-Column Badges Table, Image Upload)
- **Badge Icon Upload Picker & Preview ([`CreateBadgeView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/CreateBadgeView.tsx) & [`EditBadgeView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/EditBadgeView.tsx), Figma Image 5)**:
  - Wired hidden file input to `+` button in Badge Overview. Clicking pops up the native local file/directory dialog for picture selection.
  - Upon selecting an image (or preloaded `/image/medal.svg`), displays a square preview thumbnail with yellow accent border.
  - Positioned a circular `(X)` clear button on the top-right corner of the thumbnail matching Figma Image 5. Clicking `(X)` clears the image and restores the `+` upload button.
- **Exact 9-Column Badges Table Alignment ([`BadgesTable.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/BadgesTable.tsx), Figma Image 1)**:
  - Expanded table to exact 9 columns: `Rule ID`, `Title` (with `/image/medal.svg` icon), `Action`, `App`, `Frequency/ Value`, `No. of Points`, `Users Unlocked`, `Status`, `Action`.
  - Updated mock data in [`rewardsMockData.ts`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/lib/rewardsMockData.ts) to match Figma Image 1 rows (`Starter Badge`, `Leader Badge`, values `3`, `₦5,000`, etc.).
  - Connected `View` option in action dropdown to navigate to `/rewards/badges/[id]` and `Edit` to `/rewards/badges/[id]/edit`.
- **Human Avatar Images in Referrals & History Tables ([`ReferralsTable.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/ReferralsTable.tsx) & [`HistoryTable.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/HistoryTable.tsx))**:
  - Replaced generic Lucide user icons with the official `/image/order.svg` human avatar image.
- **Point Rule Detail View ([`PointRuleDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/PointRuleDetailView.tsx) & `/rewards/rules/[id]`, Figma Image 2)**:
  - Top header equipped with back navigation `<` and yellow `Actions` button with dropdown (`Edit` and `Status` toggle).
  - Top card: `Deposit bonus`, `Active` green badge, `Description of point earning rule`, properties row (`Action Required: Deposit`, `Frequency: Recurring`, `Applicable App: Customer | Owner`, `Date Created`, etc.), and bottom text `Earned after making 1 deposit`.
  - `Earning history`: Decoupled toolbar hanging above on page background with Search input and `Filter ▾` button (opens 2-tab modal: `App` & `Duration`).
  - 5 Stat cards: `Total Points to Earn: 2`, `Total Points Earned: 80`, `Unique Users Earned: 40`, `Total Times Triggered: 40`, `Avg Points per User: 2`.
  - Table: `User` (avatar, name, contact), `User Type` (`Customer`), `Total Actions Completed` (`12`), `Rule at Unlock` (`Make deposit`), `Points Earned` (`1`), `Last Activity Date` (`Jun 12, 2025 | 11:15 AM`).
  - Right panel: `Activity history` with clean timeline items.
- **Edit Point Rule View ([`EditPointRuleView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/EditPointRuleView.tsx) & `/rewards/rules/[id]/edit`, Figma Image 3)**:
  - Pre-filled 5 section cards with exact Figma Image 3 values (`Deposit bonus`, `Customer, Owner`, `Deposit`, `Per action (recurring)`, `10,000`, `Daily`, `Once per day`, `25 pts`).
  - Single yellow bottom button: **`Update rule`** with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
  - Right column: `Rule summary` heading with text `Earned after making 1 deposit`.
- **Badge Detail View ([`BadgeDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/BadgeDetailView.tsx) & `/rewards/badges/[id]`, Figma Image 4)**:
  - Top header equipped with back navigation `<` and yellow `Actions` button with dropdown (`Edit` and `Status` toggle).
  - Top card: Large medal SVG icon (`/image/medal.svg`), `Starter`, `Active` green badge, `Description of badge`, `Earned after completing 3 orders`, and properties row.
  - `Unlock history`: Decoupled toolbar hanging above on page background with Search input and `Filter ▾` button (opens 2-tab modal: `App` & `Duration`).
  - 5 Stat cards: `Total Points to Earn: 2`, `Total Points Earned: 40,000`, `Users Unlocked: 20,000`, `Unlock Rate: 25%`, `Avg. Time to Unlock: 6 Days`.
  - Table: `User` (avatar, name, contact), `User Type` (`Customer` / `Owner`), `Rule at Unlock` (`Complete 3 order` / `Complete 10 orders`), `Points Awarded` (`1`), `Date`.
  - Right panel: `Activity history` with clean timeline items.
- **Edit Badge View ([`EditBadgeView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/EditBadgeView.tsx) & `/rewards/badges/[id]/edit`, Figma Image 5)**:
  - Pre-filled 3 section cards with exact Figma Image 5 values (`Starter`, `Earned after completing 3 bookings`, `Customer`, `Booking`, `Number of booking`, `3`, `No limit`, `25 pts`).
  - Medal preview image thumbnail with `(X)` remove button and working file picker.
  - Single yellow bottom button: **`Update badge`** with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
  - Right column: `Badge summary` heading with text `Unlocked after making 3 bookings`.
- **App-Wide Table Decoupling Verification**:
  - Audited all table screens across the entire dashboard to ensure filter buttons, search inputs, and tabs hang cleanly **above** table containers directly on the page background.

### Added - 2026-10-20 (Batch 4: Standardized Modal Architecture & Point Rule Creation Flow)
- **CRITICAL ARCHITECTURAL STANDARD — Standardized Modal Patterns (App-Wide)**:
  - **Type 1: Selection Dropdown Modal with Checkboxes & Action Buttons** (e.g. [`SelectAppModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/modals/SelectAppModal.tsx), Figma Image 3):
    - Header: Title (e.g., `Select App`) and circular close `(X)` button.
    - Divider: A subtle 1px horizontal divider line beneath the header.
    - Checkboxes: Square checkboxes with border radius `4px`. When checked, filled with vibrant yellow (`#F5C842`) and black checkmark icon. Includes `'All'` option toggle.
    - Action Buttons: Full-width bottom row with `Discard` (neutral dark button) and yellow `Save` button equipped with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
  - **Type 2: Instant-Select Radio Modal without Action Buttons** (e.g. [`SelectEarningTypeModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/modals/SelectEarningTypeModal.tsx), [`SelectRewardFrequencyModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/modals/SelectRewardFrequencyModal.tsx), [`SelectMeasureModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/modals/SelectMeasureModal.tsx), [`SelectTimePeriodModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/modals/SelectTimePeriodModal.tsx)):
    - Header: Question/Title prompt (e.g., `How should points be earned?`, `Select what to measure`) and circular close `(X)` button.
    - NO action buttons: Explicitly omits `Discard` and `Save` buttons at the bottom.
    - Interactive Radio List: Circular radio indicators with yellow dot when active. Clicking any option immediately selects the value and dismisses the modal.
  - **Type 3: Categorized Tabbed Modal with Search** (e.g. [`SelectUnlockRequirementModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/modals/SelectUnlockRequirementModal.tsx)):
    - Header: Title and circular close `(X)` button.
    - Category Tabs: Clean text tabs at the top (e.g. `Transactions`, `Referrals`, `Performance`, `Life cycle`). Active tab text is highlighted in vibrant yellow (`#F5C842`) with an indicator line (no card/pill container covering it).
    - Search: Search input directly beneath category tabs for filtering items.
    - Options: Radio selection list categorized by tab with instant selection on click.
  - **Type 4: Tabbed Filter Modal** (e.g. [`PointsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/PointsFilterModal.tsx), [`ReferralsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/ReferralsFilterModal.tsx), [`OrdersFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/OrdersFilterModal.tsx)):
    - Header: `Filter table` with circular close `(X)` button.
    - Tabs: Clean underline text tabs. Active tab changes text color to vibrant yellow (`#F5C842`) with a bottom indicator bar. Never wrapped in a solid/transparent card pill background.
    - Filter Body: Checkbox lists and radio options per tab with `'All'` selection toggles.
    - Action Buttons: Full-width bottom row with `Discard` and yellow `Save` button with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Figma Design Precision Alignment for `CreateBadgeView.tsx` ([`CreateBadgeView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/CreateBadgeView.tsx), Figma Image 1)**:
  - **Removed Badge Summary Card**: Completely removed the live badge preview card, icon badge, and table summary from the right column. The right column now cleanly displays only the heading text `Badge summary` with empty space below it matching Figma Image 1.
  - **App Input Constrained**: In `Badge Overview`, the `App` dropdown button is strictly constrained to column 1 under `Badge name` within the 2-column grid.
  - **Form Validation & Inactive Button States**: `Save & Exit` button is inactive/disabled with muted styling (`#352F17` background, `#736B42` text, `cursor: not-allowed`, no pulsing badge) when required fields are empty. Upon filling the form, it transitions dynamically to vibrant yellow `#F5C842` with black text and `<Box2BoxPulsingBadge size={14} inverted={false} />`. `Save & Continue` is similarly disabled with reduced opacity until filled.
- **Points & Referrals Filter Modals Tab Styling ([`PointsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/PointsFilterModal.tsx), [`ReferralsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/ReferralsFilterModal.tsx))**:
  - Replaced pill background coverings with clean text tabs where active tab transitions text color to yellow (`#F5C842`) with a 2px bottom accent bar.
- **Dedicated Point Earning Rule Creator ([`CreatePointRuleView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/CreatePointRuleView.tsx) & `/rewards/rules/new`, Figma Images 4 & 5)**:
  - **Navigation Wiring**: Updated `New point rule` button in [`RewardsConfigView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/RewardsConfigView.tsx) to navigate to `/rewards/rules/new`.
  - **Header & Breadcrumb**: Configured [`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx) with `< Create point earning rule` header and back navigation to `/rewards`.
  - **Strict Sectioning Matching Figma**:
    - **Card 1: `Rule Overview`**: `Rule name` and `Rule description` side-by-side; `App` dropdown button in column 1 (opens Type 1 `SelectAppModal`).
    - **Card 2: `Action Selection`**: Standalone card container with `What action should trigger points?` dropdown (opens Type 3 `SelectUnlockRequirementModal`).
    - **Card 3: `Earning Type`**: Standalone card container with `How should points be earned?` dropdown (opens Type 2 `SelectEarningTypeModal` with options: `Per action (recurring)`, `One-time (signup, etc)`, `Per threshold (e.g 5 actions - reward)`).
    - **Card 4: `Set Requirement`**:
      - Row 1: `What should be measured?` dropdown (opens Type 2 `SelectMeasureModal`) and `Set target` input with example hints.
      - Row 2: `Time Period` dropdown (opens Type 2 `SelectTimePeriodModal`) and `How often can this reward be earned?` dropdown (opens Type 2 `SelectRewardFrequencyModal` with `Once ever`, `Once per day`, `No limits`).
    - **Card 5: `Points Reward`**: Dedicated card with inner container for `Points to award`.
    - **Right Column**: Displays only text `Rule summary` with clean empty space beneath it matching Figma Image 4 & 5.
    - **Form Validation & Action Buttons**: `Save & Exit` and `Save & Continue` remain inactive until form has rule name, lighting up with yellow and `<Box2BoxPulsingBadge />` once filled.

### Added - 2026-10-19 (Batch 3: Rewards Configuration & Badge Management Suite)
- **Sidebar Rewards Submenu Alignment ([`DashboardSidebar.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardSidebar.tsx))**:
  - Replaced outdated sub-items with official Figma sub-navigation:
    1. `Configuration` (`/rewards`, active tab highlighted with golden-tinted background pill `rgba(245, 200, 66, 0.18)` and yellow text).
    2. `Point usage` (`/rewards/point-usage`).
  - Clicking parent `Rewards` item automatically opens dropdown, sets active state to `Configuration`, and navigates to `/rewards`.
- **Rewards Configuration Hub ([`RewardsConfigView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/RewardsConfigView.tsx), Figma Image 1)**:
  - **Top Actions Row**: Displays `Manage points and badges` title, `Configure user incentive system` subtitle, yellow `New point rule` button with `<Box2BoxPulsingBadge />`, white `New badge` button, and `This week ▾` time period dropdown pill.
  - **4 Top Stat Cards ([`RewardsStatsCards.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/RewardsStatsCards.tsx))**:
    - `Total Points`: `12,000,000`
    - `Total Badges Created`: `7,935`
    - `Total Badges Unlocked`: `2,050`
    - `Total Referrals`: `30,908`
  - **Decoupled Table Toolbar**: Cleanly hangs **above** the table container on page background, with 4 table tabs (`Points (5)`, `Badges (34)`, `Referrals (1)`, `History`), search bar, and `Filter ▾` button.
  - **Points Table ([`PointsTable.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/PointsTable.tsx), Figma Image 1)**:
    - Columns: `Rule ID`, `Title` (with subtitle), `Action`, `App`, `Frequency`, `No. of Points`, `Status`, `Action`.
    - Interactive toggle switch for status (`Rule Enabled`/`Rule Disabled`).
    - Action column (`⋮`) with floating dropdown menu for `View` and `Edit`.
    - Pagination footer: `1 - 100 of 5,000,045` with `<` `>` arrows.
  - **Badges Table ([`BadgesTable.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/BadgesTable.tsx), Figma Image 2)**:
    - Columns: `Badge ID`, `Name`, `App`, `Requirement`, `Points Reward`, `Unlocked`, `Status`, `Action` (with `View` and `Edit`).
  - **Referrals Table ([`ReferralsTable.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/ReferralsTable.tsx), Figma Image 3)**:
    - Columns: `Referrer` (avatar, name, phone, email), `Referred` (avatar, name, phone, email), `User Type` (`Booking`), `Points Earned` (`1`), `Date` (`Jun 12, 2025 | 11:15 AM`).
    - Accurately omits action column matching Figma Image 3.
  - **History Table ([`HistoryTable.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/HistoryTable.tsx), Figma Image 4)**:
    - Columns: `User` (avatar, name, phone, email), `Action` (`Booking`), `Source` (`Booking bonus`), `Points` (`1`), `Date` (`Jun 12, 2025 | 11:15 AM`).
    - Accurately omits action column matching Figma Image 4.
  - **Points Filter Modal ([`PointsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/PointsFilterModal.tsx))**:
    - 2 Tabs: `App` (`All`, `Owner app`, `Customer app`, `Rider app`) and `Duration` (`Today`, `Last 7 days`, `Last 30 days`, `Last 60 days`, `Custom`).
    - Full-width `Discard` and yellow `Save` buttons with `<Box2BoxPulsingBadge />` filling the modal bottom.
  - **Referrals & History Filter Modal ([`ReferralsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/ReferralsFilterModal.tsx))**:
    - 3 Tabs: `Action type` (`All`, `Booking`, `Order`, `Referral`), `App`, and `Duration`.
    - Full-width `Discard` and yellow `Save` buttons with `<Box2BoxPulsingBadge />` filling the modal bottom.
- **Create Badge Form Suite ([`CreateBadgeView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/CreateBadgeView.tsx) & `/rewards/badges/new`, Figma Image 5)**:
  - Top breadcrumb: `< Create badge` with functional back navigation to `/rewards`.
  - **Section 1: Badge Overview**: `Badge name`, `Badge description`, `App` dropdown, and `+` square icon button.
  - **Section 2: Unlock Requirement**:
    - `What should users do to unlock this badge?` dropdown input.
    - `What should be measured?` dropdown input with hint text.
    - `Set target` input with formatted example hints.
    - `Time Period` dropdown input with hints.
  - **Section 3: Points Reward**: `Points to award` numerical input.
  - **Action Footer**: Yellow `Save & Exit` button with `<Box2BoxPulsingBadge />` and dark `Save & Continue` button.
  - **Badge Summary Preview Sidebar**: Live visual preview card updating with badge icon, name, description, app, action target, time limit, and reward points.
  - **Interactive Modals for Form Inputs**:
    1. **Select App Modal ([`SelectAppModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/modals/SelectAppModal.tsx))**: Radio list for `Owner app`, `Customer app`, `Rider app`.
    2. **Select Time Period Modal ([`SelectTimePeriodModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/modals/SelectTimePeriodModal.tsx))**: Clean radio list (`No limits`, `Custom`) without bottom action buttons as specified.
    3. **Select What to Measure Modal ([`SelectMeasureModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/modals/SelectMeasureModal.tsx))**: Clean radio list (`Number of actions`, `Total amount spent`) without bottom action buttons as specified.
    4. **Select Unlock Requirement Modal ([`SelectUnlockRequirementModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/rewards/modals/SelectUnlockRequirementModal.tsx))**: Modeled after `SelectPartModal`:
       - 4 Tabs above search bar: `Transactions`, `Referrals`, `Performance`, `Life cycle`. Active tab text turns yellow (`#F5C842`).
       - Search bar filtering options within the active category.
       - Categorized radio items:
         - `Transactions`: `Booking`, `Delivery completion`, `Deposit`, `Withdrawal`, `Box purchase`, `Accessory purchase`.
         - `Referrals`: `Refer user`.
         - `Performance`: `Uptime`, `Battery health`, `Battery level`, `Cleanliness`, `Trust scores`.
         - `Life cycle`: `Create account`, `Complete profile`, `KYC verification`, `Create wallet`.
- **CRITICAL ARCHITECTURAL STANDARD — Table Decoupling Rule (App-wide)**:
  - **Rule**: On every screen or page across the entire dashboard that contains a table section, **NEVER** put the filter button, search option, or table title/status tabs inside the same container, card, or section as the table.
  - The search input, filter dropdown, and table title/tabs must hang cleanly **above** the table container directly on the page background.
  - The table card container itself must only enclose the table rows and table-internal batch action bars (such as "Select all", selection count, and batch update buttons).
- **Fulfillment Status Pie Chart 360° Full Circle Resolution ([`OrdersCharts.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/OrdersCharts.tsx), Figma Image 1)**:
  - Corrected SVG arc coordinates and sweep calculations for the 4-segment pie chart (`Delivered 37%`, `Partially fulfilled 20%`, `Pending 23%`, `Cancelled 20%`).
  - Slices are now mathematically contiguous and complete a seamless 360-degree circle with perfectly centered percentage labels and zero gaps or distortion.
- **Order Items Batch Selection & Batch Update Status Modal ([`OrderItemsSection.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/OrderItemsSection.tsx) & [`BatchUpdateStatusModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/BatchUpdateStatusModal.tsx), Figma Images 2 & 3)**:
  - **Decoupled Toolbar**: Placed `Items in order` title and status filter badges (`Pending 2`, `Dispatched 3`, `In Transit 3`, `Delivered 5`), search bar, and `Filter ▾` button above the card container.
  - **Table Selection Bar**: Top of table card features a dedicated batch header with `Select all` checkbox. When items are selected, it displays dynamic counter (`4 of 4 Selected`) and the yellow `Update status` button equipped with `<Box2BoxPulsingBadge />`.
  - **Batch Update Status Modal (Figma Image 3)**:
    - Lists all selected items with columns: `Item`, `Assigned inventory`, `Current status`, `Next status`, and `Result`.
    - Items with assigned inventory show `Delivered` in green and green dot `● Will be updated`.
    - Items lacking inventory assignment display hollow orange dot `○ Inventory not assigned`.
    - Features `Discard` button and yellow `Confirm update` button with `<Box2BoxPulsingBadge />`.
- **Refund Order Modal ([`RefundOrderModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/RefundOrderModal.tsx), Figma Image 4)**:
  - Triggered via `Refund` button in [`OrderInformationCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/OrderInformationCard.tsx).
  - Displays selectable checkboxes only for eligible refundable items (`Pending` items like `Charger` and `Battery` with `Can be refunded` status).
  - Checkboxes are disabled for non-refundable items (`In Transit` and `Delivered` marked with muted `Cannot be refunded` status).
  - Dynamic **Refund summary**: Computes `Subtotal (Selected items)` (₦2,500) and `Maximum refundable amount (Amount paid)` (₦1,000).
  - Equipped with `Discard` button and yellow `Refund` button with `<Box2BoxPulsingBadge />`.
- **Cancel Order Confirmation Modal & Followup Toast ([`CancelOrderModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/CancelOrderModal.tsx), Figma Image 5)**:
  - Triggered via `Cancel order` red action in [`OrderInformationCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/OrderInformationCard.tsx).
  - Features prominent red circular `X` badge, question prompt `"Are you sure you want to cancel this order?"`, `Close` button, and red `Cancel order` confirmation button.
  - Confirming cancellation immediately updates the order status pill badge to `Cancelled` in red styling and fires the followup toast notification (`Order #128625 has been cancelled`).
- **App-Wide Pulsing Badge Rule**:
  - Every yellow action button and every modal pop-up with a save/confirm option is equipped with the official `<Box2BoxPulsingBadge />`.
- **Dashboard SlidableStats Spacing & True Edge-to-Edge Bleed Scrolling ([`SlidableStats.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/SlidableStats.tsx), [`HeatMapCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/HeatMapCard.tsx))**:
  - **Eliminated Dead Vertical Space**: Resolved the dead vertical space beneath the stats cards (marked with user's green indicator). The map image in [`HeatMapCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/HeatMapCard.tsx) now uses `position: 'absolute'` within a constrained flex container, preventing natural image aspect ratio expansion from artificially inflating the row height.
  - **Embodied Card Heights**: Updated [`SlidableStats.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/SlidableStats.tsx) with `flex: 1` on the scroll track and `height: '100%'` (with `minHeight: '105px'`) on each card. The 2 card rows now snugly embody the container height from top to bottom with uniform padding and zero wasted space.
  - **3 Full Columns Visible**: Set `gridAutoColumns: '162px'` with `gap: '10px'` and `padding: '14px 14px'`. All 3 primary columns (`Users`/`Cities`, `Active boxes`/`Revenue`, `Active Deliveries`/`Avg. del time`) fit cleanly inside the Overview container at rest, while maintaining smooth desktop drag and touch edge-to-edge bleed scroll for remaining items (`Total Units`, `On-time SLA`).
- **Avatar 404 Resolution ([`ordersMockData.ts`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/lib/ordersMockData.ts) & [`OrdersView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/OrdersView.tsx))**:
  - Replaced the missing `/image/avatar.png` references in [`ordersMockData.ts`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/lib/ordersMockData.ts) with the official `/image/order.svg` asset from the `public/image` directory.
  - Added fallback handling in [`OrdersView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/OrdersView.tsx) to prevent image loader 404 exceptions in Next.js dev server.
- **Order Details Figma Design Exact Replication ([`OrderDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/OrderDetailView.tsx), Figma Image 2)**:
  - **Section 1 (Order & Payment Information Card, [`OrderInformationCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/OrderInformationCard.tsx))**:
    - Replaced the 24px semi-circle pill `Refund` button with an 8px curved rectangle button (`borderRadius: '8px'`), matching earlier design conventions.
    - Added the single border divider line separating Order metadata from Payment Information.
    - Re-aligned Payment Information metrics (`Total Amount ₦250`, `Amount Paid ₦250`, `Unpaid Balance ₦250`, `Next payment due date Aug 02, 2024`) horizontally in a straight line with labels and bold values side-by-side.
  - **Section 2 (Buyer & Delivery Information Standalone Cards, [`OrderBuyerDeliveryCards.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/OrderBuyerDeliveryCards.tsx))**:
    - Extracted Buyer Information and Delivery Information into two distinct, standalone side-by-side cards in their own grid row (`gridTemplateColumns: '1fr 1fr'`).
    - Buyer Information Card: Clean key-value alignment for Name (`Aku Cynthia`), Phone (`+234 801 234 5678`), Email (`akucynthia@gmail.com`), and yellow outline `✉ Send email` button at the bottom.
    - Delivery Information Card: Key-value alignment for Address (`24 Okoli Street, Independence layout`), Country (`Nigeria`), State (`Anambra`), and Area (`Awka`).
  - **Full-Height Activity History Divider Line**: Changed layout container to `alignItems: 'stretch'` and sidebar to `alignSelf: 'stretch'` so the left vertical divider line runs down the entire page height without cutting off halfway.
- **Action Column Dropdown & Modals Suite ([`OrderItemsSection.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/OrderItemsSection.tsx), Figma Images 3 & 4)**:
  - **Dropdown Clean-up**: Removed literal "(incognito mode)" string from dropdown options. Label is cleanly styled as `Delivery status` with muted/dim `#8E8E93` text to reflect inactive state.
  - **Assign Stock Modal ([`AssignStockModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/AssignStockModal.tsx), Figma Image 3)**:
    - Modal with search input, circular `(X)` close button, and `Branch ▾` button.
    - Stock list with circular radio selection indicators (`MyBox-S907654`, `MyBox-SB76543`, `MyBox-S765432`, etc.).
    - **Nested Branch Modal**: Clicking `Branch ▾` opens the dedicated `Select branch` modal with radio options (`All`, `Awka`, `Ebonyi`, `Enugu`, `Lagos`), `Discard`, and `Save` buttons. Selecting a branch live-filters the stock list.
  - **Update Delivery Status Modal ([`UpdateDeliveryStatusModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/UpdateDeliveryStatusModal.tsx), Figma Image 4)**:
    - Top card with box image, details (`MyBox-Standard`, `SKU - 12567879198`, `Wood`), and status pill badge (`In Transit` purple pill or `Delivered` green pill).
    - Stepper timeline with connector line: `Pending`, `Dispatched`, and `In Transit` completed with yellow checkmark badges and timestamps.
    - `Delivered` step includes a square toggle checkbox on the right. Clicking the checkbox checks the box and activates the yellow `Update status` button.
    - Clicking `Update status` transitions the item to `Delivered`, updates the badge to green, and updates the row status in the `Items in order` table.

### Added & Fixed - 2026-10-16
- **Dashboard SlidableStats Spacing & Layout Optimization ([`SlidableStats.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/SlidableStats.tsx))**:
  - Adjusted `gridAutoColumns` to `195px` and card height to `96px` with `padding: 16px 18px`.
  - The 3 visible columns now comfortably fill the Overview container width without awkward dead space on the right, while preserving the smooth edge-to-edge bleed scroll.
- **Hardware Orders Management Suite ([`OrdersView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/OrdersView.tsx) & [`/orders`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/orders/page.tsx), Figma Image 2)**:
  - **Header & Navigation**: Wired sidebar navigation for `Orders` (`/orders`). Displays title `Manage hardware orders`, subtitle `Handle box sales lifecycle from purchase → delivery`, and `This week ▾` time period dropdown.
  - **4 Top Charts Row ([`OrdersCharts.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/OrdersCharts.tsx))**:
    1. `Orders trend`: Plotted golden wave curve chart with Y-axis numbers (`100M` to `0`) and X-axis days of the week (`Mon`–`Sun`).
    2. `Fulfillment status`: 4-segment pie chart (Delivered `37%`, Partially fulfilled `20%`, Cancelled `20%`, Pending `23%`) with top legends.
    3. `Payment type`: Stacked vertical bar chart (Full yellow `#F5C842` & Instalment orange `#D97706`), Y-axis numbers, X-axis days of the week, and embedded floating mini tooltip card (`Full ₦150,000,000`, `₦50,000,000`).
    4. `Box usage revenue`: Half-circle gauge/pie with two distinct colors (Teal 75% and Yellow 25%) with labels inside and top legends (`Storage` & `B2B Delivery`).
  - **6 Stat Cards Row ([`OrdersStats.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/OrdersStats.tsx))**:
    - `Total Orders`: `1,235` (`+0% today`)
    - `Total Orders Value`: `₦500,000,000` (`+0% today`)
    - `Fulfilled Orders`: `1,090` (`+12% today`)
    - `Returned Items`: `30,908` (`+2% today`)
    - `Pending Fulfillment`: `7,935` (`+12% today`) with golden active border (`border: 1.5px solid #D97706`).
    - `Unpaid Balance`: `₦150,000` (`+0% today`)
  - **Standalone Orders Table Section**:
    - Toolbar sitting directly on page background with `Orders (4)` and `Stock` tabs, `Search` input, and `Filter ▾` button.
    - Dedicated table card with columns: `Order ID`, `Buyer` (avatar, name, phone, email), `Payment structure`, `Total Price`, `Total Paid`, `Balance Due`, `Payment Status` (pills: Complete, Refunded, Pending, Instalment due), `Fulfillment status` (pills: Partially fulfilled, Cancelled, Pending, Delivered), `Date`, and yellow `View` action button.
    - Pagination footer (`1 - 100 of 5,000,045`).
  - **Orders Filter Modal ([`OrdersFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/OrdersFilterModal.tsx), Figma Image 3)**:
    - Modal header titled `Filter table` with circular close button.
    - 4 underline tabs: `Payment status`, `Payment structure`, `Fulfillment`, `Duration`.
    - Square yellow checkboxes for multi-select options and radio indicators for duration.
    - `Discard` pill button and bright yellow `Save` button with `Box2BoxPulsingBadge`.
- **Order Details Full-Page View ([`OrderDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/OrderDetailView.tsx) & [`/orders/[orderId]`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/orders/[orderId]/page.tsx), Figma Images 4 & 5)**:
  - Header: Back navigation `< Order details` with circular `X` close button.
  - **Block 1: Order Information Card ([`OrderInformationCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/OrderInformationCard.tsx))**:
    - Title row with yellow `Refund` pill button and red `Cancel order` action.
    - Bold Order ID `128625`, tracking `#1234567879`, `Pending` badge, `Payment structure Instalment`, `Date Aug 02, 2024 | 11:56 AM`.
    - Payment Information metrics row: Total Amount `₦250`, Amount Paid `₦250`, Unpaid Balance `₦250`, Next payment due date `Aug 02, 2024`.
    - 2-Column layout: `Buyer Information` (`Aku Cynthia`, phone, email, and yellow outline `✉ Send email` button) + `Delivery information` (`24 Okoli Street, Independence layout`, Nigeria, Anambra, Awka).
  - **Block 2: Items in order Card ([`OrderItemsSection.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/OrderItemsSection.tsx))**:
    - Standalone card with status count pills: `Pending 2`, `Dispatched 3`, `In Transit 3`, `Delivered 5`.
    - Search input and `Filter ▾` button opening [`OrderItemsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/OrderItemsFilterModal.tsx) with `Status` (All, Available, Assigned, Deployed, Faulty) and `Duration` (Today, Last 7 days, Last 30 days, Last 60 days, Custom) tabs.
    - Table with `Select all` checkbox, item thumbnail, name, SKU, material, inventory ID, cabinets, delivery status.
    - Action `⋮` three-dot dropdown menu featuring exactly: `Assign stock` and `Delivery status (incognito mode)`.
  - **Block 3: Payment summary Card ([`OrderPaymentSummarySection.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/orders/detail/OrderPaymentSummarySection.tsx), Figma Image 5)**:
    - Standalone card containing 4-payment installment schedule (`Payment 1 of 4` to `Payment 4 of 4`, amount, payment source, due date, paid date, status pill, txn ID).
    - Footer summary badges: `Total Amount ₦150,000`, `Amount Paid ₦150,000` (green border), and `Unpaid Balance ₦150,000` (yellow border).
  - **Right Sidebar Activity History**:
    - Sticky sidebar with `Activity history` entries (`Earnings payment received`, `₦250`, `System`, `Auto`, `March 15, 2026 | 15:25`).

### Added & Fixed - 2026-10-15
- **Dashboard Charts Decomposition & Visibility Fix ([`ChartsSection.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/ChartsSection.tsx), [`UserDistributionCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/charts/UserDistributionCard.tsx), [`UserGrowthCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/charts/UserGrowthCard.tsx), [`RevenueCard.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/charts/RevenueCard.tsx))**:
  - Decomposed the monolithic `ChartsSection.tsx` into clean, modular subcomponents in `src/components/dashboard/charts/`:
    - `UserDistributionCard.tsx`: Semi-circle gauge (50% teal, 25% yellow, 25% amber) with percentage text inside arcs and legends.
    - `UserGrowthCard.tsx`: Smooth cubic bezier curve with Y-axis numbers (`90M` to `0`), milestone highlight dots, and months (`Jan`–`Dec`) on X-axis.
    - `RevenueCard.tsx`: Y-axis numbers (`1B` to `0`), day labels (`Mon`–`Fri`), and golden yellow bars.
  - Verified guaranteed rendering on screen between the top Overview / Heat map row and Quick Actions in `http://localhost:3001/dashboard`.
- **True Edge-to-Edge Bleed Scrolling Architecture ([`SlidableStats.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/SlidableStats.tsx))**:
  - Implemented the requested inner list container structure:
    - Outer card maintains clean vertical padding (`padding: 20px 0 20px 0`).
    - Overview header has clean inner padding (`padding: 0 22px`).
    - Dedicated cards list (`<div role="list">`) with initial offset (`paddingLeft: 22px`, `paddingRight: 22px`) so when NOT scrolling (at rest), the cards line up neatly with the container header and do NOT sit flush against the outer container border.
    - When scrolling, the cards bleed seamlessly edge-to-edge from 0px to 100% of the container width without right-padding truncation.
- **Inventory Log Header & Layout Alignment (Figma Image 2 vs Coded Image 3)**:
  - Repositioned the `This week ▾` time period dropdown into the left header row alongside the `Inventory Management` title, ensuring it does NOT sit on top of the Alerts section.
  - Extended the thin vertical divider line separating the main inventory section from the Alerts sidebar all the way to the top of the header level.
- **Inventory Log 4 Visual Charts Exact Replication (Figma Image 2 vs Coded Image 3, [`InventoryLogCharts.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/log/InventoryLogCharts.tsx))**:
  - **Distribution Card**: Rendered half-circle arc with 3 distinct colors (`50%` teal `#0D9488`, `25%` yellow `#F5C842`, `25%` amber `#D97706`) with percentage values written cleanly inside the colored arcs, and all card info/legends (`Boxes`, `Accessories`, `Parts`, `200,000,000`) placed at the TOP, not bottom.
  - **Stock Locations Card**: Plotted bar chart with numbering on the Y-axis (`1,100`, `800`, `600`, `400`, `200`, `0`), state abbreviations (`LAG`, `ABJ`, `PHC`, `KAN`, `ENU`, `BEN`) under each bar, and percentage values above bars.
  - **Faulty Stock Card**: Replaced full 360° donut with a half-circle gauge measuring only 2% with a glowing yellow marker and bold `2%` inside.
  - **Stock Overview Card**: Stacked bar chart with numbering on the Y-axis (`100M`, `75M`, `50M`, `25M`, `0`) and days of the week (`Mon`, `Tue`, `Wed`, `Thu`, `Fri`, `Sat`, `Sun`) on the X-axis.
- **Inventory Log Filter Modals Redesign (Figma Image 4 vs Coded Image 5)**:
  - Redesigned [`BoxModelsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/log/BoxModelsFilterModal.tsx), [`AccessoriesTableFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/log/AccessoriesTableFilterModal.tsx), and [`PartsTableFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/log/PartsTableFilterModal.tsx) to match Figma Image 4:
    - Modal header titled `Filter table` with circular close button.
    - Replaced pill-shaped tabs with plain text tabs and a yellow underline indicator bar under the active tab.
    - Completely removed the search bar.
    - Options list with labels on the left and square yellow checkboxes with checkmark icon on the right.
    - Rounded pill `Discard` button and bright yellow `Save` button with `Box2BoxPulsingBadge`.

### Added & Fixed - 2026-10-14
- **Dashboard Charts Draggable & Scrollable Track Alignment (Image 1 vs Image 2)**:
  - Implemented 20px gap (`gap: '20px'`) between chart cards in [`ChartsSection.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/ChartsSection.tsx).
  - Converted the charts container into a horizontally scrollable and draggable track (`overflowX: 'auto'`, hidden scrollbar, grab cursor) with fixed card widths (`flex: '0 0 380px'`, `minWidth: '380px'`, `maxWidth: '380px'`) so the 3rd card ("Revenue") peeks out from under the right activity history sidebar and can be scrolled/dragged horizontally, replicating the Figma design (Image 2).
  - Added mouse drag handlers (`handleMouseDown`, `handleMouseMove`, `handleMouseUpOrLeave`) for desktop mouse dragging.
- **Next.js Hook Order Runtime Error Fix (`PartDetailPage`)**:
  - Resolved `Rendered fewer hooks than expected. This may be caused by an accidental early return statement.` occurring when clicking `View`, `Edit`, or `Update stock` dropdown options.
  - Restructured [`/inventory/parts/[partId]/page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/inventory/parts/[partId]/page.tsx) and [`PartDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartDetailView.tsx) to execute all React hooks unconditionally without early returns before hooks.
- **PartDetailView Container Hierarchy Alignment (Image 3 vs Image 4)**:
  - Removed the overarching double-border wrapper card in [`PartDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartDetailView.tsx).
  - Allowed `All Stock` tab, search bar, and `Filter ▾` button to sit directly on the page background (`#0B0B0C`).
  - Rendered each of the 4 stat cards in their own standalone `cardBg` (`#141416`) cards directly on page background.
  - Enclosed the table and pagination in their own dedicated `cardBg` container card matching Figma Image 4.
- **Activity History Role Text Un-coloring across Detail Pages**:
  - Removed colored role text (`#10B981` green for Auto and `#F5C842` yellow for Admin) across [`PartDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartDetailView.tsx), [`PartSupplierDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartSupplierDetailView.tsx), [`PartCategoryDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartCategoryDetailView.tsx), [`PartUnitDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartUnitDetailView.tsx), [`CategoryDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/CategoryDetailView.tsx), and [`AccessoryUnitDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/AccessoryUnitDetailView.tsx).
  - Standardized on subtle, uncolored `subtextColor` (`#8E8E93` / `#9CA3AF`) and medium font weight (`500`), exactly matching Figma Image 4.
  - Aligned the item layout: actor on left, role on right, timestamp underneath.
- **Stock Tab Row Action & Update Stock Full-Page Navigation (Image 5)**:
  - Updated row action `Update stock` in the Stock tab of [`InventoryPartsView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/InventoryPartsView.tsx) to navigate directly to the `< Update partstock` full-page view (Image 5) via `router.push('/inventory/parts/bp-1?view=update-stock&loc=' + encodeURIComponent(row.location))`.
- **Inventory Parts Standalone Sub-Tabs & Toolbar Architecture ([`InventoryPartsView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/InventoryPartsView.tsx))**:
  - Separated the 4 tabs (`Parts`, `Stock`, `Category`, `Supplier`), search bar, and filter controls into a standalone row outside the table container card.
  - Placed the table and pagination inside their own dedicated container card below the standalone row, matching [`InventoryBoxesView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryBoxesView.tsx).
- **Part Unit Detail View ([`PartUnitDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartUnitDetailView.tsx) & `/inventory/parts/[partId]/unit/[unitId]`, Image 3)**:
  - Replaced placeholder toast on units table `View` action with navigation to the dedicated Part Unit Detail page (Image 3).
  - Header displays `<` back chevron and yellow `Actions ▾` button (`Edit`, `Mark as faulty`, `Return to stock`).
  - Displays `Part unit ID` with purple pill badge `Installed`, 2-row metadata (`Part`, `SKU`, `Category`, `Location`, `Last updated`, `Supplier`, `Amount`, `Added by`, `Linked by`, `Linked box`), and right-column Activity History.
- **Edit Part Stock Full-Page Form ([`EditPartStockView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/EditPartStockView.tsx) & `/inventory/parts/[partId]/unit/[unitId]/edit`, Image 4)**:
  - Replaced part edit navigation on unit table `Edit` action with navigation to `< Edit part stock`.
  - Form container card `About part` features: `Item ID (Auto-generated)` with yellow border, `Part name` with yellow border, `Supplier` dropdown, `Amount` with currency symbol `₦`, `Serial number (Optional)`, `Linked unit ID (Auto-populated)` with yellow border, and yellow `Update part` submit button.
- **Update Part Stock Full-Page Form ([`UpdatePartStockView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/UpdatePartStockView.tsx) & `/inventory/parts/[partId]/update-stock`, Image 5)**:
  - Replaced the modal on header `Actions ▾ -> Update stock` with navigation to the dedicated `< Update partstock` page (Image 5).
  - Form card features: `Item ID (Auto-generated)`, `Part name`, `Supplier` dropdown, `Amount` with `₦`, `Serial number (Optional)`, `Linked unit ID (Auto-populated)`, and interactive `Scan to add` button.
  - Dual action buttons: yellow `Save part` and dark gray `Save & Continue` for rapid multi-unit entry.
- **Dashboard Shell Routing & Layout Synchronization ([`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx))**:
  - Added derivations and header titles for `Edit part stock` and `Update partstock`, and clean header with yellow Actions dropdown for `PartUnitDetailView`.
  - Synchronized back navigation to return cleanly to previous views.

### Added - 2026-10-13
- **Box Parts View Pages, Detail Suite & Double-Border Container Alignment (Images 1–5)**:
  - **Unified Table Container Architecture ([`InventoryPartsView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/InventoryPartsView.tsx))**:
    - Restructured the inventory parts view so the 4 tabs (`Parts`, `Stock`, `Category`, `Supplier`), live search input, and filter controls are unified inside the main outer container (`borderRadius: 16px`, `border: 1px solid rgba(255, 255, 255, 0.08)`).
    - Enclosed table content inside an inner table container (`borderRadius: 12px`, `border: 1px solid rgba(255, 255, 255, 0.08)`), matching the double-border container architecture.
    - Connected row actions across all 4 tabs to their dedicated view and edit destinations.
  - **Part Detail Overview View ([`PartDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartDetailView.tsx) & [`/inventory/parts/[partId]/page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/inventory/parts/[partId]/page.tsx), Image 1)**:
    - Accessed via `View` action on Tab 1 ("Parts").
    - Header yellow `Actions ▾` dropdown featuring `Edit` (routes to Edit Part page) and `Discontinue` (interactive on/off toggle switch).
    - Top metadata card with part thumbnail, 3-dot indicator, `Active` status badge, SKU, Category, and timestamp.
    - 4 stat cards (`Total locations: 7`, `Available Quantity: 7,935`, `Installed Quantity: 94`, `Faulty Quantity: 20`).
    - Filter modal ([`PartOverviewFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartOverviewFilterModal.tsx)) with 2 tabs: `Status` (`All`, `Available`, `Low stock`, `Out of stock`) and `Location` (`All`, `Ikeja`, `Awka`, `Onitsha`).
    - Stock by location breakdown table with yellow `View` button routing seamlessly into location units view (Image 2).
    - Right sidebar Activity History matching Figma specifications.
  - **Part Location Units View ([`PartDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartDetailView.tsx) `?view=units&loc=...`, Image 2)**:
    - Accessed via Tab 2 ("Stock") `View` option or from location row `View` on Image 1.
    - Header yellow `Actions ▾` dropdown featuring `Update stock` (interactive modal) and `Stock threshold` (reusing [`StockThresholdModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/StockThresholdModal.tsx)).
    - Top metadata card displaying location metadata (`Location Ikeja`).
    - 4 stat cards (`Available Amount: ₦ 7,935,000`, `Available Quantity: 7,935`, `Installed Quantity: 94`, `Faulty Quantity: 20`).
    - Filter modal ([`PartStockUnitsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartStockUnitsFilterModal.tsx)) with 2 tabs: `Status` (`All`, `Available`, `Assigned`, `Deployed`, `Faulty`) and `Duration` (`Today`, `Last 7 days`, `Last 30 days`, `Last 60 days`, `Custom` radio buttons).
    - Units table with 3-dot row action menu: `View`, `Edit`, `Mark as faulty` (toggle switch), and `Out of stock` (incognito/dim button).
    - Right sidebar Activity History displaying unit status and stock update logs.
  - **Category Detail View ([`PartCategoryDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartCategoryDetailView.tsx) & [`/inventory/parts/categories/[categoryId]/page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/inventory/parts/categories/[categoryId]/page.tsx), Image 3)**:
    - Accessed via Tab 3 ("Category") `View` action.
    - Clean top header (no action button) with `<` back arrow.
    - Top card displaying category title, description, and author/timestamp.
    - Double-border container architecture with `Parts` tab, search, and `Filter ▾` button.
    - Filter modal ([`PartCategoryFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartCategoryFilterModal.tsx)) with 2 tabs: `Linked boxes` (`All`, `MyBox-Standard`, `MyBox-Premium`) and `Status` (`All`, `Active`, `Discontinued`).
    - Full parts table with 3-dot row action menu: `View`, `Edit` (routes to Edit Part page), and `Discontinue` (interactive on/off toggle switch).
    - Right-column Activity History sidebar matching Figma Image 3.
  - **Supplier Detail View ([`PartSupplierDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartSupplierDetailView.tsx) & [`/inventory/parts/suppliers/[supplierId]/page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/inventory/parts/suppliers/[supplierId]/page.tsx), Image 4)**:
    - Accessed via Tab 4 ("Supplier") `View` action.
    - Clean top header (no action button) and clean table toolbar without filter button matching design.
    - Top card with supplier name, email, location, author/timestamps, and 5 stat cards (`Total Parts Purchased: 12,000,000`, `Total Amount Spent: ₦ 7,935,000`, `Avg Price Per Part: ₦ 30,908`, `Total Faulty Parts: 5`, `Total Available Parts: 72%`).
    - Full supplier parts table with 3-dot row action menu: `View`, `Edit`, and `Discontinue` (interactive toggle).
    - Right-column Activity History sidebar.
  - **Edit Part Full-Page Form ([`EditPartView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/EditPartView.tsx) & [`/inventory/parts/[partId]/edit/page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/inventory/parts/[partId]/edit/page.tsx), Image 5)**:
    - Accessible via header `Actions ▾ -> Edit` on Image 1, row 3-dots `Edit` on Image 3 & Image 4, and main Parts table `Edit` option.
    - Header `< Edit part` with back button.
    - `About part` card: `SKU (Auto-generated)` input with yellow border, `Part name` input, `Category` dropdown selector, and square `+` media uploader with thumbnail preview and `(X)` deletion.
    - Bottom yellow `Update part` submit button with instant validation and feedback.
  - **Dashboard Shell Routing & Layout Synchronization ([`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx))**:
    - Synchronized header titles and actions for part detail views, category detail views, supplier detail views, and edit part pages.
    - Wired back button navigation to smoothly return to preceding overview tables.

### Added - 2026-10-10
- **Box Parts Inventory Management Suite (Images 1–5)**:
  - **Main Box Parts Overview & Multi-Tab Table ([`InventoryPartsView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/InventoryPartsView.tsx) & [`/inventory/parts/page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/inventory/parts/page.tsx), Images 1–4)**:
    - **Header Action Bar**: Yellow `New part` button (navigates to `/inventory/parts/new`), white pill `New category` button (opens New Category modal), yellow outline `New supplier` button (opens New Supplier modal), and rolling time range dropdown (`Today`, `This week`, `This month`, `Last 30 days`).
    - **5 Stat Cards**: `Total Parts` (5, +0% today), `Total Linked Accessories` (12,000,000, +12% today), `Total Linked Boxes` (7,935, +12% today), `Available Units` (30,908, +2% today), and `Faulty Parts` (2,050, +4% today).
    - **Tab 1: Parts (Image 1)**:
      - Columns: `Part` (thumbnail & name), `SKU`, `Category`, `Status` (green `Active` pill badge), `No. Available`, `No. Installed`, `No. Faulty`, and `Action`.
      - 3-Dot Row Action Menu: `View`, `Edit`, and `Discontinue` (interactive on/off toggle switch).
      - Filter Modal ([`PartsFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartsFilterModal.tsx)): 2 tabs (`Category` and `Status`) with live search, selection radio indicators, and `Discard` / `Save` buttons.
    - **Tab 2: Stock (Image 2)**:
      - Columns: `Part`, `SKU`, `Category`, `Status` (`Available` in green, `Out of stock` in red, `Low stock` in orange), `No. Available`, `No. Installed`, `No. Faulty`, `Location`, and `Action`.
      - 3-Dot Row Action Menu: `View` and `Update stock` (opens modal to update available quantity with instant state reactivity and toast).
      - Filter Modal ([`PartsStockFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/PartsStockFilterModal.tsx)): 3 tabs (`Category`, `Status`, and `Location`) with live search and select indicators.
    - **Tab 3: Category (Image 3)**:
      - Columns: `Category`, `Description`, `Created`, `Last updated`, `Parts`, and `Action`.
      - 3-Dot Row Action Menu: `View` and `Edit` (opens Edit Category modal with prefilled name and description).
      - Clean header with search input, without filter button.
    - **Tab 4: Supplier (Image 4)**:
      - Columns: `Supplier` (name and email), `Location`, `Created`, `Last updated`, `Quantity supplied`, and `Action`.
      - 3-Dot Row Action Menu: `View` and `Edit` (opens Edit Supplier modal with prefilled details).
      - Clean header with search input, without filter button.
    - **Pagination**: `1 - 100 of 5,000,045` with `<` and `>` controls across all tabs.
  - **New Part Full-Page Form ([`NewPartView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/parts/NewPartView.tsx) & [`/inventory/parts/new/page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/inventory/parts/new/page.tsx), Image 5)**:
    - Accessible directly via the yellow `New part` button.
    - Header: `< New part` with back navigation returning to `/inventory/parts`.
    - `About part` card: `SKU (Auto-generated)` input with yellow border (`1234567`), `Part name` input, `Category` dropdown selector (`Main Module`, `Extension`, `Locks`, `Camera`), and square `+` media upload button supporting image preview and `(X)` removal.
    - Bottom yellow `New part` submit button with instant validation and toast feedback.
  - **Dashboard Shell Routing & Layout Alignment ([`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx))**:
    - Automatically derives header title `'Parts'` for the main view and `'New part'` for the creation page.
    - Correctly coordinates back navigation and suppresses redundant header action buttons.

### Added - 2026-10-09
- **Accessory Stock & Unit Management Suite Overhaul (Images 1–5)**:
  - **Category Detail View Activity History Cleanup ([`CategoryDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/CategoryDetailView.tsx), Image 1)**:
    - Removed horizontal separating lines between activity messages in the right sidebar.
    - Stripped background pill badges from the `Auto` and `Admin` role text, displaying them as clean colored text (`#10B981` green for Auto, `#F5C842` gold for Admin).
  - **Dropdown Modals for Location and Parts ([`SelectPartModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/SelectPartModal.tsx), [`SelectLocationModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/SelectLocationModal.tsx), Image 2)**:
    - Implemented dark floating selection modals matching Figma Image 2 with circular `(X)` close buttons, live search inputs, and circular radio select indicators.
    - Wired to Location and Part dropdown slots in [`UpdateAccessoryStockView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/UpdateAccessoryStockView.tsx), [`UpdateUnitView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/UpdateUnitView.tsx), and [`EditAccessoryStockView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/EditAccessoryStockView.tsx).
  - **Unit Stock Update Full-Page Form ([`UpdateUnitView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/UpdateUnitView.tsx), Image 3)**:
    - Replaced placeholder toast on Units table `Edit` action with navigation to `< Update unit`.
    - Features `About box` card (`Box ID`, `Model`, `Location`, `Battery`), `Cabinet A1 parts` card (`Door`, `Lock`, `Hinge`), `Cabinet A2 parts` card (`Door`, `Lock`, `Hinge`), and yellow `Update stock` submit button.
  - **Accessory Unit Detail View ([`AccessoryUnitDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/AccessoryUnitDetailView.tsx), Image 4)**:
    - Replaced placeholder toast on Units table `View` action with navigation to `Accessory unit ID` detail page (`?view=unit-detail`).
    - Top card with metadata, purple pill badge `Installed`, timestamps, `Order Id`, `Added by`, `Sold by`, `Linked box`, and `Specifications`.
    - Header `Actions ▾` dropdown with 4 options: `Edit` (routes to Edit Accessory Stock), `Assign to order`, `Mark as faulty` (toggle switch), and `Return to stock`.
    - `Parts` table displaying components with status pill badges (`Good` / `Faulty`).
    - 3-Dot table action dropdown with `Replace parts` (reusing [`ReplacePartDrawer.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/ReplacePartDrawer.tsx)) and `Mark as faulty` (interactive on/off toggle switch).
    - Continuous right-column Activity History sidebar matching Figma Image 4.
  - **Edit Accessory Stock Full-Page Form ([`EditAccessoryStockView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/EditAccessoryStockView.tsx), Image 5)**:
    - Wired Header `Actions ▾ -> Edit` on Image 4 to open `< Edit accessory stock`.
    - Features `About accessory` card (`Item ID`, `Accessory`, `Location`), `Parts` card (3 part selects with Image 2 popovers), and yellow `Update stock` submit button.
  - **Dashboard Shell Routing & Header Alignment ([`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx))**:
    - Configured dynamic headers for `< Update unit` (Image 3) and `< Edit accessory stock` (Image 5), clean header with actions button for `AccessoryUnitDetailView` (Image 4), and unified back navigation.

- **Inventory Accessories Management Suite & Details Overhaul (Images 1–5)**:
  - **Figma Image 1: "New category" Modal Restyle**:
    - Replaced the generic category modal with the exact dark Figma layout (`#1C1C1E`, `20px` radius).
    - Features circular `(X)` close button, dark rounded input for `Category name`, dark rounded textarea for `Category description`.
    - Side-by-side action buttons: Light silver/gray `Discard` (`#E5E7EB`, bold dark text) and yellow `Save` (`#F5C842`, bold dark text).
  - **Rolling Time Range Dropdown (`Today`, `This week`, `This month`, `Last 30 days`)**:
    - Converted the static `This week ▾` button on `/inventory/accessories` into a functioning rolling dropdown menu with active item highlight and auto-close.
  - **Figma Image 2: "New accessory" Full-Page Form (`/inventory/accessories/new`)**:
    - Eliminated inline modal from `/inventory/accessories` and routed the yellow `New accessory` button to a dedicated full page.
    - Implemented `About accessory` card with yellow-bordered auto-generated SKU input, accessory name, category selector, amount with ₦ prefix, specifications, and square `+` media upload button.
    - Implemented `Other` card with parts selector, linked box model selector, and bottom yellow `New accessory` submit button.
  - **Figma Image 3: Interactive Select Popovers**:
    - `Select category`: Floating modal with radio indicators for `Main module` and `Extensions`.
    - `Select parts`: Floating modal featuring live search bar, yellow checkmark multi-select boxes (`Battery`, `Motherboard`, `Wheels`, `Doors`, `Locks`, `Hinge`), and bottom `Discard` / `Save` buttons.
    - `Select model`: Floating modal with radio indicators for `MyBox-Standard` and `MyBox-Zero`.
  - **Figma Image 4: Accessory Model Detail Overview (`/inventory/accessories/[accessoryId]`)**:
    - Dual-mode architecture controlled by URL parameter `?view=units`.
    - Top card displaying accessory image, 3 carousel indicator dots, green `Active` badge, metadata (`SKU`, `Category`, `Amount`, `Last updated`, `Specifications`, `More data about box`).
    - 6 stat cards (`Total locations`, `Available Quantity`, `Installed Quantity`, `Sold Quantity`, `Assigned Quantity`, `Faulty Quantity`).
    - All Stock breakdown table with single yellow `View` button per row, seamlessly routing into the Location Units view.
    - Top header yellow `Actions ▾` dropdown featuring `Edit` and `Discontinue` (interactive on/off toggle switch).
    - Right-column Activity History sidebar with administrative and system timestamps.
  - **Figma Image 5: Accessory Location Units View (`/inventory/accessories/[accessoryId]?view=units&loc=...`)**:
    - Accessible directly via the `View` button on Tab 2 ("Stock") of `/inventory/accessories` or from the overview table.
    - Top card displaying accessory details for the specific location (`Location Ikeja`, `Linked model MyBox-Standard`).
    - 5 stat cards (`Available Quantity`, `Installed Quantity`, `Sold Quantity`, `Assigned Quantity`, `Faulty Quantity`).
    - 2-Tab Filter Modal ([`AccessoryUnitFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/AccessoryUnitFilterModal.tsx)) with `Status` (`All`, `Available`, `Assigned`, `Faulty`) and `Duration` (`Today`, `Last 7 days`, `Last 30 days`, `Last 60 days`).
    - Units table displaying `Item ID`, pill status badge, `Added by` author/timestamp, `Sold by`, `Order ID`, and `Linked unit`.
    - 3-Dot row action dropdown with `View`, `Edit`, `Assign to order` (reusing [`AssignOrderModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/AssignOrderModal.tsx)), `Mark as faulty` toggle switch, and `Return to stock` (reusing [`ReturnToStockModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/ReturnToStockModal.tsx)).
    - Top header `Actions ▾` dropdown with `Update stock` (routing to dedicated full-page form) and `Stock threshold` (reusing [`StockThresholdModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/StockThresholdModal.tsx)).
  - **Category Actions & Detail View Suite (Images 1 & 2)**:
    - **Tab 3 Row Action "Edit" -> Edit Category Modal (Image 1)**: Integrated the exact dark modal (`#1C1C1E`, `20px` radius) with `Category name` and `Category description` fields, and side-by-side `Discard` and `Save` buttons with instant state reactivity and toasts.
    - **Tab 3 Row Action "View" -> Category Detail Page (`/inventory/accessories/categories/[categoryId]`, Image 2)**:
      - Top metadata card with category title, description, and author/timestamp info.
      - Double-border container architecture with `Accessories` tab, live search filter, and `Filter ▾` button.
      - 2-Tab Filter Modal ([`CategoryAccessoriesFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/CategoryAccessoriesFilterModal.tsx)) with `Linked boxes` (`All`, `MyBox-standard`, `MyBox-premium`) and `Status` (`All`, `Active`, `Discontinue`).
      - Full accessories table with 3-dot row action menu: `View` (routes to Accessory Detail View), `Edit` (routes to Edit Accessory Page), and `Discontinue` (interactive on/off toggle switch).
      - Right-side Activity History sidebar displaying administrative history entries matching Figma specifications.
  - **Edit Accessory Full-Page View (`/inventory/accessories/[accessoryId]/edit`, Image 3)**:
    - Dedicated edit route displaying `< Edit accessory` header, prefilled `About accessory` card with yellow-bordered auto-generated SKU, category trigger with select popover, amount in ₦, specifications, and media preview with removal badge.
    - `Other` card featuring yellow-bordered `Parts` and `Linked box model` triggers opening Image 3 select popovers.
    - Bottom `Update accessory` submit button with instant validation and feedback.
    - Wired `Edit` redirection on the header of the Accessory Detail View (Image 4) to navigate straight to this edit page.
  - **Update Accessory Stock Full-Page View (`/inventory/accessories/[accessoryId]?view=update-stock`, Image 5)**:
    - Replaced the placeholder modal with a dedicated form view matching the design specification.
    - Header displaying `< Update accessory stock` with automatic back navigation to the units table.
    - `About accessory` card with yellow-bordered `Item ID (Auto-generated)`, `Accessory` name, `Location` selector, and yellow `Scan to add` button.
    - `Parts` card with a 3-part selector dropdown grid.
    - Bottom actions: yellow `Save & Exit` and dark `Save & Continue` buttons with state persistence.
  - **Shell & Navigation Synchronization**:
    - Updated [`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx) to provide `< New accessory` back navigation and dynamic header actions for accessory detail views.

### Added - 2026-10-08
- **Inventory Box Details Spacing & Double-Border Container Architecture**:
  - **Figma Design Alignment for Detail Pages**: Updated [`InventoryUnitDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryUnitDetailView.tsx) and [`InventoryBoxModelDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryBoxModelDetailView.tsx) to match Figma Image 2.
  - **Stacked `View live box` Link**: Relocated the `View live box` link so it is stacked directly underneath `More data about box` in the `Specifications` block, removing the right-aligned push that stretched across the screen.
  - **Double-Border Container Structure**: Implemented the two-tier border layout where the entire lower section (tabs, search bar, filters, and table) is enclosed inside an outer main container (`1px solid rgba(255, 255, 255, 0.08)`, `borderRadius: 16px`, `padding: 24px`), and the table itself is enclosed in an inner table container (`1px solid rgba(255, 255, 255, 0.08)`, `borderRadius: 12px`), properly separating sections.
  - **Breathing Space for Activity History**: Added `28px` right padding to the Left Main Content column across detail pages, creating a clean gap before the vertical border of the Activity History column.

- **Inventory Accessories Management Suite (`/inventory/accessories`, Images 3, 4, 5)**:
  - **Full-Fidelity Accessories Overview (`InventoryAccessoriesView.tsx`, `/inventory/accessories`)**:
    - **Header & 5 Stat Cards**: Implemented top header with `Box accessories` title, subtext, yellow `New accessory` button, white `New category` button, `This week ▾` dropdown, and 5 stat cards (`Total Accessories: 5, +0%`, `Total Accessories Units: 12,000,000, +12%`, `Available Units: 7,935, +12%`, `Installed Units: 30,908, +2%`, `Faulty Units: 2,050, +4%`).
    - **3-Tab Table Navigation**: Seamless switching between `Accessories`, `Stock`, and `Category` views within the double-border container layout.
    - **Tab 1: Accessories Overview (Image 3)**:
      - Complete table featuring image thumbnail, Name, SKU, Category, Linked box, Amount, Status badge, and metrics (No. Available, No. Assigned, No. Installed, No. Faulty).
      - 3-Dot Action menu featuring `View`, `Edit`, and interactive `Discontinue` on/off toggle switch with real-time status toggling, upward flip positioning, and feedback toasts.
      - 3-Tab Filter Modal ([`AccessoriesFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/AccessoriesFilterModal.tsx)) with `Category` (`All`, `Main Module`, `Extension`, `Locks`, `Camera`), `Linked boxes` (`All`, `MyBox-standard`, `MyBox-premium`), and `Status` (`All`, `Active`, `Discontinue`).
    - **Tab 2: Stock by Location (Image 4)**:
      - Granular table featuring image thumbnail, Name, SKU, Category, Linked box, Status badge (`Available`, `Low stock`, `Out of stock`), telemetry counts, and City Location (`Ibariogwa Expressway, Ikeja, Lagos`).
      - 3-Dot Action menu featuring `View` and `Update stock` with interactive modal to modify available quantity in real time.
      - 4-Tab Filter Modal ([`StockFilterModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/accessories/StockFilterModal.tsx)) with `Category` (`All`, `1`, `2`, `4`), `Linked box` (`All`, `Metal`, `Wood`), `Status` (`All`, `Available`, `Low stock`, `Out of stock`), and `Location` (`All`, `Ikeja`, `Awka`, `Onitsha`).
    - **Tab 3: Category Architecture (Image 5)**:
      - Table displaying Category name, Description/SKU, Created author & timestamp (`Aku Cynthia | Jun 24, 2026 | 11:15 AM`), Last updated author & timestamp, and Accessories count.
      - Filter button intentionally omitted matching design specifications.
      - 3-Dot Action menu with `View` and `Edit`.
    - **Interactive Creation Modals**: Added `New accessory` modal and `New category` modal with form controls, automated SKU generation, and immediate dataset reactivity.
    - **Shell & Navigation Synchronization**: Updated [`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx) to provide `'Accessories'` header title and maintain top-level subtab navigation.

- **Inventory Stock by Location Table Navigation to `UpdateModelStockView`**:
  - Connected the 3-dot row action dropdown `Update stock` in [`InventoryBoxesView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryBoxesView.tsx) to directly navigate to `UpdateModelStockView` (`/inventory/boxes/[modelSlug]?view=update-stock&loc=...`) instead of displaying a placeholder toast notification.

- **Global Upward Table Action Dropdown Positioning (Prevention of Clipping & Internal Scrollbars)**:
  - Eliminated dropdown clipping and internal table scrollbars across all tables in [`InventoryBoxesView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryBoxesView.tsx), [`InventoryBoxModelDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryBoxModelDetailView.tsx), [`InventoryUnitDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryUnitDetailView.tsx), [`BoxManagementView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/box/BoxManagementView.tsx), and [`box-management/page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/box-management/page.tsx).
  - Dynamically detects rows near table bottom (`index >= length - 2`) and flips dropdown position upward (`bottom: 100%`, `marginBottom: 4px`, `zIndex: 50`) so dropdowns open cleanly into visible table space above the trigger.

- **Elimination of Nested Dark Container Wrappers & Background Uniformity**:
  - Unified the root shell background in [`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx) to `#0B0B0C` (matching Figma dark mode), darker than the `#111113`/`#121214` sidebar.
  - Stripped out artificial `#0B0B0C` inner wrapper divs and redundant nested paddings from [`InventoryBoxesView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryBoxesView.tsx), [`InventoryBoxModelDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryBoxModelDetailView.tsx), [`InventoryBoxModelFormView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryBoxModelFormView.tsx), [`UpdateModelStockView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/UpdateModelStockView.tsx), and [`InventoryUnitDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryUnitDetailView.tsx). Content now flows seamlessly directly inside `<main>` without "container-in-container" seams.

- **Figma Fidelity Overhaul for `UpdateModelStockView.tsx` (Images 3 & 4)**:
  - **Header Title & Clean Actions**: Updated [`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx) to recognize `?view=update-stock` queries, presenting `< Update model stock` without the yellow `Actions ▾` button.
  - **Figma Floating Labels**: Implemented inside-box floating labels (`10px` tiny label at top-left, `13px` selected value/input underneath) across `Box ID`, `Model`, `Location`, `Battery`, `Door`, `Lock`, and `Hinge`.
  - **Yellow Bordered Scan Button**: Replaced plain scan text with a yellow bordered button (`1px solid #F5C842`, `borderRadius: 6px`, scan icon, hover tint) matching Figma Image 3.
  - **Figma Buttons & Generous Breathing Space**: Restyled `Save & Exit` (yellow) and `Save & Continue` (clean white button matching Figma), with `80px` bottom padding preventing screen edge crowding.

- **Location Units Table "Edit" Action Re-Route**:
  - In [`InventoryBoxModelDetailView.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/InventoryBoxModelDetailView.tsx), re-routed the row 3-dot dropdown `Edit` option from model edit (`/boxes/[modelId]/edit`) to `UpdateModelStockView` (`/boxes/[modelId]?view=update-stock&unitId=...&loc=...`).

- **Unit Detail Header Actions Wiring (`InventoryUnitDetailView.tsx`)**:
  - Re-routed header `Edit` action to open `UpdateModelStockView` (`/inventory/boxes/[modelId]?view=update-stock&unitId=[unitId]`) instead of firing a toast.
  - Connected header `Return to stock` action to open [`ReturnToStockModal.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/ReturnToStockModal.tsx) with reason textarea validation, and shows success toast upon confirmation.

- **Route 404 Resolution & Robust Dynamic Route Hierarchy (`/inventory/boxes/[modelId]/unit/[unitId]`)**:
  - Resolved 404 "Page could not be found" on `/inventory/boxes/mybox-standard/unit/MyBox-123456` by configuring [`page.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/inventory/boxes/[modelId]/unit/[unitId]/page.tsx) as an async Server Component with dynamic parameter unwrapping and a React `<Suspense>` boundary.
  - Added fallback route guards for [`/inventory/boxes/[modelId]/unit`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/inventory/boxes/[modelId]/unit/page.tsx) and [`/inventory/boxes`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/(admin)/inventory/boxes/page.tsx) to prevent unexpected 404 errors when navigating through breadcrumbs or truncated URLs.
  - Updated [`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx) back navigation to ensure clicking the back arrow on a unit detail page returns precisely to the Location Units table (`?view=units`).

- **Inventory Unit Detail View & Universal Parts Suite (`InventoryUnitDetailView.tsx`, Image 2)**:
  - **Live Box IoT Telemetry Redirection**:
    - Connected the `View live box` header link directly to the Box Management details page (`/box-management/${unitId}`), landing directly on the active **Cabinet** tab matching system requirements.
  - **Universal Parts Distribution Sub-Tab (Image 2)**:
    - Implemented dedicated table view for the `Universal` sub-tab displaying components (`Battery`, `Motherboard`) without the redundant `Usage` column present in the `All` view.
    - Integrated row action dropdown featuring:
      - `Replace parts`: opens [`ReplacePartDrawer.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/inventory/boxes/ReplacePartDrawer.tsx) configured for the clicked hardware component with real-time replacement state updates and toast notification.
      - `Mark as faulty`: interactive on/off toggle switch with real-time status toggling between `Good` and `Faulty` and colored feedback toast notifications.
  - **3-Tab Filter Modal Integration (`InventoryPartsFilterModal.tsx`)**:
    - Connected the parts filter modal to apply filtering across:
      - `Components`: `All`, `Battery`, `Lock`, `Hinge`.
      - `Supplier`: `All`, `Aeon Tech`, `XYZ Ltd`.
      - `Status`: `All`, `Good`, `Faulty`.
  - **Placeholder Preparation for Cabinet Tabs (`A1`, `A2`, `A3`)**:
    - Created empty-state containers prepared with table structures and informational cards for upcoming locker compartment configurations.

- **Update Model Stock Suite (`UpdateModelStockView.tsx`, Images 3 & 4)**:
  - Accessible via the `Actions ▾` header dropdown (`Update stock`) in the Location Units Detail View, with direct route support at `/inventory/boxes/[modelId]/update-stock` and persistent back button navigation.
  - Full-fidelity form matching Figma Image 3:
    - **About Box Section**:
      - `Box ID (Auto-generated)` input with active yellow focus/selection border (`#F5C842`).
      - `Model` dropdown trigger displaying selected model (`MyBox-Standard`).
      - `Location` dropdown trigger displaying selected city location (`Ikeja`).
      - `Battery` dropdown trigger displaying selected battery pack (`B-123456`).
      - `Scan to add` yellow button with barcode/scan icon.
    - **Cabinet A1 Parts Section**:
      - `Door` dropdown (`D-123456`).
      - `Lock` dropdown (`L-123456`).
      - `Hinge` dropdown (`H-123456`).
    - **Cabinet A2 Parts Section**:
      - `Door` dropdown (`D-123456`).
      - `Lock` dropdown (`L-123456`).
      - `Hinge` dropdown (`H-123456`).
    - **Action Buttons**:
      - `Save & Exit` (Yellow): saves unit to stock dataset, triggers success confirmation, and redirects back to Location Units view.
      - `Save & Continue` (Secondary dark): saves unit to stock dataset, auto-increments to the next Box ID (`MyBox-123457`), and resets parts for rapid consecutive box provisioning.
  - **Figma Dropdown Picker Popovers (`DropdownPickerModal.tsx`, Image 4)**:
    - Reusable picker popup with dark card styling, search input, and custom radio indicators matching Figma Image 4 for:
      - `Select location` (`Awka`, `Ikeja`).
      - `Select battery` (`B-123456`, `B-123457`).
      - `Select door` (`D-123456`, `D-123457`).
      - `Select lock` (`L-123456`, `L-123457`).
      - `Select hinge` (`H-123456`, `H-123457`).

- **Location Units Table Action Menus & Stock Modals (`InventoryBoxModelDetailView.tsx`, Image 5)**:
  - **3-Dot Action Dropdown Hierarchy (Image 5 Box 2)**:
    - `View`: navigates to `/inventory/boxes/[modelId]/unit/[boxId]`.
    - `Edit`: navigates to `/inventory/boxes/[modelId]/edit`.
    - `Assign to order`: active for available unassigned boxes; incognito/disabled for already assigned/sold/deployed units.
    - `Mark as faulty`: toggle switch with live state update and feedback toast.
    - `Return to stock`: active for deployed/sold/assigned units; incognito/disabled for units already in available stock.
  - **Assign Order Modal (`AssignOrderModal.tsx`, Image 5 Box 1)**:
    - Interactive dialog with `Select order` header, search filter, and radio selection for `O-123456` and `O-123457`, immediately updating unit order assignment.
  - **Return Item to Stock Modal (`ReturnToStockModal.tsx`, Image 5 Boxes 3 & 4)**:
    - Modal dialog featuring `Enter reason for return` textarea, live character counter (`0/150`), and helper text `By returning item to stock, this box would be available for re-sale`.
    - Dynamic incognito/disabled button state when empty; transforms to active bright yellow button (`#F5C842`) once reason text is entered.
  - **Stock Updated Confirmation (`StockUpdatedModal.tsx`, Image 5 Box 5)**:
    - High-fidelity confirmation modal featuring header, custom large teal circle checkmark (`#008080`), and `Item returned to stock successfully` notice with auto-dismiss timer.

### Added - 2026-10-07
- **New & Edit Box Model Provisioning Suite (`InventoryBoxModelFormView.tsx`, `/inventory/boxes/new`, `/inventory/boxes/[modelId]/edit`)**:
  - Implemented full-fidelity Box Model Form supporting both Create (`mode="create"`, Images 1–3) and Edit (`mode="edit"`, Image 4) states matching Figma specifications:
    - **About Box Section**:
      - `SKU (Auto-generated)`: active yellow focus/selection border with persistent code.
      - `Model name`: text input with label and styling tokens.
      - `Material`: dropdown trigger opening popup with `Select material` header, horizontal separator line, and custom radio buttons for `Wood` and `Metal`.
      - `Number of cabinets`: input for locker count.
      - `Amount`: input with right-aligned Nigerian Naira (`₦`) currency symbol.
      - `Specifications`: multiline textarea for technical box details.
      - Media uploader with square `+` action button, image previews, and circular `✕` delete badge matching Image 4.
    - **Parts Section**:
      - `Universal parts`: dropdown popup with search bar and yellow checkmark toggles for Battery, Motherboard, Wheels, Doors, Locks, and Hinge (Image 2).
      - `Cabinet parts`: dropdown popup with search bar and yellow checkmark toggles (Image 3).
    - **Action Triggers**:
      - `Add new model` (create mode) and `Update model` (edit mode) yellow buttons with toast confirmation and router redirection.
- **Dual Detail Views Architecture for Inventory Boxes (`InventoryBoxModelDetailView.tsx`)**:
  - **Model Stock Overview View (Image 5)**:
    - Accessible via "View" action or model row in the "Box models" tab of `InventoryBoxesView`.
    - Top card with box image, carousel dots, `MyBox-Standard` title, `Active` status badge, SKU `MBX-789012`, Material `Wood`, Cabinets `3`, Amount `₦150,000`, and Last updated timestamp.
    - Top header yellow `Actions ▾` button with:
      - `Edit`: direct navigation to `/inventory/boxes/[modelId]/edit`.
      - `Discontinue`: interactive toggle switch on/off with real-time status change and toast notification.
    - 6-Metric Stat Card Grid: `Total locations (7)`, `Available Quantity (7,935)`, `Deployed Quantity (94)`, `Sold Quantity (90)`, `Assigned Quantity (20)`, and `Faulty Quantity (20)`.
    - Locations breakdown table (`Ibariogwa Expressway Ikeja`, `Awka Anambra`, `Onitsha Anambra`) with Status badges (`Available`, `Low stock`, `Out of stock`), telemetry counts, and yellow `View` links.
    - 2-Tab Filter Modal (`InventoryModelStockFilterModal.tsx`) with `Status` (`All`, `Available`, `Low stock`, `Out of stock`) and `Location` (`All`, `Ikeja`, `Awka`, `Onitsha`).
    - Right sidebar with Activity History: `Model name changed`, `Amount updated`, and `Model created`.
  - **Location Units Detail View**:
    - Accessible directly from "Stock by location" tab or by clicking `View` on any location row in the Model Stock Overview.
    - Displays unit-specific telemetry (`Location: Ikeja`, `B-123456`), 5 stat cards, and granular box unit records table with clickable links to `/inventory/boxes/[modelId]/unit/[unitId]`.
    - Seamless switching between Model Overview and Location Units with header back arrow synchronization via `customBack` in `AdminContext`.
- **Integrated Navigation Routing (`InventoryBoxesView.tsx`, `DashboardShell.tsx`, `AdminContext.tsx`)**:
  - Connected `New box model` button to `/inventory/boxes/new`.
  - Connected `Edit` action on box models to `/inventory/boxes/[id]/edit`.
  - Connected `Stock by location` "View" actions directly to `/inventory/boxes/mybox-standard?view=units`.
  - Configured dynamic header titles (`New box model`, `Edit box model`, clean header with Actions for details) and persistent back button routing.

- **Next.js App Router Page Architecture & URL Synchronization**:
  - Implemented dynamic, persistent routing matching standard web application structures:
    - `/dashboard`: Main Overview.
    - `/dashboard/box-management`: Box Management view.
    - `/dashboard/box-management/[id]`: Dedicated Box Details page (e.g. `/dashboard/box-management/MyBox-123456`).
    - `/dashboard/box-registration`: Box Registration & telemetry suite.
    - `/dashboard/users`: User Directory & bulk actions.
    - `/dashboard/users/[id]`: User Profile detail view.
    - `/dashboard/users/[id]/activity`: User Activity history timeline.
    - `/dashboard/users/[id]/activity/[bookingId]`: Individual booking event details.
  - Created [`DashboardShell.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/DashboardShell.tsx) and [`layout.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/app/dashboard/layout.tsx) providing persistent sidebar, dynamic header titles, back arrows, and contextual right sidebar without full-page re-renders.
  - Page reloads now persist exactly on the active page instead of resetting to the dashboard overview.
- **Modular Component Architecture for Box Details View (`src/components/dashboard/box/details/`)**:
  - Deconstructed monolithic 1000+ line `BoxDetailsPageView.tsx` into clean, maintainable, single-responsibility components:
    - [`CabinetsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/box/details/CabinetsTab.tsx): Interactive 2x2 grid and full detail states.
    - [`BookingsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/box/details/BookingsTab.tsx): Bookings metrics and history table.
    - [`BatteryTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/box/details/BatteryTab.tsx): Telemetry, coordinate-grounded charts, and activity grid.
    - [`ReviewsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/box/details/ReviewsTab.tsx): Review stream and rating summary breakdown.
    - [`CodeUsageTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/box/details/CodeUsageTab.tsx): Code audit trail and clickable user links.
    - [`ReportsTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/box/details/ReportsTab.tsx): Incident reports table and 3-dot dropdown popover.
    - [`BoxActivityTab.tsx`](file:///c:/Users/sylve/projects/box2box-admin-dashboard/src/components/dashboard/box/details/BoxActivityTab.tsx): Activity security audit table with colored flags.
- **Interactive Cabinet Info Panel Matching Figma States**:
  - Implemented real-time dynamic panel updates upon clicking any locker door:
    - **Available State (`A4`)**: Green badge, "This cabinet is available for booking", last booking timestamp, usage history metrics, and parts manifest.
    - **Booked State (`A3`)**: Red badge, Booking ID (`#92739`), Customer name (`Aku Cynthia`), Date, Destination mode, Status (`Awaiting drop off`), Rider (`Ahmed Musa`), ETA (`3 mins`), usage history, and parts manifest.
    - **Occupied State (`A5`)**: Amber badge, "This cabinet has been made unavailable by the owner", last available timestamp, usage history, and parts manifest.
    - **Unavailable State (`A6`)**: Gray badge, maintenance alert, last active timestamp, usage history, and parts manifest.
- **Battery Tab Refinements**:
  - **Activity Grid Layout**: Strictly locked to **2 columns and 3 rows** (`repeat(2, minmax(0, 1fr))`) ensuring proper card alignment regardless of viewport width.
  - **Grounded Coordinate Performance Charts**: Added clear, visible Y-axis scales (`0 - 24` hours and `0% - 100%`), dashed horizontal gridlines, tick markers, and grounded baselines across all 3 charts (`Battery activity`, `Battery level trend`, `Drain by compartment`).
- **Global Bottom Spacing Resolution**:
  - Added generous 48px–56px bottom padding to the main scroll container across the dashboard shell, user profile, and box details views, preventing card elements from touching the bottom screen edge.
- **Box Details Sub-Tabs Suite & Filter Systems (`BoxDetailsPageView.tsx`, `BoxTabFilterModal.tsx`)**:
  - **Battery Telemetry & Usage Analytics Tab**:
    - 4 Telemetry stat cards: `Health Status (85%)`, `Charge Cycles (12)`, `Avg. Daily Drain (3.1%)`, and `87%` with `42 days remaining` plus green battery cell status graphic.
    - `Battery performance` grid featuring:
      - `Battery activity`: Stacked 7-day bar chart (Mon-Sun) contrasting `In use` vs `Idle time` with hover tooltip metrics (`In use: 3.5 hrs`, `Idle time: 8.5 hrs`).
      - `Battery level trend`: Smooth spline wave with golden glow gradient and multi-tier grid guidelines.
      - `Drain by compartment`: Bar chart tracking compartments `A1` to `A7` with overhead percentage indicators.
    - `Battery usage by activity`: 6-card breakdown grid (`Lock/Unlock Operations 35%`, `Network Connectivity 25%`, `Display & UI 15%`, `Sensor Monitoring 12%`, `Code Verification 8%`, `Other 5%`) with color-coded progress bars.
    - Dedicated `Duration` Filter Modal (`Today`, `Last 7 days`, `Last 30 days`, `Last 60 days`, `Custom`).
  - **Locker Reviews & Ratings Breakdown Tab**:
    - 4 Stat cards: `7 Days rating (4.5)`, `7 Days cleanliness rating (5.0)`, `7 Days rating count (200)`, `Avg. Daily Drain (3.1%)`.
    - Split-screen layout:
      - Left: User review stream (e.g., Aku Cynthia, Leo Martinez, Nina Patel, Jamal Thompson) with dual Service & Cleanliness star badges and comment logs.
      - Right: `Rating summary` card with huge 4.8/5 score, 5-star distribution bars (5★ to 1★), and 3 telemetry chips (`4.8 Avg Rating`, `99% Uptime`, `108 Uptime/Active`).
    - 3-Tab Filter Modal: `Cleanliness rating` (`All`, `5.0`–`1.0`), `General rating` (`All`, `5.0`–`1.0`), and `Duration`.
  - **Code Usage Audit Tab**:
    - 4 Stat cards: `Total Access (7,935)`, `Successful Access (7,860)`, `Failed Access Attempts (75)`, `Successful Access Rate (93%)`.
    - Access audit table with `Code`, `Cabinet`, `Usage` (pickup/dropoff), clickable underlined `Used by`, and timestamps.
    - 3-Tab Filter Modal: `Cabinet` (`All`, `A3`, `A4`, `A5`), `Usage` (`All`, `Rider pickup`, `Customer pickup`, `Rider dropoff`, `Customer dropoff`), and `Duration`.
  - **Hardware & Security Reports Tab**:
    - 4 Stat cards: `Total Reports (7,935)`, `High Severity (85%)`, `Pending (12)`, `Avg. Time to resolve (16hrs)`.
    - Reports table with Report ID, Title/Description, Category, Booking ID, Date, Severity badges (`High`, `Low`, `Medium`), Status, and Action menu.
    - Interactive 3-dot dropdown popover triggering `View`, `Escalate`, and `Resolve` with instant feedback toast notifications.
    - 3-Tab Filter Modal: `Severity` (`All`, `High`, `Medium`, `Low`), `Status` (`All`, `Pending`, `In progress`, `Escalated`, `Resolved`), and `Duration`.
  - **Box Activity & Audit Trail Tab**:
    - 4 Stat cards: `Total access events (7,935)`, `Successful access attempts (94%)`, `Failed access attempts (90)`, `Security incidents (20)`.
    - Chronological access log table displaying `Cabinet`, `Actor` (with role subtext), `Method` (with timestamp), `Outcome`, `Flag` (colored tags for `Forced access`, `Multiple failures`, `Suspicious`), and `Status`.
    - 6-Tab Filter Modal: `Cabinet`, `Method` (checkboxes for `Code access`, `Owner app`, `Admin override`, `Forced entry`), `Actor`, `Outcome`, `Flag`, and `Duration`.
  - **Clean Header Navigation**:
    - Clean "Filter ▾" button across all active sub-tabs without cluttering secondary descriptors.

### Removed - 2026-10-02
- Cleaned up 11 legacy/unused root components from `src/components/` (`ActivityFeed.tsx`, `FleetTracker.tsx`, `Navbar.tsx`, `NewDispatchModal.tsx`, `OrderDetailModal.tsx`, `OrdersTable.tsx`, `RevenueChart.tsx`, `Sidebar.tsx`, `StatCards.tsx`, `VaultMatrix.tsx`, `WarehouseOverviewBanner.tsx`).

### Verified - 2026-10-02
- Audited and verified `UserProfileDetailView.tsx` modular tables architecture for all sub-tabs (`bookings`, `boxes`, `wallet`, `rewards`, `referrals`, `reports`), confirming independent rendering, complete table headers, and scrollability.
- **Box Registration & Smart Locker Units Management Suite (`BoxRegistrationView.tsx`)**:
  - **Overview Telemetry & Capacity Stat Cards**:
    - `Total Registered Boxes`: 7,935 units (+12% today, 320 cities nationwide).
    - `Active & Online`: 7,412 (93.4% operational uptime with live IoT pinging).
    - `Maintenance & Offline`: Real-time tracking of units undergoing repair or connection loss.
    - `Critical Battery (<20%)`: 18 units with instant technician swap dispatch indicators.
  - **Dual Display Modes (Enterprise Table vs. Visual Locker Grid)**:
    - **Enterprise Table**: Filterable, sortable dataset with Box ID, Serial Number, Owner & Host info, Capacity, Location, Battery percentage, IoT heartbeat, and usage progress bar.
    - **Visual Locker Grid**: Card views featuring official Box2Box wooden cabinet units (`/image/box1.png`) and live door indicators (`A1`, `A2`, `B1`, `B2`).
  - **Comprehensive Unit Inspection Drawer (`BoxDetailModal.tsx`)**:
    - Real-time battery voltage (`12.6V`), solar circuit active charge states, 4G LTE signal telemetry, and internal microclimate sensors (`22.4°C`, `48% humidity`).
    - Interactive cabinet compartment matrix displaying parcel manifests, customer contacts, tracking tokens, and solenoid lock states.
    - **Remote Solenoid Release**: Immediate single-door or master emergency unlock commands dispatched directly to the locker unit.
    - Live audit feed and controller reboot controls.
  - **New Box Unit Provisioning Modal (`RegisterBoxModal.tsx`)**:
    - Hardware registration form for configuring serial numbers, cabinet variants (2/4/6/8 doors), host assignment, GPS coordinates, and 6-digit emergency master bypass PINs.
  - **Keyword-Protected Security Safeguards (`BoxConfirmModal.tsx`)**:
    - Action confirmation modal requiring explicit typing of `disable`, `activate`, `maintenance`, or `unlock all` before critical state alterations take effect.
  - **Cross-Module Dashboard Navigation**:
    - Connected Quick Actions ("Box management" -> `box_regt`) and "Recent Box update" -> `box_regt` for fluid navigation across the admin suite.

### Added - 2026-09-29
- **User Actions Confirmation Modals & Profile Details Suite**:
  - **Keyword-Protected Confirmation Modals (`UserConfirmModal.tsx`)**:
    - Built confirmation dialogs for `suspend`, `delete`, and `reactivate` actions (both single user and bulk).
    - Requires typing the exact keyword (`suspend`, `delete`, `reactivate`, or `suspend all`, `delete all`, `reactivate all`) to enable the action button, preventing accidental account modifications.
    - Matching Figma iconography: Yellow avatar with X for suspension, Red circle with X for deletion, Green circle with checkmark for reactivation.
    - Floating post-action feedback toast notifications ("User suspended", "User deleted", "User reactivated").
  - **Dynamic Multi-Select Bulk Actions Bar**:
    - Floating bar appears above table upon checking 1 or more user checkboxes (`4 of 100 Selected`).
    - Quick bulk triggers: `Delete` (trash icon), `Suspend` (ban icon), `Activate` (check icon).
  - **Full User Profile Details Page (`UserProfileDetailView.tsx`)**:
    - Accessible via "View profile" or clicking any user row.
    - **Header & Profile Card**: Back button (`← Back to Users`), yellow `Action ▾` dropdown button, user avatar with active online green indicator, ID `#1234567879`, active badge, email, phone, location, join date, clickable default locker link (`A5 4567 MyBox locker 232TE6`), delivery mode, and referrer.
    - **Summary Section**: 5 mini stat cards with `Daily ▾` filter (`Total bookings 7,935`, `Success rate 94%`, `Total Spend ₦1.67M`, `Reward Points 270`, `Wallet balance 79.8M`).
    - **Analytics Charts**: Activity chart smooth spline wave, Spending trend spline wave, Booking types 75% Delivery vs 25% Storage semi-circular arc gauge.
    - **Interactive Sub-Tabs**: `Bookings`, `Boxes`, `Wallet`, `Rewards`, `Referrals`, `Reports` with dynamic stat cards and table columns.
    - **Filter Drawer Modal**: Filter by duration (`Today`, `Last 7 days`, `Last 30 days`, `Last 90 days`, `Custom`) with Discard and Save buttons.
    - **Activity History Right Panel**: Chronological event timeline grouped by date (`June 03, 2025`, `June 02, 2025`) with status badges (Resolved, In progress, Pending, Successful).

---

## [0.1.0] - 2026-09-28
### Added
- Initialized Next.js 16.3.6 App Router project with TypeScript and React 19.
- Created Figma authentication pages:
  - `Desktop - Login` (`/login` & `/`)
  - `Desktop - Login - 2fa` (`/login/2fa`)
  - `Desktop - Forgot password` (`/forgot-password`)
  - Container card with surrounding thin white line and center vertical dividing line.

## Batch 41 (2026-12-17) - Invite link fix and Resend invite

- `/admin/activate` reads the token from the `#token=` part of the link (as the backend sends it); `?token=` still works. The token is cleared from the address bar after reading.
- Admin list 3-dots menu: "Resend invite" for admins with status Invited -> `POST /v1/admin/admins/{id}/invitation/resend`. Toast on success; 409 = already activated. Older links stop working.

## Batch 40 (2026-12-17) - Admin invite page and permission-based menu

- New page `src/app/admin/activate/page.tsx` (`/admin/activate?token=...`): the invited admin chooses a password (12+ characters, confirm box) -> `POST /v1/admin/activation/complete` -> sent to `/login?activated=1` (green "Your account is active" note) -> normal login + Google Authenticator setup. Bad/expired links show a clear message; 429 shows "wait 5 minutes".
- `authService.ts`: `activateAdmin`, `isActivationToken`, `MIN_ADMIN_PASSWORD_LENGTH`.
- New `src/lib/auth/permissions.ts`: loads `/v1/admin/auth/me` once per login. Super Admin sees everything. Other admins see Dashboard, Account and Logout, plus Users (`users.view` / `customers.view` / `riders.view` / `owners.view`) and Admin mgt. (`admins.view` / `branches.view`). Sections with no backend permission yet are Super Admin only; add them to `SECTION_PERMISSIONS` when the backend adds permissions.
- Sidebar items, and the header's Countries / Tutorials / Heat Map buttons, follow those rules. `AuthGuard` sends an admin who opens a page they can't see back to `/dashboard`.
- Dev-only preview: `localStorage.setItem('b2b_preview_permissions', '["users.view"]')` then reload, to see the dashboard as a limited admin.

## Batch 39 (2026-12-17) - Live test with a real login

- Account, Users list (tabs, counts, search, summary, statistics) and a customer profile tested with real data: all load.
- `src/lib/api/client.ts`: GET requests now retry twice when the server answers 502/503/504 (the backend sometimes answers 503 when several requests arrive together).
- `AccountView.tsx`: the session log marks a login "Active" only while that session is still in the Active session list (timed-out sessions have no end entry).
- Backend PDF rewritten (`docs/Box2Box-Account-Users-Backend-Requests.pdf`): full cross-check of every Account and Users screen item; removed points the backend already knows (impact %, location, per-type counts); added the live-test findings.

