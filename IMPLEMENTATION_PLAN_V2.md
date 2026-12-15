# Revised Plan (v2): Family Dinner Co-Decision, Surplus Matching & Locker Pickup

This document compares the **previous prototype plan** against your **core concept**, and defines the exact revised architecture so we can adapt the existing codebase cleanly without rebuilding from scratch.

---

## 1. Side-by-Side Comparison: Current Prototype vs. Your Concept

| Dimension | Current Prototype (`v1`) | Your Actual Concept (`v2`) | Action Needed |
| :--- | :--- | :--- | :--- |
| **Core Use Case** | Nasu tourism QR recipe guide + home-delivered meal kits | **Daily family dinner platform**: Morning AI menu + family vote + same-day prep + **evening locker pickup** | Refocus Home, Planner, and Flow on daily dinner & food-waste reduction |
| **Family Profiles & Budget** | No saved profiles; temporary voter buttons (`Mom`, `Kid 1`) only | **Per-member preferences & allergies + daily/per-meal family budget** registered in the app | Add **Family Profile & Budget** setup (`/family`) persisted in store |
| **Supply & Food Waste** | Static Nasu tourist produce catalog (`Yuai no Mori`, `Minamigaoka`) | **Continuous supermarket inventory + local farmer surplus & imperfect produce** | Replace/upgrade supply model with live **Supermarket + Farmer Surplus Feed** (showing rescued kg & waste saved) |
| **AI Menu Timing & Logic** | On-demand chat planner + on-site produce Q&A | **Morning AI Dinner Brief**: matches *all* family members' tastes/allergies/budget with *today's* surplus & stock | Add 1-click **"Generate Today's Morning Suggestions"** + interactive AI chat refinement |
| **Voting & Cutoff** | Open-ended voting room | **Daily family vote** that locks in today's confirmed dinner order for same-day factory prep | Add order confirmation / daily cutoff flow from winning vote |
| **Fulfillment & Delivery** | Simulated home chilled courier (`¥650` shipping, street address) | **Same-day factory prep → evening delivery to refrigerated self-service lockers** (train stations & supermarkets) | Replace home address checkout with **Pickup Locker Selector** (station/supermarket map + evening window + **Locker Unlock QR / PIN**) |
| **Ops / Factory View** | `/kitchen` (generic packing queue) | **Same-Day Factory & Locker Dispatch**: aggregates supermarket/farmer pickups → factory prep → **Locker Loaded** (notifies family with unlock code) | Upgrade `/kitchen` → `/factory` (or keep `/kitchen` with Factory + Locker stages) |
| **What Stays Unchanged** | Furrow design system, EN/JP toggle, 6 real dish photos, live 2s multi-device voting, Share to LINE, strict `30 RPM / 16K TPM / 14.4K RPD` guard, `/admin` monitor | Same! | **Keep & reuse 100%** |

---

## 2. Revised End-to-End Pipeline (`v2`)

```mermaid
flowchart LR
    Fam["1. Family Profiles & Budget\n(/family)\nPreferences, Allergies, ¥ Budget"] --> Morning["2. Morning AI Dinner Brief\n(/planner)\nGemma + Strict Rate Guard"]
    Supply["Live Supply Feed\nSupermarket Stock +\nFarmer Imperfect Surplus"] --> Morning
    Morning -->|"3. Proposed Today's Options"| Vote["4. Family 1-Tap Vote\n(/vote/[roomId] + LINE Share)"]
    Vote -->|"5. Confirm Same-Day Order\n+ Pick Station/Market Locker"| Checkout["6. Locker Reservation\n(/checkout)"]
    Checkout -->|"System Alert: Collect & Prep"| Factory["7. Same-Day Factory & Locker Ops\n(/kitchen)"]
    Factory -->|"Locker Loaded + Unlock PIN/QR"| Pickup["8. Evening Locker Pickup\n& Cooking Guide (/order/[orderId])"]
```

---

## 3. Revised Pages & Features (Reusing Our Furrow Codebase)

### 1. Home & Local Supply + Locker Map (`/`)
* **Interactive Furrow `<canvas>` Survey Map** repurposed to show:
  * **Partner Farmers** (supplying surplus & imperfect produce)
  * **Partner Supermarkets** (live inventory + evening pickup lockers)
  * **Train Station Refrigerated Lockers** (e.g., *Central Station North Exit Locker*, *West Gate Station Locker*, *Green Mart Supermarket Locker*)
* **Today's Surplus & Impact Strip:** Live count of imperfect produce available today, food waste prevented (`kg`), and quick CTAs to **Set Family Profiles**, **See Morning AI Suggestions**, or **Join Family Vote**.

### 2. Family Profiles & Budget (`/family`)
* Register/edit family members (e.g., **Mom**, **Dad**, **Kid 1 (age 6)**, **Kid 2 (age 9)**):
  * Individual **likes / dislikes** (e.g., *no bell peppers*, *loves curry*)
  * Individual **allergies** (e.g., *Dairy*, *Egg*, *Peanut*, *Wheat*, *Soy*)
  * **Family Budget** per dinner (e.g., `¥2,500` max)
* Saved in `store.ts` (Upstash Redis / Blob / local memory) so both the Morning AI and Family Vote automatically respect every member's allergies and budget.

### 3. Live Supply & Surplus Feed (`/supply` or section on `/` & `/planner`)
* Shows today's **Supermarket Inventory** + **Local Farmer Surplus / Imperfect Produce** (e.g., *Crooked Highland Carrots — 40% surplus discount*, *Oversized Nasu White Leeks*, *Near-date Fresh Milk*, *Supermarket Pork Loin Surplus*).
* Includes a **Demo Stock Simulator** toggle (so on stage you can toggle an ingredient "Sold Out / Low Surplus" and watch the AI immediately adapt its dinner suggestions!).

### 4. Morning AI Dinner Suggestions (`/planner`)
* **"Generate Today's Morning Menu"** button (plus conversational AI refinement):
  * Reads **Family Profiles + Allergies + Budget** + **Today's Surplus & Supermarket Inventory**.
  * Proposes 3–4 dinner options showing:
    * Dish photo, prep time (`15–20 min`), total price within family budget (`¥`)
    * **Surplus / Food-Waste Tag** (e.g., *"Uses 320 g imperfect leeks + supermarket surplus pork · 420 g waste saved"*)
    * **Allergy-safe badge** verified against all registered family members
  * 1-tap **"Send to Family Vote"** launches `/vote/[roomId]`.

### 5. Family Voting Room (`/vote/[roomId]`)
* Existing live 2-second multi-device voting + Share to LINE + QR code.
* Shows each family member's registered avatar/profile, highlights allergy-safe dishes, and includes **"Confirm Winning Dinner for Same-Day Prep →"** leading to locker selection.

### 6. Locker Pickup Reservation (`/checkout`)
* Replaces street-address courier shipping with **Refrigerated Self-Service Locker Selection**:
  * Choose pickup location (**Train Station Locker** or **Supermarket Locker**)
  * Choose evening pickup window (**17:30–19:00**, **19:00–20:30**, **20:30–22:00**)
  * Zero delivery fee (`¥0` locker pickup) + **Food Waste Rescued (`g`)** summary on the Furrow ruled bill.
  * Confirming sends a real-time **System Notification** to the Factory & Locker Ops board.

### 7. Same-Day Factory & Locker Dispatch (`/kitchen`)
* Staff workflow matching your 7-step operational model:
  1. **Collect Ingredients** (checklist split by *Local Farmers Surplus* vs. *Supermarket Inventory*)
  2. **Factory Prep** (same-day portioning based on confirmed orders)
  3. **Loaded in Refrigerated Locker** (generates a **6-digit Locker PIN & Pickup QR** and notifies the family!)

### 8. Evening Locker Pickup & Cooking Sheet (`/order/[orderId]`)
* Family receives their **Refrigerated Locker Pass** (Station/Supermarket name, Locker `#B-14`, **Unlock PIN + QR Code**, pickup window).
* Shows live status (**Order Confirmed → Ingredients Collected → Factory Packing → Ready in Locker**) + **15-min step-by-step recipe** + **Food Waste Saved** badge.

### 9. Admin (`/admin`)
* Unchanged: private route showing the **Strict LLM Quota Guard** (`30 RPM / 16K TPM / 14.4K RPD`) and storage/order telemetry.

---

## 4. What We Keep vs. What We Change in Code

* **Keep as-is:**
  * `src/lib/llm-rate-limiter.ts` + `scripts/test-rate-limiter.ts`
  * `src/app/admin/page.tsx` + `/api/llm-quota`
  * `src/app/globals.css` (Furrow tokens) & `src/components/SiteHeader.tsx` (EN/JP toggle + notification bell/toast)
  * `public/images/kit-*.jpg` (all 6 real food photos!)
* **Remove / Replace:**
  * Remove tourist-only `/produce/[slug]` & `/qr-hub` emphasis (or keep `/qr-hub` solely for **Family Vote QR & Demo Locker QR**).
* **Update / Add:**
  * `src/data/nasu-catalog.ts` → Add **Surplus & Supermarket Inventory** items, **Food Waste Saved (`g`)**, and **Refrigerated Locker Locations** (Train Stations & Supermarkets).
  * `src/lib/store.ts` → Add **Family Profiles & Budget** persistence, **Supply Stock** state, and **Locker PIN / Location** on orders (`collected` / `packing` / `in_locker` statuses).
  * `src/lib/gemma.ts` → Update prompt grounding to combine **Family Profiles + Allergies + Budget + Live Surplus/Inventory** for the Morning AI Menu.
  * Pages: Add `/family`, update `/`, `/planner`, `/vote/[roomId]`, `/checkout`, `/kitchen`, `/order/[orderId]`.

---

## 5. Ready to Implement?
Once you confirm this `v2` plan matches your vision (or tell me any tweaks to pickup locations, family profile fields, or menu details), I will update the codebase, run all tests + production build, and push the updated version to your `Phattharyu/G10-CEP-SIT` GitHub repo.
