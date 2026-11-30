<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Box2Box Admin Dashboard Development Rules

## 1. Table Decoupling Rule (App-wide)
- On every screen or page across the entire dashboard that contains a table section, **NEVER** put the filter button, search option, or table title/status tabs inside the same container, card, or section as the table.
- The search input, filter dropdown, and table title/tabs must hang cleanly **above** the table container directly on the page background.
- The table card container itself must only enclose the table rows and table-internal batch action bars (such as "Select all", selection count, and batch update buttons).
- the pagination button must be directly under the table and not inside the container of the table and its two chevron button right next to it not far apart" and this rule

## 2. Box2Box Pulsing Badge Rule
- Every yellow action button across the entire dashboard (whether in its active state or inactive/incognito `#352F17` state) MUST be equipped with the official `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- Every modal pop-up with a save/confirm/action option must have `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- Every red action button (e.g., Delete, Delete card, Delete rule, Sign out, Logout, Deactivate) on modal popups and action bars MUST ALSO contain `<Box2BoxPulsingBadge size={14} inverted={true} />` (or `inverted={false}`).
- Even if a Figma design screenshot appears without the badge, ALWAYS include the pulsing badge unless explicitly told otherwise.

## 3. Standardized Modal Patterns (4 Core Modal Types)
- **Type 1: Selection Dropdown Modal with Checkboxes & Action Buttons** (e.g. `SelectAppModal`, Figma Image 3):
  - **Header**: Title and circular close `(X)` button.
  - **Divider**: Subtle 1px horizontal hairline divider under header.
  - **Checkboxes**: Square checkboxes with 4px border-radius. When checked, filled with vibrant yellow (`#F5C842`) and checkmark icon. Includes `'All'` toggle option.
  - **Action buttons**: Full-width bottom row with neutral dark `Discard` button and vibrant yellow `Save` button with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- **Type 2: Instant-Select Radio Modal without Action Buttons** (e.g. `SelectEarningTypeModal`, `SelectRewardFrequencyModal`, `SelectMeasureModal`, `SelectTimePeriodModal`):
  - **Header**: Question/Title prompt (e.g., `How should points be earned?`, `Select what to measure`) and circular close `(X)` button.
  - **NO action buttons**: Explicitly omit `Discard` and `Save` buttons at the bottom.
  - **Radio list**: Circular radio indicators with yellow dot when active. Clicking any item immediately selects the value and dismisses the modal.
- **Type 3: Categorized Tabbed Modal with Search** (e.g. `SelectUnlockRequirementModal`, `SelectPartModal`):
  - **Category tabs**: Clean text tabs at the top. Active tab text turns vibrant yellow (`#F5C842`) with an indicator line (NEVER wrap in a pill card container).
  - **Search input**: Positioned directly underneath category tabs for real-time item filtering.
  - **Options**: Categorized radio list items with single selection.
- **Type 4: Tabbed Filter Modal** (e.g. `PointsFilterModal`, `ReferralsFilterModal`, `OrdersFilterModal`):
  - **Tabs**: Clean underline text tabs. Active tab changes text color to vibrant yellow (`#F5C842`) with a 2px bottom accent bar. Never wrap in a solid or transparent card pill background.
  - **Filter body**: Checkbox lists and radio options per tab with `'All'` selection toggles.
  - **Action buttons**: Full-width bottom row with `Discard` and yellow `Save` button with `<Box2BoxPulsingBadge size={14} inverted={false} />`.

## 4. Summary Column Standard for Creation Pages
- For creation views (`Create badge`, `Create point earning rule`), the right column is simply a text heading (`Badge summary` / `Rule summary`) with completely empty space below it, separated from the main column by a thin vertical border line (`borderLeft: 1px solid ${borderColor}`, `paddingLeft: 24px`, `alignSelf: stretch`). No cards, mockups, or previews are rendered.

## 5. Form Inactive Button State
- Form submit buttons (`Save & Exit`, `Save & Continue`, `Create rule`, `Update rule`, `Create promotion`, `Create plan`, etc.) must render in a muted/inactive state (`#352F17` background, `#736B42` text, `cursor: not-allowed`) until required form fields are filled, but MUST still be equipped with `<Box2BoxPulsingBadge size={14} inverted={false} />`.
- Once valid/active, the button turns vibrant yellow `#F5C842` / linear-gradient with black text `#000000` and `<Box2BoxPulsingBadge size={14} inverted={false} />`.

## 6. Zero Extra Contrast & Natural Background Rule
- Do NOT add lighter black, elevated dark gray, or extra contrast/texture backgrounds to cards, containers, sections, forms, inputs, search bars, or filter buttons.
- Preserve the original page dark background (clean deep black `#0D0D0E` or transparent). Sections, cards, and input fields are demarcated cleanly using subtle 1px border lines (`rgba(255, 255, 255, 0.08)`) instead of elevated background shades.
- The ONLY elements that carry non-black colors are text typography, action buttons, status pills/badges, and focused modal popups.

## 7. Edge-to-Edge Scrolling Standard
- For horizontal stat card lists and slider carousels (e.g. Dashboard overview, Transactions stat cards), employ edge-to-edge scrolling allowing cards to reach the edge of the screen during drag/scroll without being trapped behind container padding.
- Do NOT wrap the scrollable stat card track inside a general container card or bounding border; let the cards float directly on the page background.

## 8. Standard Modal Sizing & Right-Aligned Controls Rule
- **Fixed Container Height**: Tabbed modals must have a standard fixed container height (e.g. `height: 440px`, `boxSizing: border-box`) and an inner scrollable options area (`flex: 1`, `overflowY: auto`). Switching between tabs with differing numbers of items must NEVER cause the modal container to jump, resize, or shift dimensions.
- **Right-Aligned Indicators**: Option lists (checkboxes and radios) must align the label text to the left and the checkbox/radio indicator to the far right (`display: flex; align-items: center; justify-content: space-between; width: 100%`). Checkboxes and radios must never be positioned before or next to the label text on the left.

## 9. Table Action Dropdown Positioning Rule
- On all data tables across the dashboard that feature a 3-dots action menu (`MoreVertical`), the action dropdown menu must NEVER be clipped by table containers, horizontal scroll wrappers, or go behind other rows or the bottom of the table.
- For rows near the bottom of the table (e.g. `index >= items.length - 2` or `index >= items.length - 1`), the dropdown MUST be positioned upward using `top: 'auto'`, `bottom: '32px'`, and a prominent `zIndex` (`zIndex: 50` or higher).
- Table card containers must have `overflow: 'visible'` (or properly calculate dropdown placement) to ensure all menus render completely on top of the UI.

## 10. Form Input Opaque Background Standard
- Form input elements (text inputs, selects, textareas, date inputs, and floating field containers) across all dashboard forms must NOT be completely transparent or blend indistinguishably into the background.
- All form inputs must feature a distinct, subtle dark opaque fill (`#141416` in dark mode, `#FFFFFF` / `#F9FAFB` in light mode) bounded by the standard 1px border (`rgba(255, 255, 255, 0.08)` in dark mode, `#E5E7EB` in light mode).
- This applies consistently to all creation forms, editing views, and filter inputs across the codebase.

## 11. Independent Static Right Sidebar Scrolling Rule
- On all 2-column or 3-column pages featuring a right sidebar (such as User Profile Detail, Booking Details, Transaction Details, Box Details, Subscription User Details, Revenue Rules Details, Promotion Details, Subscription Plan Details, Admin Details, Support Report Details):
  - The right sidebar (`<aside>`) must remain static and fixed in position while the central/middle content column scrolls.
  - The vertical separating hairline border line (`borderLeft: 1px solid ${borderColor}`) must run continuously from the top header to the bottom of the screen (`height: 100%`).
  - The central/middle content column must scroll independently (`height: 100%; overflowY: 'auto'`), causing its vertical scrollbar to render right at the thin dividing border line, NOT at the right edge of the screen.
  - The right sidebar itself has its own independent scrolling (`height: 100%; overflowY: 'auto'`) only when its own feed (e.g. Activity History) exceeds the viewport height, with its scrollbar positioned at the far right edge of the screen.
  - All scrollbars must be subtle and thin using `.custom-scrollbar` (`scrollbar-width: thin; 5px width`).







k u are just strupid i've accepted it no need to convince me otherwise just learn as you grow up, im still noticing problems and this one is not only noticing you are creating problems from me as you solve the old one i just don't know they are hundreds off them first of all is this table problem, i told you that any table that has a dropdown in the acction button, if you reach the last row and click on the dropdownthe dropdown is not suppose to go like inside the table container it is to be outside or go up if you understand what i mean like look at the first image i uploaded from my left is the image of the view u see when you enter the parts view of the inventory table go to the last tab in the table "supplier", then the action column click on the view option it will open the view "partsupplierdetailview" and fix the table are you seeing the mistake im seeing compare it to the second image i just pasted on my left it is the figma view of that same page what is the difference first of all the top column, it is suppose to be the "ABC ltd" description in a small container on its own then the stat cards stay on their own section without any container or borderline surrounding them so i don't know why e reach your turn you put the description and the stat cards inside a container unlike the original design please fix it and also the table before it was showing three but after this your correction on the right sidebar accross the pages the table is now having problems, so since now it is the table problem we are facing i will be pasting the image of the pages that im seeing thagt problems on especially the pages of the inventory tab and children, so the third image from my left is the view you will seee when you go to the parts page in the inventory tab, go to the category tab table, the action column and click on view and you will see that view "partcategorydetailview.tsx" and as you can seee in the image i snapped it with the error so stop making the table to be scrolloble or slidable accross x or y axis is that clear, stop making the table behave like a container if you are in the last row nd want to click on the action button the dropdown should automatically go up or it should dropdown outside the table is that clear, see the 4th image from my left too that page is also displaying the same problem which is the table being scrollable because of a dropdown is an eyesore it is the view you see when you enter the parts page go to the stock tab and click you will see the view of the 4th image fix the table "partdetailview.tsx" FYI this file is rendering two pages and this two pages is the 4th image and the fifth image also and they both have the table problem, so what is the problem of the fifth image i pasted on my left from the browser look at the 6th image it is the figma design what do you see is the difference is the table the table is non chalant in nature the line seperating each row doesn't touch the end of the table like it is hanging and what is that extraline under the last row please remove it with that underline under the table and before the pagination please remove it and check other tables you designed like that and fix that too and i also noticed something with the pagination after writing this "1 - 100 of 5,000,045" under the table bottom left, the chevron right and left icon that is to control the pagination you push it to the other end of the page it is suppose to come immediately after the number please fix that and i know you have ran similar cases in other pages this other pages i complained abouttheir table also have the same pagination issue better resolve it for me, now look at the sevent image it is the parts main page "inventorypartsview.tsx" is also facing the same table issues that scrolls when you reach the last row which it is not suppose to and it is breaking the table decoupling rule the pagination is suppose to be on its own not inside another container you created for the table please remove the extra container for the table holding the pagination and remove the underline that is before the pagination and stop putting this underline you put directly under a table it is unnecessary too, now look at the 8th image i pasted for you it is the view of the inventory logs now what is wrong with this page is now it is suppose to be dispalying this three beautiful tables but now nothing is showing as you can see i don't know why so please make them visible again, if you have mistakingly deleted the table and the data see it here it is the 9thn image that is the figma image you ccan use it to recreate it from scratch is that okay, if you cannot see what dey wrote clearly just holla, se the remaining images i will be posting all got the same problems with the table its either it is no longer visible or it is finding it difficult to display properly like the tenth image the table in the accessory view is not showing all the table data properly and pagination is missing please include it in this one, it might be it is inside one container as the  table and since the table no dey show well we no come dey see the pagination please obey the rules and decouple the pagination for the table, i set for you all these rule so that incase you are reading through the codebase and you see any block of code or file that is breaking the rule you should fix it but you go see that one now, i don add another page so check am out they are all facing the same problem too, now look at the last image i uploaded it is from my boxes details view still in the inventory tab  "inventoryunitdetailview.tsx" is the one that handles that file in the last image what happens is the table this one it is not scrollable the dropdown just hides behind it on all the tabs please fix it like i said let it perform task like it is suppose to do and let the table display the original data it has to display and remember if the table is not following the decoupling rule from the table title to the table filters and paginations then i think we are good like all this issues with the tables is from the inventory tab what did you do to go and fix a simple rightbar to be static or scrollable you made all this other errors u are just so bad, now what i want you to do before you are done, is to go through all the pages file one by one and check the ones you fucked up their table that is not showing the table visibility very well and it is not following the table decoupling rule, these are the rule i want you to checkout for in all the files that has table in it "
## 1. Table Decoupling Rule (App-wide)
- On every screen or page across the entire dashboard that contains a table section, **NEVER** put the filter button, search option, or table title/status tabs inside the same container, card, or section as the table.
- The search input, filter dropdown, and table title/tabs must hang cleanly **above** the table container directly on the page background.
- The table card container itself must only enclose the table rows and table-internal batch action bars (such as "Select all", selection count, and batch update buttons).
- the pagination button must be directly under the table and not inside the container of the table and its two chevron button right next to it not far apart" and this rule "## 9. Table Action Dropdown Positioning Rule
  - On all data tables across the dashboard that feature a 3-dots action menu (`MoreVertical`), the action dropdown menu must NEVER be clipped by table containers, horizontal scroll wrappers, or go behind other rows or the bottom of the table.
  - For rows near the bottom of the table (e.g. `index >= items.length - 2` or `index >= items.length - 1`), the dropdown MUST be positioned upward using `top: 'auto'`, `bottom: '32px'`, and a prominent `zIndex` (`zIndex: 50` or higher).
  - Table card containers must have `overflow: 'visible'` (or properly calculate dropdown placement) to ensure all menus render completely on top of the UI." is th