# User Flow Guide — Nasu Family Tables Prototype

This document explains how visitors, families, and local market staff move through the **Nasu Family Tables** prototype. Every customer-facing screen supports instant **EN / 日本語** switching from the header.

---

## End-to-End Flow

```mermaid
flowchart LR
    A["1. Home & Field Map\n(/)"] -->|"Pick farm or produce"| B["2. On-Site QR Guide\n(/produce/[slug])"]
    Q["Printable QR Tags\n(/qr-hub)"] -->|"Camera scan"| B
    B -->|"Continue at home"| C["3. AI Meal Kit Planner\n(/planner)"]
    C -->|"1-tap Launch Family Voting"| D["4. Visual Family Voting\n(/vote/[roomId])"]
    D <-->|"QR / Share to LINE\n2s live sync"| D
    D -->|"Order top-voted kit"| E["5. Simulated Checkout\n(/checkout)"]
    E -->|"Confirm order"| F["6. Dinner Story & Tracker\n(/order/[orderId])"]
    E -->|"Instant system alert"| G["7. Kitchen Staff Board\n(/kitchen)"]
    G -->|"Received -> Packing -> Dispatched"| F
```

---

## Step-by-Step User Journey

### Step 1: Discover Nasu Farms & Produce (`/`, `/qr-hub`)
* **Home (`/`)**: Visitors see the generated Nasu Highland topographic survey map pinning **Yuai no Mori Farmers' Market**, **Minamigaoka Farm**, and **Nasu Shared Kitchen**, plus a ruled index of 6 Nasu specialties and 6 meal kits.
* **Printable QR Tags (`/qr-hub`)**: Market staff or presenters can print or display scannable QR cards that link straight to each produce page, the AI Planner, or the live demo voting room (`/vote/nasu-demo`).

### Step 2: On-Site QR Recipe Guidance (`/produce/[slug]`)
* Scanning a QR tag beside a vegetable or dairy item at the market opens its dedicated field page (for example, `/produce/nasu-white-leek`).
* **What the visitor sees:**
  * Harvest elevation/time, unit weight, and JPY price (`¥`).
  * **Producer Story** card with a dinner-table conversation prompt.
  * **10-minute kid-friendly recipes** with step-by-step instructions.
  * **Inline On-Site AI Cooking Assistant** pre-focused on that exact ingredient (e.g., asking how to make leeks sweet for a picky 6-year-old).
  * **Bridge to home:** Matching Nasu meal kits and a **"Plan our family kit"** button leading to `/planner`.

### Step 3: At-Home AI Meal Kit Planning (`/planner`)
* Families chat with the **At-Home AI Meal Kit Planner** (or tap starter prompts for family size, picky eaters, prep time, or dairy-free needs).
* The assistant recommends matching Nasu meal kits as visual cards inside the chat and provides a **"Launch family voting mode"** button.
* *Quick backup:* A **Quick family vote builder** beside the chat lets a host manually check 2–6 kits and launch a voting room in one click.

### Step 4: Visual 1-Tap Family Voting (`/vote/[roomId]`)
* Zero-login voting built for parents, kids, and live demo audiences:
  1. Pick a voter role (**Mom**, **Dad**, **Kid 1**, **Kid 2**, or **Guest**).
  2. Invite others via the **Live QR Code**, **Share to LINE**, or **Copy link**.
  3. Tap any dish card to vote/unvote; progress bars and tallies sync across devices every **2 seconds**.
  4. Tap **"Order top-voted kit"** to send the winning dish straight to checkout.

### Step 5: Simulated Pay-Per-Order Checkout (`/checkout`)
* Displays the selected meal kit(s), source farms, chilled courier fee (`¥650`), and total in JPY (`¥`).
* Users enter recipient name, delivery date, chilled time slot, address, and an optional kitchen note.
* Submitting (**Prototype mode — no card charged**) creates the order, triggers a live **System Notification**, and redirects to `/order/[orderId]`.

### Step 6: Dinner Table Story & Live Tracker (`/order/[orderId]`)
* Families see:
  * **3-stage live delivery status** (*Received by Nasu Kitchen → Packing fresh produce & dairy → Chilled courier on the way*), synced from `/kitchen`.
  * **Dinner Table Producer Story** cards and a **Dinner talk prompt for kids**.
  * Pre-portioned ingredient list and **4-step cooking guide**.
  * **"Start next week's vote"** button to loop back to `/planner`.

---

## Staff & Admin Views

* **Shared Kitchen & System Notifications (`/kitchen` + Header Bell):**
  * New orders trigger a live toast popup and unread badge on the header bell.
  * Staff see source farms (*Yuai no Mori* / *Minamigaoka Farm*), family notes, and 1-tap status buttons (**Received**, **Packing**, **Chilled dispatched**) that update the family's `/order/[orderId]` tracker.
* **Admin Monitor (`/admin`):**
  * Internal-only route (not shown in user navigation) displaying the active **Strict LLM Quota Guard** counters (`RPM / 30`, `TPM / 16,000`, `RPD / 14,400`), model chain, and order/storage counts.
