# SpareSort

An interactive industrial spare-part discovery, mutual-aid and inventory intelligence prototype for the Missing Spare Part hackathon problem. The demo uses fictional manufacturers in Hingna MIDC.

**[Open the live hackathon demo](https://sparesort.onrender.com/)**

## Run locally

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Copy `.env.example` to `.env.local` and provide the Supabase project URL and publishable key for cloud persistence. The app can also run with browser-local demo data. The SQL migration in `supabase/migrations` provisions the demo session storage for a fresh Supabase project.

`npm run typecheck` checks TypeScript and `npm run build` creates the production build. `npm start` serves that build.

## Deployment

The public demo is hosted as a Render static site, using the Next.js static export and the Supabase backend. The Render build command is `npm ci && SPARESORT_STATIC_EXPORT=1 npm run build`, with `out` as its publish directory. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the hosting environment. For a deployment under a URL subdirectory, set `NEXT_PUBLIC_BASE_PATH` at build time.

## Walkthrough

1. Open **Emergency SOS** from the dashboard, select `6205-2RS`, and request mutual aid from Kaveri Auto Components. Confirm the model and condition.
2. Switch the top-right demo role to **Lender factory** and approve the request. Stock is reserved against the lender's safety threshold. Send a message to the requesting factory.
3. Switch to **Requesting factory**. Open the RGP draft, confirm receipt and restart, and simulate the OEM replacement dispatch.
4. Switch to **Lender factory** and confirm replacement receipt. Verify closure, restored stock and the +10 Urgency Credits award in Trust & credits.
5. Try predictive inventory, edit a failure log, add a recommended quantity to the marketplace cart, and confirm the simulated replenishment. Stock updates immediately.
6. Switch to **Repair shop**, open Local network, update or add a listing on a QR shelf, and confirm its stock. Search the listing from the requesting factory role.

The role switcher is part of one fictional demo session. The Supabase backend stores the shared state with a random session capability and optimistic revision, so independent visitors have separate data and browser refreshes restore the session. The browser cache allows offline demonstrations. **Reset demo** restores the initial sample dataset for the current session.

## Integration status

- Working in the demo: ranked part search, request lifecycle, stock reservations, gate-pass draft, messaging, in-app notifications, credit and trust scoring, failure-history risk estimates, CSV import, cart replenishment, QR shelf listing, photo attachments and cloud state persistence.
- Short voice recordings and uploads are transcribed and translated through the `sparesort-voice` Supabase Edge Function using Gemini. Set `GEMINI_API_KEY` in the Edge Function's secret environment. The browser requires microphone permission only for recording, and no on-device model download is needed. Editable text and labeled Marathi/Hindi/English sample transcripts remain available if Gemini is unavailable.
- OEM dispatch, delivery time, commercial payments, financial loss rates and parts data are illustrative. Gate passes are drafts. The demo does not process taxes or send external purchase orders. The replacement countdown begins at confirmed part receipt, with the actual delivery time subject to provider availability.
- The demo is intentionally isolated and suitable for judging. A production rollout needs real organization authentication, per-organization transactional records and RLS, verified part specifications, partner integrations and compliance review.

## Design and technology

- Next.js, React, TypeScript, Tailwind CSS, Lucide and QR code generation.
- Supabase Postgres, private demo-session storage and revision-checked RPC functions.
- Lovable provided the initial SpareSort palette and domain model. Its free credit limit stopped the cloud project before the UI build; the complete working app is in this Next.js repository.

See [PLAN.md](PLAN.md) for the project vision, scope and judging story.
