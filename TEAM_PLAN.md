# Mobile Web App Plan & Team Feature Distribution

> **Product:** Family Dinner Co-Decision, Surplus Matching & Refrigerated Locker Pickup
> **Target Device:** **Phone-first Web App** (`390–430 px` primary viewport, 1-hand bottom navigation bar, also centered cleanly on desktop for demos)
> **Stack:** Next.js (App Router, TypeScript), Tailwind CSS (**Furrow** design tokens), Gemma API (with strict `30 RPM / 16K TPM / 14.4K RPD` server guard), Upstash Redis / Vercel Blob, Vercel.

---

## 1. Phone-First App Layout & User Flow

Designed like a native mobile app with a **fixed bottom tab bar** (4 thumb-reachable tabs) and zero login friction:

| Bottom Tab | Route | Purpose (Maps to Your 7 Steps) |
| :--- | :--- | :--- |
| **Today** | `/` | Daily dinner status, food-waste saved (`g`), quick shortcuts to Morning AI / Vote / Pickup |
| **Family** | `/family` | **Step 1:** Register each member's likes, dislikes, allergies, and family dinner budget (`¥`) |
| **Menu AI** | `/planner` → `/vote/[roomId]` | **Steps 3–4:** Morning AI dinner suggestions (from family + live supply) → 1-tap family voting |
| **Pickup** | `/checkout` → `/order/[orderId]` | **Steps 6–7:** Select train station / supermarket refrigerated locker → Evening Unlock PIN/QR + recipe |

*(Secondary operational routes accessed from Home/Header, not cluttering the bottom bar: **`/supply`** for Step 2 Live Supermarket & Farmer Surplus, **`/kitchen`** for Step 5–6 Same-Day Factory & Locker Dispatch, and **`/admin`** for internal LLM quota monitoring.)*

```mermaid
flowchart TD
    S1["Step 1: /family\nPreferences, Allergies & ¥ Budget"] --> S3["Step 3: /planner\nMorning AI Dinner Suggestions"]
    S2["Step 2: /supply\nSupermarket Stock + Farmer Surplus"] --> S3
    S3 --> S4["Step 4: /vote/[roomId]\nFamily 1-Tap Vote + LINE Share"]
    S4 --> S6a["Step 6a: /checkout\nPick Station / Market Locker + Slot"]
    S6a --> S5["Step 5–6b: /kitchen\nCollect -> Factory Prep -> Load Locker"]
    S5 -->|"Locker PIN + Alert"| S7["Step 7: /order/[orderId]\nEvening Locker Pickup + 15-min Recipe"]
```

---

## 2. Feature Distribution (2-Developer Split — Zero Merge Conflicts)

### Phase 0 — Shared Contract First (Together on `main`, ~30 min)
Before branching, lock these **3 shared files** so both developers can build and test in parallel without waiting on each other:
1. **`src/data/nasu-catalog.ts`** — Shared types & seed data:
   * `FamilyMember` & `FamilyProfile` (default 4-person family + `¥2,500` budget)
   * `SupplyItem` (supermarket inventory + local farmer imperfect/surplus produce with `wasteSavedG` & `inStock`)
   * `LockerLocation` (train station & supermarket refrigerated lockers)
   * `MealKit` (linked to `supplyIds`, `allergens`, `priceJpy`, `wasteSavedG`, `image`)
2. **`src/lib/store.ts`** — Shared state functions (`getFamily`, `saveFamily`, `getSupply`, `toggleSupplyStock`, `createVoteRoom`, `castVote`, `createLockerOrder`, `updateOrderStatus`).
3. **`src/components/MobileNav.tsx` + `src/app/layout.tsx`** — Phone-first shell (`max-w-md mx-auto` mobile frame on desktop or responsive mobile-first container + fixed bottom tab bar).

---

### Track A — Developer 1: **Family, Morning AI & Voting** (Steps 1, 3, 4)

| Feature | Owned Files (No overlap with Track B) | Done Criteria |
| :--- | :--- | :--- |
| **A1. Phone Home Dashboard** | `src/app/page.tsx` | Mobile-first "Today's Dinner" status card, waste-saved metric (`g`), quick links to Family / Morning AI / Supply / Locker Pickup. |
| **A2. Family Profiles & Budget** | `src/app/family/page.tsx`, `src/app/api/family/route.ts` | Add/edit/remove family members; toggle allergies (*Dairy, Egg, Wheat, Soy, Peanut*); set likes/dislikes & family dinner budget (`¥`). |
| **A3. Morning AI Menu Suggestions** | `src/app/planner/page.tsx`, `src/components/NasuChatBox.tsx`, `src/lib/gemma.ts`, `src/app/api/chat/route.ts` | 1-tap **"Generate Today's Morning Menu"** button + chat refinement. Reads `/api/family` + `/api/supply`, respects allergies & budget, shows **waste-saved tags**, and launches voting. |
| **A4. 1-Tap Family Voting** | `src/app/vote/[roomId]/page.tsx`, `src/app/api/vote/**` | Phone-friendly dish cards using registered family member chips, 2s live sync, QR + **Share to LINE**, and **"Confirm Winner → Pick Locker"** link to `/checkout?kits=...&room=...`. |

---

### Track B — Developer 2: **Surplus Supply, Locker Pickup & Factory Ops** (Steps 2, 5, 6, 7)

| Feature | Owned Files (No overlap with Track A) | Done Criteria |
| :--- | :--- | :--- |
| **B1. Live Supply & Surplus Feed** | `src/app/supply/page.tsx`, `src/app/api/supply/route.ts`, `src/components/NasuSurveyMap.tsx` | Displays Supermarket Inventory + Farmer Imperfect/Surplus Produce with discount & `g` rescued. Includes 1-tap **In Stock / Low / Sold Out** demo toggles that immediately affect Track A's AI suggestions. |
| **B2. Refrigerated Locker Checkout** | `src/app/checkout/page.tsx`, `src/app/api/orders/route.ts` | Mobile locker selector (**Train Stations** & **Supermarkets**), evening pickup slot (`17:30–19:00`, `19:00–20:30`, `20:30–22:00`), `¥0` locker fee, waste-saved summary, 1-tap confirm. |
| **B3. Same-Day Factory & Locker Ops** | `src/app/kitchen/page.tsx`, `src/app/api/orders/[orderId]/route.ts`, `src/app/api/notifications/route.ts` | Aggregates confirmed orders into *Farmer Surplus Pickup* & *Supermarket Pickup* lists; 3-stage staff buttons (**Collected → Factory Prep → Loaded in Locker**); generates a **6-digit Locker PIN** + fires live family alert. |
| **B4. Evening Pickup Pass & Recipe** | `src/app/order/[orderId]/page.tsx` | Mobile **Refrigerated Locker Pass** (Location, Locker `#`, Unlock PIN + QR code, pickup window), live 4-stage progress bar, 15-min cooking steps, and food-waste-saved card. |

*(If a 3rd teammate joins later: split Track B cleanly into **Dev 2 = B1 + B2 (Supply & Locker Checkout)** and **Dev 3 = B3 + B4 (Factory Ops & Pickup Pass)**.)*

---

## 3. Only 2 Handoff Interfaces Between Developers

Because each track owns separate folders, you only need to agree on **2 contracts**:
1. **`GET /api/supply` (Built by Track B → Consumed by Track A):** Returns the list of currently `inStock` supermarket & farmer surplus items so the Morning AI only suggests dishes with available ingredients.
2. **`/checkout?kits=<kitId>&room=<roomId>` (Linked by Track A → Handled by Track B):** Track A's voting winner button navigates to Track B's locker reservation page with the winning `kitId`.

---

## 4. Suggested Schedule & Git Workflow

### Milestones (2–3 Short Work Sessions)
1. **Session 1 (Together — 30 min):** Merge Phase 0 shared types, `store.ts` stubs, and mobile bottom-bar layout to `main`.
2. **Session 2 (Parallel — 2–3 hrs):**
   * Dev 1 builds `feat/family-ai-vote` (A1–A4).
   * Dev 2 builds `feat/supply-locker-factory` (B1–B4).
3. **Session 3 (Integration & Phone Test — 45 min):**
   * Merge both branches into `main`, verify `npm run test:rate-limit && npm run build`.
   * Deploy to Vercel and run a full **phone-to-phone dry run**: set family allergy → toggle surplus item → generate Morning AI menu → vote on 2 phones → pick station locker → mark "Loaded in Locker" on `/kitchen` → open Locker Unlock PIN pass!

### Kanban + Feature Branch Workflow (4 Steps)

1. **Pull a card into `In Progress`:** Pick the top priority issue from `Ready` on GitHub, assign yourself, and move it to `In Progress`.
2. **Create a matching feature branch:** Name it after the issue ID so GitHub links them automatically:
   ```bash
   git checkout main && git pull origin main
   git checkout -b feat/<issue-id>-<short-name>
   ```
3. **Move to `In Review` when opening a PR:** Push your branch, open a Pull Request into `main` with `Closes #<issue-id>` (auto-filled by `.github/pull_request_template.md`), and slide the card to `In Review`.
4. **Move to `Testing / QA` → `Done`:** After review & merge into `main`, verify on the Vercel live/preview URL on a phone, then move the card to `Done`.

### Kanban Board Cards & Linked Branch Names

| Issue | Track | Card Title | Branch Name |
| :--- | :--- | :--- | :--- |
| **#1** | Phase 0 | Phone-first app shell, bottom tab nav & shared v2 types/store | `feat/1-mobile-shell-shared-types` |
| **#2** | Track A | Mobile Home Dashboard & daily dinner status (`/`) | `feat/2-mobile-home-dashboard` |
| **#3** | Track A | Family profiles, allergies & dinner budget (`/family`) | `feat/3-family-profiles-budget` |
| **#4** | Track A | Morning AI dinner suggestions (`/planner` + Gemma) | `feat/4-morning-ai-suggestions` |
| **#5** | Track A | 1-tap family voting room & LINE share (`/vote/[roomId]`) | `feat/5-family-voting-room` |
| **#6** | Track B | Live supermarket inventory & farmer surplus feed (`/supply`) | `feat/6-live-surplus-supply` |
| **#7** | Track B | Refrigerated locker selector & checkout (`/checkout`) | `feat/7-refrigerated-locker-checkout` |
| **#8** | Track B | Same-day factory prep & locker dispatch board (`/kitchen`) | `feat/8-factory-locker-dispatch` |
| **#9** | Track B | Evening locker pickup pass (PIN/QR) & recipe (`/order/[orderId]`) | `feat/9-evening-locker-pickup-pass` |

### Simple Git Rules
* Start with **#1 (`feat/1-mobile-shell-shared-types`)** first so both tracks branch off the shared types and phone layout.
* Never edit the other person's route folders without a quick ping.
* Keep `.env` local only (never committed).
* Run `npm run build` before opening a PR to `main`.
