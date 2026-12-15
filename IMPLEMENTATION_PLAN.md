# Implementation Plan: Bringing Nasu Foods to Family Tables

> **Project:** CEP@SIT Group 10 — Problem #4: Agriculture (Nasu Fieldwork)
> **Goal:** Bilingual (EN / JP) mobile-first web prototype deployed on **Vercel** for a live pitch demo, assembled as a connected pipeline of lean components—styled after the **Furrow** aesthetic from [`nutlope/hallmark`](https://github.com/nutlope/hallmark).

---

## 1. System Pipeline Architecture (Zero Heavy Custom Infrastructure)

```mermaid
flowchart LR
    QR["01 On-Site QR Scan\n/produce/[slug]"] --> Bot["AI Recipe & Menu Chatbot\nGemma API + Strict Rate Guard"]
    Home["02 At-Home Planner\n/planner"] --> Bot
    Bot -->|"Structured Dish Proposal"| Vote["03 Visual Family Voting\n/vote/[roomId] + Share to LINE"]
    Vote <-->|"Live Multi-Device Sync"| Store["Upstash Redis\n(Vercel Marketplace)"]
    Vote -->|"Winning Dishes"| Checkout["04 Simulated Pay-Per-Order\n/checkout"]
    Checkout -->|"Save Order + Emit Event"| Store
    Store -->|"Live Toast & Badge"| Kitchen["05 System Notifications\n& Kitchen Board (/kitchen)"]
    Checkout --> Story["06 Dinner Story & Tracker\n/order/[orderId]"]
    Kitchen -.->|"1-Tap Status Update"| Story
```

### Connected Components Summary

| Layer | Purpose | Implementation | Notes |
| :--- | :--- | :--- | :--- |
| **App Host & API** | Mobile-first web app + backend API routes | **Next.js (App Router, TypeScript)** on **Vercel** | Single repo, Node.js Fluid Compute runtime |
| **Design System** | Warm, honest agricultural field-record aesthetic | **Furrow** style adapted from `nutlope/hallmark` | Warm manila paper, near-black ink, tangerine fills, grass green in-season tags, generated Nasu contour map |
| **AI Chatbot** | On-site veggie Q&A + at-home meal kit planning | **Gemma API** (`GEMMA_LLM` from `.env`) | Wrapped by a **strict RPM / TPM / RPD guard** so quota is never exceeded |
| **Shared Live State** | Multi-device family voting, orders & system notifications | **Upstash Redis** via Vercel Marketplace (`vercel install upstash`) | Free tier, zero migrations; includes safe local in-memory fallback for offline dev |
| **LINE Bridge** | Zero-setup sharing to family LINE chats | Public **LINE Share URL** (`Share to LINE`) + live **QR code** (`qrcode.react`) | No LINE Developers account required for MVP |
| **Checkout** | Single-kit pay-per-order flow (JPY `¥`) | **Simulated Checkout** (chilled courier date/slot + 1-click confirm) | Real payments (Stripe/Shopify) deferred to Phase 2 |
| **Fulfillment Handoff** | Alert market/shared-kitchen staff on new orders | **In-App System Notifications** (global bell + toast + `/kitchen` live order board) | Replaces email for MVP; live status updates sync back to `/order/[orderId]` |
| **Sample Nasu Data** | Bilingual veggies, dairy, meal kits & farm stories | Drafted catalog (`src/data/nasu-catalog.ts`) + tailored visuals | Grounded in Yuai no Mori & Minamigaoka Farm |

> [!NOTE]
> **No MCP server is added at runtime.** The chatbot uses compact catalog grounding + deterministic structured action blocks so it works reliably across Gemma models with minimal token overhead.

---

## 2. Strict LLM Usage & Rate-Limit Guard (`src/lib/llm-rate-limiter.ts`)

Every LLM request MUST pass through a server-side admission gate enforcing your exact hard limits:

| Limit | Hard Ceiling | Enforcement Strategy |
| :--- | :--- | :--- |
| **RPM** (Requests / Minute) | **`30`** | Sliding / 60-second bucket counter. Rejects immediately once `rpm >= 30`. |
| **TPM** (Tokens / Minute) | **`16,000` (16K)** | **Pessimistic pre-reservation** before calling the LLM: reserves `estimatedInputTokens + MAX_OUTPUT_TOKENS`. Rejects before sending if `currentTpm + reserved > 16,000`. Reconciles with actual token usage after response completes (refunding unused reserved tokens). |
| **RPD** (Requests / Day) | **`14,400` (14.4K)** | Daily UTC counter with 24h expiry. Rejects immediately once `rpd >= 14,400`. |

### Token-Budget Discipline (Protecting the 16K TPM Cap)
To prevent long chats from burning through 16K TPM during a live multi-user demo:
* **Compact Grounding:** System instructions + ID-indexed Nasu catalog kept under **~750 tokens**.
* **History Trimming:** Only the last **6 messages** are sent to the model; each user message is capped at **500 characters** (~200 tokens).
* **Hard Output Cap:** `maxOutputTokens` strictly capped at **`450`** tokens per turn.
* **Result:** Typical turn uses ~1,000–1,400 tokens, safely supporting **11+ concurrent demo questions per minute** without ever breaching 16K TPM.

### Technical Enforcement Flow
1. **Atomic Check & Reserve (Upstash Redis Lua Script / Local Lock Fallback):**
   * Keyed by minute bucket (`llm:rpm:{YYYYMMDDHHmm}`, `llm:tpm:{YYYYMMDDHHmm}`) and day bucket (`llm:rpd:{YYYYMMDD}`).
   * Atomically checks all 3 limits in a single operation; if *any* would be exceeded, **zero counters are incremented** and the LLM API is **never called**.
2. **Post-Call Reconciliation:**
   * Reads actual token count from the Gemma API response metadata (`usageMetadata.totalTokenCount` or conservative char-based fallback) and adjusts the `llm:tpm` bucket so unused reserved output tokens are returned immediately.
3. **Graceful Fallback UX (HTTP `429`):**
   * Returns `{ error: 'RATE_LIMITED', retryAfterSec, quota }` so the chat UI displays a calm bilingual notice with a countdown (*"Kitchen AI is cooling down — ready in 14s. You can still browse recipes & launch a family vote below!"*).
   * Static recipe cards, producer stories, family voting, and checkout stay **100% functional** even if the LLM limit is reached.
4. **Live Quota Telemetry (`/api/llm-quota`):**
   * Exposes live `RPM: X / 30`, `TPM: X / 16K`, `RPD: X / 14.4K` figures rendered in Furrow's tabular `Red Hat Mono` inside the `/kitchen` & Demo Status bar.

---

## 3. Design System: Adapting **Furrow** (`nutlope/hallmark`) for Nasu

We will faithfully implement the **Furrow** visual language—a working agricultural field-record aesthetic tailored to Nasu's farms and family kitchens:

### Palette & Surface Tokens (`oklch`)
* **Paper Grounds:** Warm manila paper `--color-paper: oklch(96% 0.011 85)`, clean sheet `--color-paper-2: oklch(99.5% 0.005 85)`, recessed field `--color-paper-3: oklch(92% 0.016 85)`.
* **Ink & Rules:** Near-black ink `--color-ink: oklch(18% 0.006 60)`, muted label ink `--color-muted: oklch(44% 0.012 60)`, hairline rule `--color-rule: oklch(88% 0.013 85)`.
* **Tangerine Signal (Fill Only, Never Text):** `--color-accent: oklch(70% 0.19 40)` with `--color-accent-ink: oklch(18% 0.006 60)` — used for primary moulded buttons, active tabs, selected map pins, and live notification badges.
* **In-Season Green:** `--color-green: oklch(48% 0.11 150)` & `--color-green-soft: oklch(92% 0.04 150)` — used for *In Season*, *Fresh Chilled*, and *Kid-Friendly* chips.
* **Notebook Grid & Survey Map:** `8px` grid `--color-grid: oklch(90% 0.014 85)`, sienna contour lines `--color-contour: oklch(62% 0.07 58)`, slate river water `--color-water: oklch(60% 0.05 232)`, hedge green `--color-hedge: oklch(50% 0.1 150)`.

### Typography (Bilingual EN + JP)
* **Display:** `Red Hat Display` (600, `-0.035em` tracking, line-height `1.0`, sentence case) + `Noto Sans JP` (600) fallback for Japanese headings.
* **Body & Controls:** `Red Hat Text` (400 / 500, sentence case, untracked—never mono or all-caps on labels/chips/tabs) + `Noto Sans JP` (400 / 500).
* **Figures Only:** `Red Hat Mono` (400 / 500, `tabular-nums`) strictly for data with units: `¥2,480`, `15 min`, `250 g`, `NASU-042`, `30 RPM`, harvest dates, and vote counts.

### Signature Furrow Components Adapted to Nasu
* **Generated Nasu Highland Survey Map (`<NasuSurveyMap />`):** Lightweight `<canvas>` contour map (marching-squares / procedural contour lines, river, farm boundaries edged in tangerine, paper grain restricted strictly to the map canvas) pinning **Yuai no Mori**, **Minamigaoka Farm**, and local Nasu partner farms with disc/diamond/triangle pins—clickable to jump straight to that farm's produce & stories!
* **Waterproof Notebook Cards (`.entry.notebook`):** `14px` radius, `1px` ink ring, lifted shadow, `8px` notebook grid background, ink header bar with produce/dish metadata, used for recipe cards, AI dish proposals, and dinner producer stories.
* **Ruled Lists (`.ruled`):** `1px` ink top rule, `--color-rule` hairlines between ingredient/order rows, and a `2px` ink rule above JPY totals.
* **Moulded 6px Keys (`.btn` / `.btn--primary`):** `48px` min-height tactile keys with lit inset top edge, shaded bottom edge, sinking `1px` on `:active`.
* **Inner-Labelled Fields (`.field`):** `52px` white inputs with small muted top-left label inside the box.
* **Plain, Unit-Bearing Voice:** Every figure carries its unit (`¥2,480`, `15 min`, `4 servings`, `250 g`)—clear, grounded, zero fluff.

---

## 4. Pages & Complete Live Demo Journey (Bilingual EN / JP)

Every route shares a sticky Furrow header with wordmark, navigation (**Field Map**, **AI Planner**, **QR Hub**, **Kitchen Alerts** with live unread badge), and a persistent **`EN | 日本語`** toggle.

1. **Home — Nasu Field Record & Survey Map (`/`)**
   * Interactive generated Nasu contour map with pinned farms (*Yuai no Mori*, *Minamigaoka Farm*) + ruled seasonal produce index + quick jump into the 4-step story.
2. **Printable QR Hub (`/qr-hub`)**
   * Generates crisp printable/scannable Furrow field-tag QR cards for each Nasu specialty and the At-Home Planner—ready to drop onto your presentation slides or scan live on stage.
3. **Part 1: On-Site Produce & AI Cooking Guide (`/produce/[slug]`)**
   * Reached by scanning a QR code beside fresh veggies/dairy.
   * Shows produce notebook card, harvest/origin specs (`unit-bearing`), **Producer Story**, 2 quick kid-friendly recipes, and an **embedded AI Chatbot** pre-grounded on that exact ingredient.
   * Primary CTA: **"Plan a Nasu Family Kit →"**.
4. **Part 2: At-Home AI Meal Kit Planner (`/planner`)**
   * Bilingual AI chef chat with 1-tap family preference chips (*"Family of 4, picky kids"*, *"Under 20 min"*, *"No dairy"*).
   * AI proposes 3–5 matching Nasu dishes rendered as Furrow notebook cards right in the chat + a moulded tangerine **"Launch Family Voting Mode"** button.
   * Also includes a **"Quick Demo Vote Room"** shortcut so you can launch voting in 1 tap if pressed for time on stage.
5. **Visual 1-Tap Family Voting Room (`/vote/[roomId]`)**
   * Zero-login voter role picker (*Mom / Dad / Kid 1 / Kid 2 / Guest*).
   * Visual dish cards with 1-tap vote keys + live tallied progress bars syncing across all phones every 2 seconds via Upstash Redis.
   * **Invite Sheet:** Live scannable QR code + **"Share to LINE"** button + **"Copy Link"**.
   * Primary CTA: **"Order Top-Voted Meal Kit →"**.
6. **Simulated Pay-Per-Order Checkout (`/checkout`)**
   * Ruled bill summarizing winning dishes, Nasu farm sourcing tags, chilled courier date/time slot, and JPY `¥` total (`2px` ink rule above total).
   * Clearly badged *"Prototype — Simulated Pay-Per-Order (No charge)"*.
   * Submitting saves the order + pushes a **System Notification** immediately.
7. **In-App System Notifications & Shared Kitchen Board (`/kitchen` + Global Notification Drawer)**
   * Displays live incoming meal-kit orders with a tangerine alert badge & toast notification across the app.
   * Shows sourcing checklist (*Yuai no Mori* veggies + *Minamigaoka Farm* dairy), chilled courier slot, and 1-tap staff status buttons (**Received → Packing → Chilled Courier Dispatched**).
   * Includes a compact Furrow **LLM Quota Meter** (`RPM 0/30 · TPM 0/16K · RPD 0/14.4K`).
8. **Dinner Table Story & Order Tracker (`/order/[orderId]`)**
   * Live order progress synced from `/kitchen`, step-by-step kid-friendly recipe sheet, **"Dinner Talk" Producer Story cards**, and a 1-tap **"Start Next Week's Vote"** reorder CTA.

---

## 5. Drafted Sample Nasu Catalog (Bilingual EN / JP)

* **Partner Farms:**
  * **道の駅 友愛の森 (Yuai no Mori Farmers' Market):** Nasu White Leek (*那須白美人ねぎ*), Nasu Highland Asparagus (*那須高原アスパラガス*), Nasu Forest Shiitake (*那須原木しいたけ*), Sweet Nasu Highland Tomato (*那須高原トマト*).
  * **南ヶ丘牧場 (Minamigaoka Farm):** Ganjii Golden Milk (*ガーンジィゴールデンミルク*), Farm Cultured Butter (*牧場手作りバター*).
* **6 Kid-Friendly Nasu Meal Kits:**
  1. Creamy Nasu White Leek & Ganjii Milk Gratin — `¥2,480` · `20 min` · `4 servings`
  2. Crispy Nasu Asparagus & Cheese Pork Rolls — `¥2,280` · `15 min` · `4 servings`
  3. Sweet Nasu Tomato & Shiitake Mild Kid Curry — `¥2,180` · `20 min` · `4 servings`
  4. Nasu White Leek Teriyaki Chicken Bowl — `¥2,080` · `15 min` · `4 servings`
  5. Minamigaoka Golden Milk Corn Chowder Kit — `¥1,980` · `15 min` · `4 servings`
  6. Nasu Veggie Rainbow Gyoza Kit — `¥2,380` · `25 min` · `4 servings`

---

## 6. Environment Variables & API Keys Needed

You need **only 1 external API key** (which you already added to `.env`) plus 1 free auto-provisioned Vercel Marketplace store:

| Variable | Source | Required? |
| :--- | :--- | :--- |
| `GEMMA_LLM` | Already in your local `.env` (will also be added to Vercel Project Env Vars during deploy) | **Yes** (AI Chatbot) |
| `GEMMA_MODEL` | Optional override (defaults to `gemma-3-27b-it` — confirm exact model ID below) | Optional |
| `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` | Auto-provisioned via `vercel install upstash` (free tier) | **Yes** for multi-device voting & live kitchen notifications on Vercel |

> [!IMPORTANT]
> `.env` and `.env.local` will be added to `.gitignore` before any git commit so `GEMMA_LLM` is never exposed in source control.

---

## 7. Step-by-Step Build & Verification Plan

1. **Bootstrap & Vercel Setup:** Scaffold Next.js App Router + Tailwind CSS in `/Users/phattharapongduangkham/Documents/G10-CEP@SIT`, configure `.gitignore`, link Vercel project, and provision Upstash Redis via Vercel Marketplace (`vercel install upstash` + `vercel env pull`).
2. **Furrow Design System:** Implement `tokens.css` & `globals.css` with exact Furrow `oklch` tokens, `Red Hat Display / Text / Mono` + `Noto Sans JP`, moulded buttons, ruled lists, notebook cards, and `<NasuSurveyMap />`.
3. **Bilingual Data & Visuals:** Build `src/data/nasu-catalog.ts`, `src/lib/i18n.ts`, and crisp food/farm visuals for all 6 kits & produce items.
4. **LLM Guard + Backend Pipeline:**
   * Implement `src/lib/llm-rate-limiter.ts` strictly enforcing **30 RPM / 16K TPM / 14.4K RPD** (with unit test verification!).
   * Implement `src/lib/store.ts` (Upstash Redis + local fallback), `/api/chat`, `/api/llm-quota`, `/api/vote`, `/api/vote/[roomId]`, `/api/orders`, `/api/orders/[orderId]`, and `/api/notifications`.
5. **Pages & Live Demo Flow:** Build all 8 views + global EN/JP switch + live Kitchen Notification Bell/Toast.
6. **Verification & Deploy:**
   * Verify rate limiter unit tests (confirming hard blocks at 30 RPM, 16K TPM, and 14.4K RPD).
   * Verify `npm run build` passes cleanly with zero TypeScript errors.
   * Deploy to Vercel (`vercel --prod`), set `GEMMA_LLM` env var on Vercel, and verify the complete QR → Chat → Multi-Device Vote → Simulated Order → Live System Notification flow end-to-end.
