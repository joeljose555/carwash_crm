
# Car Wash CRM — Full Implementation Plan for Cursor

## Project overview

A production-ready CRM for small/medium car wash operators covering the full operational loop: customer intake → wash tracking → payment collection → staff management → inventory control → analytics. Built with React 18 + TypeScript + Vite + Tailwind CSS v3.

---

## Part 1 — Project scaffold & tooling

### 1.1 Initialise the project

```
npm create vite@latest carwash-crm -- --template react-ts
cd carwash-crm
npm install
```

Install all dependencies upfront:

```
npm install tailwindcss postcss autoprefixer
npm install react-router-dom
npm install @tanstack/react-table
npm install @tanstack/react-query
npm install react-hook-form
npm install zod @hookform/resolvers
npm install recharts
npm install date-fns
npm install zustand
npm install clsx tailwind-merge
npm install lucide-react
npm install @radix-ui/react-dialog
npm install @radix-ui/react-dropdown-menu
npm install @radix-ui/react-select
npm install @radix-ui/react-tabs
npm install @radix-ui/react-toast
npm install @radix-ui/react-avatar
npm install @radix-ui/react-badge
npm install @radix-ui/react-tooltip
npm install react-dropzone
npm install -D @types/node
```

Run Tailwind init:
```
npx tailwindcss init -p
```

### 1.2 Tailwind config (`tailwind.config.ts`)

Extend the default theme with the brand palette. Add all `./src/**/*.{ts,tsx}` to `content`. Define CSS variables for the colour system inside `@layer base` in `index.css`:

```css
:root {
  --primary: #2563EB;
  --primary-hover: #1D4ED8;
  --primary-light: #EFF6FF;
  --success: #16A34A;
  --success-light: #F0FDF4;
  --warning: #F59E0B;
  --warning-light: #FFFBEB;
  --danger: #DC2626;
  --danger-light: #FEF2F2;
  --bg: #F8FAFC;
  --border: #E2E8F0;
  --text-primary: #0F172A;
  --text-secondary: #64748B;
  --text-muted: #94A3B8;
  --surface: #FFFFFF;
  --sidebar-width: 240px;
}
```

### 1.3 Folder structure

```
src/
├── assets/
├── components/
│   ├── ui/               # Primitive components (Button, Badge, Modal, etc.)
│   ├── layout/           # AppShell, Sidebar, TopBar
│   ├── customers/        # CustomerCard, CustomerModal, CustomerList
│   ├── bookings/         # BookingCard, BookingModal, CalendarView
│   ├── staff/            # StaffCard, StaffModal, ShiftSchedule
│   ├── payments/         # PaymentRow, PaymentModal, ReceiptView
│   ├── inventory/        # InventoryTable, StockAlert, ProductModal
│   ├── reports/          # Charts, KPICard, ExportButton
│   └── shared/           # SearchBar, StatusBadge, EmptyState, Loader
├── pages/
│   ├── Dashboard.tsx
│   ├── Customers.tsx
│   ├── Bookings.tsx
│   ├── Staff.tsx
│   ├── Payments.tsx
│   ├── Reports.tsx
│   └── Settings.tsx
├── store/                # Zustand stores
│   ├── customerStore.ts
│   ├── bookingStore.ts
│   ├── staffStore.ts
│   ├── paymentStore.ts
│   ├── inventoryStore.ts
│   └── uiStore.ts
├── hooks/                # Custom React hooks
├── lib/
│   ├── utils.ts          # clsx/tw-merge helpers
│   ├── validators.ts     # Zod schemas
│   ├── mockData.ts       # Seed data for all entities
│   └── constants.ts      # Wash packages, statuses, enums
├── types/
│   └── index.ts          # All TypeScript interfaces
├── router.tsx
└── main.tsx
```

---

## Part 2 — Data models (TypeScript types)

Define all interfaces in `src/types/index.ts`:

### Customer
```ts
interface Customer {
  id: string
  name: string
  phone: string
  email?: string
  whatsappEnabled: boolean
  loyaltyPoints: number
  totalVisits: number
  totalSpent: number
  createdAt: string
  notes?: string
  vehicles: Vehicle[]
  tags: CustomerTag[]          // e.g. "VIP", "Fleet", "Regular"
}
```

### Vehicle
```ts
interface Vehicle {
  id: string
  customerId: string
  make: string
  model: string
  year: number
  color: string
  licensePlate: string
  vehicleType: 'sedan' | 'suv' | 'truck' | 'van' | 'motorcycle'
  photos: string[]             // base64 or URL
  washHistory: WashRecord[]
}
```

### WashRecord / Booking
```ts
interface Booking {
  id: string
  customerId: string
  vehicleId: string
  staffId: string
  packageId: string
  status: WashStatus           // 'queued' | 'in_progress' | 'done' | 'paid' | 'cancelled'
  scheduledAt: string
  startedAt?: string
  completedAt?: string
  beforePhotos: string[]
  afterPhotos: string[]
  addons: Addon[]
  notes?: string
  totalAmount: number
  paymentStatus: 'unpaid' | 'partial' | 'paid'
}
```

### WashPackage
```ts
interface WashPackage {
  id: string
  name: string                 // "Express", "Standard", "Premium", "Detailing"
  description: string
  price: number
  duration: number             // minutes
  includedServices: string[]
  color: string                // for UI badge
}
```

### Staff / Employee
```ts
interface StaffMember {
  id: string
  name: string
  phone: string
  email: string
  role: 'washer' | 'supervisor' | 'cashier' | 'manager'
  status: 'active' | 'inactive' | 'on_leave'
  avatar?: string
  hireDate: string
  hourlyRate: number
  shifts: Shift[]
  performanceMetrics: StaffMetrics
}

interface Shift {
  id: string
  staffId: string
  date: string
  startTime: string
  endTime: string
  washesCompleted: number
}

interface StaffMetrics {
  avgWashTime: number          // minutes
  totalWashesThisMonth: number
  customerRating: number       // 1-5
  attendanceRate: number       // %
}
```

### Payment
```ts
interface Payment {
  id: string
  bookingId: string
  customerId: string
  amount: number
  method: 'cash' | 'card' | 'upi' | 'wallet'
  status: 'pending' | 'completed' | 'refunded'
  transactionRef?: string
  paidAt: string
  receiptNumber: string
  discount?: Discount
}

interface Discount {
  type: 'percent' | 'flat'
  value: number
  reason: string
}
```

### Inventory
```ts
interface InventoryItem {
  id: string
  name: string
  category: 'chemical' | 'equipment' | 'consumable' | 'accessory'
  sku: string
  unit: string                 // "litre", "piece", "kg"
  currentStock: number
  minStockLevel: number        // triggers alert
  maxStockLevel: number
  costPerUnit: number
  supplier?: string
  lastRestockedAt?: string
  usagePerWash?: number        // for auto-deduction
}
```

---

## Part 3 — State management (Zustand stores)

Each store lives in `src/store/`. Use the `immer` middleware pattern for nested updates.

### `customerStore.ts`
- State: `customers[]`, `selectedCustomerId`, `searchQuery`, `filters`
- Actions: `addCustomer`, `updateCustomer`, `deleteCustomer`, `setSearch`, `setFilter`
- Derived: `filteredCustomers`, `getCustomerById`

### `bookingStore.ts`
- State: `bookings[]`, `activeBookings` (computed), `todayQueue`
- Actions: `createBooking`, `updateStatus`, `assignStaff`, `addPhoto`, `completeBooking`
- Derived: `bookingsByDate`, `pendingPayments`, `liveQueue`

### `staffStore.ts`
- State: `staff[]`, `shifts[]`, `selectedStaffId`
- Actions: `addStaff`, `updateStaff`, `logShift`, `updateStatus`
- Derived: `activeStaff`, `staffPerformance`

### `paymentStore.ts`
- State: `payments[]`, `pendingPayments`
- Actions: `recordPayment`, `issueRefund`, `applyDiscount`
- Derived: `todayRevenue`, `monthRevenue`, `revenueByMethod`

### `inventoryStore.ts`
- State: `items[]`, `lowStockAlerts`
- Actions: `addItem`, `updateStock`, `restock`, `deductForWash`
- Derived: `criticalItems`, `stockValue`

### `uiStore.ts`
- State: `sidebarOpen`, `activeModal`, `toastQueue`, `theme`
- Actions: `openModal`, `closeModal`, `showToast`, `toggleSidebar`

---

## Part 4 — Routing

In `src/router.tsx`, define routes using `react-router-dom` v6:

```
/                   → redirect to /dashboard
/dashboard          → Dashboard page
/customers          → Customers page (list + expandable cards)
/customers/:id      → Customer detail page (optional deep-link)
/bookings           → Bookings page (queue + calendar toggle)
/bookings/:id       → Booking detail
/staff              → Staff page
/staff/:id          → Staff detail + schedule
/payments           → Payments page
/payments/:id       → Payment detail + receipt
/reports            → Reports page
/settings           → Settings page
```

Wrap the entire app in an `AppShell` layout component that renders the sidebar and the `<Outlet />`.

---

## Part 5 — Layout components

### `AppShell.tsx`
- Renders `<Sidebar />` on the left (fixed, `w-[240px]`)
- Renders `<TopBar />` across the top of the content area
- Renders `<main>` with the page content
- On mobile: sidebar collapses to icon-only or a drawer

### `Sidebar.tsx`
Nav items with icon + label:
- Dashboard (`LayoutDashboard`)
- Customers (`Users`)
- Bookings (`CalendarDays`)
- Staff (`UserCheck`)
- Payments (`CreditCard`)
- Reports (`BarChart3`)
- Settings (`Settings`)

Each nav item: active state uses `bg-primary-light text-primary font-medium`. Inactive: `text-text-secondary hover:bg-gray-100`.

Bottom of sidebar: user avatar, name, role pill, logout button.

### `TopBar.tsx`
- Page title (derived from route)
- Global search bar (searches customers + bookings + payments)
- Notification bell (low stock alerts, pending payments, shift reminders)
- Quick-action button: "+ New Booking" (opens booking modal)
- User avatar dropdown

---

## Part 6 — Page implementations

### 6.1 Dashboard (`/dashboard`)

Layout: 4 KPI cards across the top, then a 2-column grid (charts left, activity feed right), then a live queue strip at the bottom.

KPI cards (pulled from stores):
- Today's Revenue (with delta vs yesterday)
- Cars Washed Today (with progress bar vs daily target)
- Active Queue Length (with estimated wait time)
- Pending Payments (total amount outstanding)

Charts section (use Recharts):
- Revenue trend: `LineChart` — past 30 days daily revenue
- Wash package breakdown: `PieChart` — % of each package sold this week
- Staff performance: `BarChart` — washes per staff member this week
- Peak hours heatmap: `BarChart` — cars by hour of day

Activity feed (right column):
- Real-time list of recent status changes: "Toyota Camry → In Progress · 2 min ago"
- New payments received
- Low stock alerts
- New customer registrations

Live queue strip (bottom):
- Horizontal scrollable row of wash status cards
- Each card: vehicle info, package, assigned staff, timer, status pill
- Click to update status inline

### 6.2 Customers (`/customers`)

This is the main homepage view described in the brief.

**Top controls:**
- Search input (filters by name, phone, vehicle plate)
- Filter dropdown: All / VIP / Fleet / New (this month)
- Sort: Last visit / Name / Total spent
- "+ Add Customer" large card button (fixed or at top of list)

**Customer card list:**

Each card (collapsed state):
- Left: customer avatar with initials
- Customer name + phone + email
- Vehicle make/model/plate (if multiple vehicles, show primary + "+N more")
- Wash status badge: `Queued` / `In Progress` / `Done` / `Awaiting Payment`
- Quick actions row: "Update Status" dropdown, "Collect Payment" button, "WhatsApp" icon button
- Chevron to expand

Card (expanded state):
- Full customer details section
- All vehicles listed with photos (use `react-dropzone` placeholders)
- Wash history table (last 5 records): date, package, amount, staff
- Loyalty points display with tier badge (Bronze/Silver/Gold)
- Notes field (inline editable)
- "View Full Profile" link → `/customers/:id`

**Add Customer modal** (triggered by the large "+" card):

Step 1 — Customer details:
- Full name (required)
- Phone number (required, validated)
- Email (optional)
- WhatsApp toggle (if enabled, phone used for WA notifications)
- Notes textarea

Step 2 — Vehicle details:
- Make, Model, Year (select/autocomplete)
- Colour
- License plate (required)
- Vehicle type (Sedan / SUV / Truck / Van / Motorcycle) — icon picker
- Upload before photo

Step 3 — Wash options:
- Package selector: card-style picker showing Express / Standard / Premium / Detailing with prices
- Add-ons: checkboxes for Interior Vacuum, Tyre Shine, Dashboard Polish, Wax Coat, Engine Clean
- Assign staff: dropdown of active staff on shift
- Estimated pickup time
- Notes for washer

Bottom of modal: total price display, "Create & Add to Queue" CTA, "Save as Draft" secondary.

### 6.3 Bookings (`/bookings`)

Toggle between two views (tabs or segmented control):

**Queue view** (default):
- Kanban-style columns: `Queued` → `In Progress` → `Done` → `Paid`
- Cards are draggable between columns (use HTML5 drag-and-drop or a simple library)
- Each card: vehicle, customer, package, timer (started-at countdown), staff initials badge
- Column headers show count + total value

**Calendar view:**
- Weekly calendar grid (Mon–Sun)
- Each booking appears as a colour-coded block (colour = package type)
- Click a block → booking detail panel slides in from right
- Time slots show staff availability

**Booking detail panel:**
- Before/after photo upload section
- Status update with timestamp log
- Staff reassignment dropdown
- Add-on modifications
- Payment status + collect payment button
- Notes log (timestamped)

### 6.4 Staff (`/staff`)

**Staff list grid** (card layout, 3 columns):
Each card: avatar, name, role badge, status pill (Active/On Leave), today's washes count, avg wash time, shift start/end.

Click card → Staff detail page:
- Personal info + edit form
- option to mark staff attendance


**Add/Edit Staff modal:**
- Personal details
- Role selector
- Hourly rate
- Upload avatar

### 6.5 Payments (`/payments`)

**Top KPI strip:** Today's collected, This week, Pending, Refunds issued.

**Filter controls:** Date range picker, payment method filter, status filter.

**Payments table** (using `@tanstack/react-table`):
Columns: Receipt #, Customer, Vehicle, Package, Amount, Method, Status, Date, Actions.
- Sortable columns
- Row click → payment detail / receipt view
- "Collect Payment" button on unpaid rows

**Collect Payment modal:**
- Show booking summary (customer, vehicle, package, add-ons)
- Editable amount (discount field)
- Payment method selector: Cash / Card / UPI / Wallet (visual button group)
- UPI QR code placeholder (for future integration)
- Transaction reference input (for card/UPI)
- "Issue Receipt" generates a printable receipt view

**Receipt view:**
- Shop name + logo
- Receipt number + date/time
- Customer details
- Itemised: package + add-ons
- Discount line
- Total
- Payment method
- "Print" button (`window.print()` with print stylesheet)
- "Send via WhatsApp" button (opens `https://wa.me/PHONE?text=RECEIPT_TEXT`)

### 6.6 Reports (`/reports`)

Date range selector at top (presets: Today / This Week / This Month / Last Month / Custom).

Sections:
1. Revenue overview: total, avg per car, avg ticket size, growth %
2. Package performance: table + bar chart — units sold, revenue, % of total per package
3. Staff performance: leaderboard table — washes completed, avg time, revenue attributed, rating
4. Customer insights: new vs returning ratio, top customers by spend, churn (no visit in 60+ days)
5. Inventory consumption: usage this period per product, cost of materials per wash
6. Export section: "Export CSV" and "Export PDF" buttons (CSV built in-browser, PDF via `window.print()`)

### 6.7 Settings (`/settings`)

Tabs:
- **Business info**: Shop name, address, logo upload, operating hours, currency symbol
- **Wash packages**: CRUD table for packages — name, description, price, duration, colour
- **Notification templates**: WhatsApp message templates for booking confirmation, ready notification, payment receipt (editable text with `{customerName}`, `{vehiclePlate}` tokens)
- **Loyalty program**: Toggle on/off, points per ₹ spent, redemption ratio, tier thresholds
- **Staff roles**: Role definitions and permissions matrix
- **Inventory alerts**: Set low-stock thresholds per item
- **Data management**: Export all data as JSON, reset mock data

---

## Part 7 — UI component library (`src/components/ui/`)

Build these primitive components first — everything else composes from them.

### Button
Props: `variant` (primary | secondary | ghost | danger), `size` (sm | md | lg), `loading`, `icon`, `disabled`. Use `clsx` + `tailwind-merge` for class composition.

### Badge / StatusBadge
Map wash statuses to colours:
- `queued` → blue pill
- `in_progress` → amber pill with pulsing dot
- `done` → green pill
- `paid` → teal pill
- `cancelled` → gray pill

### Modal
Wrap `@radix-ui/react-dialog`. Support `size` prop (sm/md/lg/xl). Trap focus, close on Escape, blur backdrop.

### Card
Base card with optional hover state, expandable content slot, action footer slot.

### Input / Select / Textarea
Consistent 40px height inputs with label, error message, helper text. Use `react-hook-form` register.

### SearchInput
Debounced (300ms) text input that dispatches to store filter. Shows clear button when non-empty.

### Avatar
Initials fallback if no image. Sizes: sm (24px), md (32px), lg (40px), xl (64px). Status dot variant.

### Toast
Use `@radix-ui/react-toast`. Queue-based. Variants: success, warning, error, info.

### EmptyState
Icon + heading + subtext + optional CTA button. Used in every list when empty.

### DataTable
Wrap `@tanstack/react-table`. Support: column sorting, pagination, row selection, loading skeleton rows.

### PhotoUpload
Wrap `react-dropzone`. Shows preview thumbnails, remove button, drag-over state. Accepts jpg/png, max 5MB.

### StepModal
Multi-step modal wrapper with step indicator (dots or numbered), back/next navigation, form validation per step before advancing.

---

## Part 8 — Missing features identified (added to plan)

Beyond the original brief, the following are necessary for a viable product:

**Loyalty programme:** Points earned per visit. Display tier (Bronze / Silver / Gold) on customer cards. Redemption during payment flow.

**WhatsApp notifications:** Three trigger points — (1) booking confirmed, (2) car ready for pickup, (3) receipt sent. Use `window.open('https://wa.me/...')` to open WA Web with pre-filled text. Template management in Settings.

**Before/After photo capture:** Upload slots on every booking. Shown in customer history. Protects operator from damage disputes.

**Live wash timer:** Each `in_progress` card shows elapsed time since status change. Color changes amber → red if over expected duration.



**Daily target tracker:** Configurable wash target in Settings. Dashboard shows progress bar.

**Offline-first with `localStorage`:** Since this is a browser app with Zustand, persist all stores to `localStorage` via the `zustand/middleware` persist middleware. This means the app works without a backend.

**Print stylesheet:** A `@media print` CSS block that hides the sidebar, topbar, and navigation and renders receipts cleanly on A4/letter.

**Quick status update from queue strip:** On Dashboard, each queue card has a one-click "Mark Done" + "Collect Payment" without navigating away.

---

## Part 9 — Mock data (`src/lib/mockData.ts`)

Generate realistic seed data for development:
- 20 customers, each with 1–3 vehicles
- 50 bookings across the last 30 days (mix of statuses)
- 6 staff members with shifts for the current week
- 30 payments (some pending, some completed)
- 12 inventory items with varying stock levels (2 below minimum)
- 4 wash packages: Express (₹299), Standard (₹499), Premium (₹799), Detailing (₹1,999)
- 6 add-ons: Interior Vacuum (₹99), Tyre Shine (₹79), Dashboard Polish (₹99), Wax Coat (₹149), Engine Clean (₹299), Fragrance (₹49)

Use Indian names, vehicles, and pricing since the operator is in Bengaluru.

---

## Part 10 — Implementation sequence for Cursor

Work in this exact order to avoid build-up of broken dependencies:

1. Scaffold project + install deps + configure Tailwind + set CSS variables
2. Define all TypeScript types in `src/types/index.ts`
3. Define all constants (packages, statuses, roles) in `src/lib/constants.ts`
4. Write mock data in `src/lib/mockData.ts`
5. Build all Zustand stores (no UI yet)
6. Build `src/lib/utils.ts` (clsx/twMerge helpers)
7. Build all UI primitives (Button, Badge, Input, Modal, Card, Avatar, Toast, Table, EmptyState)
8. Build AppShell + Sidebar + TopBar layout
9. Set up react-router-dom with all routes
10. Build Dashboard page (KPI cards + charts + live queue strip)
11. Build Customers page (card list + expandable cards + Add Customer modal — all 3 steps)
12. Build Bookings page (queue kanban + calendar toggle)
13. Build Staff page (grid + shift schedule)
14. Build Payments page (table + collect payment modal + receipt view)
15. Build Reports page (all charts + export)
16. Build Settings page (all tabs)
17. Wire WhatsApp notification buttons
18. Add localStorage persistence to all Zustand stores
19. Add print stylesheet for receipts
20. Final: responsive polish for tablet viewport (1024px breakpoint — sidebar collapses)

---

## Part 11 — Cursor-specific instructions

When working in Cursor, give it these instructions per task:

- Always import types from `@/types` using the path alias (configure `@` → `src/` in `vite.config.ts` and `tsconfig.json`)
- Always use `clsx` + `tailwind-merge` via the `cn()` helper from `@/lib/utils` — never concatenate Tailwind classes with template strings
- All form components use `react-hook-form` + `zod` validation — never use uncontrolled inputs
- Never use inline styles — use only Tailwind utility classes or CSS variables
- Every list view must have an `EmptyState` fallback
- Every async operation must have a loading state (skeleton or spinner)
- Every destructive action (delete customer, cancel booking, issue refund) must show a confirmation dialog before executing

---

Now here's a visual map of the full system architecture:---

The plan is structured so you can hand it to Cursor in layers — scaffold first, types second, stores third, then components top-down. A few highlights on decisions made beyond your original brief:

The **3-step modal** for adding customers follows the HouseCall Pro / Jobber pattern — breaking a large form into logical chunks (who → what car → what service) dramatically reduces abandonment vs one long scroll.

The **Kanban board for bookings** is the most operationally useful view for a busy car wash — staff can see the entire queue at a glance and drag cards as work progresses, without hunting through a list.

**WhatsApp integration** uses `wa.me` deep links rather than the API — zero cost, zero setup, works on day one. The receipt message is pre-formatted with customer name, vehicle, service, amount, and a thank-you note.

**Inventory auto-deduction** (when a wash is marked done) solves a real pain point: operators constantly lose track of chemical usage. The package → product mapping in Settings makes this configurable without code changes.

**localStorage persistence** via Zustand's persist middleware means the app is fully functional from day one without any backend — operators can start entering data immediately, and you can add a real API layer later without changing any component code.