# Nasu Family Tables — Bringing Nasu Foods to Family Tables

**CEP@SIT Group 10 · Problem #4: Agriculture (Yuai no Mori & Minamigaoka Farm)**

A bilingual (**EN / 日本語**) mobile-first web prototype styled after the **Furrow** agricultural field-record design system (`nutlope/hallmark`), connecting on-site QR recipe guidance at Nasu markets with AI-planned, family-voted chilled meal kits.

## Connected Pipeline

1. **On-Site QR Discovery (`/qr-hub`, `/produce/[slug]`)** — Scannable Furrow field tags for Nasu specialties (*Nasu White Leek*, *Ganjii Golden Milk*, *Highland Asparagus*, *Log-Grown Shiitake*, *Sweet Tomato*, *Cultured Butter*) with 10-min kid-friendly recipes, producer stories, and an embedded AI cooking assistant.
2. **At-Home AI Meal Kit Planner (`/planner`)** — Guarded Gemma 4 chatbot (`GEMMA_MODEL` main → `GEMMA_SUB` fallback → instant local catalog matcher if Google AI Studio has a 503 spike) that recommends matching Nasu kits and launches **Family Voting Mode** in 1 tap.
3. **Visual 1-Tap Family Voting (`/vote/[roomId]`)** — Zero-login role picker (*Mom / Dad / Kid 1 / Kid 2 / Guest*), live 2-second multi-device sync, live QR invite card, and zero-key **Share to LINE** button.
4. **Simulated Pay-Per-Order Checkout (`/checkout`)** — Ruled JPY (`¥`) bill with chilled courier date/time slot. Confirming creates an order and fires an instant **System Notification**.
5. **In-App Kitchen Notifications & Dinner Stories (`/kitchen`, `/order/[orderId]`)** — Live notification bell/toast, staff status controls (*Received → Packing → Chilled Dispatched*), synced family dinner-talk producer story cards, and a live **Strict LLM Quota Guard** readout.

## Strict LLM Rate-Limit Guard (`src/lib/llm-rate-limiter.ts`)

Hard-capped server-side admission control (verified by `npm run test:rate-limit`):
- **RPM:** max `30` requests / minute
- **TPM:** max `16,000` tokens / minute (pessimistic pre-reservation + post-call actual token reconciliation)
- **RPD:** max `14,400` requests / day

## Local Development

```bash
npm install
npm run test:rate-limit
npm run dev
```

Open `http://localhost:3000`.

## Deploy to Vercel

The Vercel project **`nasu-family-tables`** and environment variables (`GEMMA_LLM`, `GEMMA_MODEL`, `GEMMA_SUB`) are already created on your Vercel account (`phattharyu`). To push this build live:

```bash
npx vercel login
npx vercel link --project nasu-family-tables
npx vercel --prod
```

*(Optional for multi-device voting persistence across serverless cold starts: connect the already-created **`nasu-family-state`** Blob store or run `npx vercel install upstash` to auto-inject Upstash Redis env vars.)*
