# SpareSort — hackathon submission plan

**Find it nearby. Restart faster.**

SpareSort is an emergency procurement and mutual-aid network for factories, industrial dealers and repair shops. It helps maintenance teams find a verified compatible part nearby, arrange collection or purchase, and prevent the next stockout.

## 1. Product and problem fit

The first user is a maintenance engineer at a small or medium factory in Hingna MIDC, Nagpur. When a production line stops, they need to identify the failed part, locate stock, get approval from its owner and arrange delivery. The plant owner or procurement head is the buyer. Storekeepers, suppliers and repair shops make the network work.

The key performance metric is time from reporting a missing part to confirmed availability, followed by time to receipt and plant restart. The product should support incomplete stock records, allow a local response outside normal business hours and start with one industrial cluster.

### Evidence and positioning

- Hingna MIDC is an established industrial area, and its industrial association already provides a channel for collaboration. The initial pilot can recruit through MIA Hingna. [MIDC area information](https://cmsportal.midcindia.org/?IA_ID=38&RO_ID=11&type=land) · [MIA Hingna](https://www.mianagpur.co.in/about-us)
- Published research on shared spare stock establishes that emergency inventory pooling and nearby fulfillment can reduce waiting and balance inventory and downtime costs in industrial supply networks. Its case-specific savings should not be reused as SpareSort results. [Kranenburg and van Houtum, 2009](https://doi.org/10.1016/j.ejor.2009.01.057)
- IndiaMART and Moglix provide established supplier discovery and industrial procurement. SparePartners and SPARROW also enable spare-part pooling. Our proposed distinction is a cluster-scale workflow designed for MSMEs, combining paper/spreadsheet and QR onboarding, local-language fault reporting, reserved nearby stock, replacement tracking and after-hours repair-shop availability. [IndiaMART](https://www.indiamart.com/) · [Moglix](https://business.moglix.com/our-solutions/infrastructure/industrial-equipment) · [SparePartners](https://www.sparepartners.se/en) · [SPARROW](https://www.sparrow.parts/product/spare-parts-pool)
- Local downtime cost, breakdown frequency, actual stock overlap and willingness to lend remain unknown. Interview maintenance leads, storekeepers and dealers, and measure existing response times before claiming quantified benefits.

**Working assumptions:** This is an online judging prototype with a short demo video and a judge-accessible application. Use Hingna as the first cluster, English/Marathi/Hindi as the initial languages and a small fictional dataset. Event deadline, team size, judging rubric and submission format are still unknown.

## 2. Four connected MVP workflows

| Workflow | User action and outcome | Demo acceptance criteria |
| --- | --- | --- |
| Emergency sourcing | Submit part number, photo or voice note with urgency, quantity and location. See ranked nearby factories, dealers and repair shops. | Seeded compatible stock appears with distance, ETA estimate, quantity available, last confirmation, condition, seller reliability and borrow/buy options. An incomplete ID can be corrected before search. |
| Mutual-aid and procurement | Request a peer's surplus spare, receive approval, reserve the stock, arrange pickup and reconcile the replacement. | Supplier can approve/decline in its workspace. Availability updates atomically. Both sides can view the transaction timeline and draft gate pass. Borrower confirms receipt, records restart, and closes after agreed return/replacement. An ordinary purchase is available as an alternative. |
| Inventory intelligence | Import spreadsheet rows or record failures. Review risk, estimated next service date, minimum stock and suggested replenishment. | Seeded failure history produces traceable estimates and an alert; checkout offers the amount needed to reach target inventory. User can decline the suggestion. |
| Local network and trust | Register a shelf, add/update a photographed part, confirm stock, send messages, and review company and seller scores. | QR shelf opens the correct stock form, a new listing becomes searchable, in-app notification and chat are persisted, and score changes have an auditable explanation. |

### Demo depth for the five original ideas

- **Predictive inventory.** Show rule-based risk, history-derived lifespan estimates, due alerts, safety stock and extra-quantity suggestions. Use a model only when sufficient trustworthy history is available.
- **Communication and alerts.** Persist request chat and notifications in the database. Attach a photo and a short audio clip, offer editable transcript and translation where an AI integration is available. A labeled sample audio/transcript demonstrates the experience if the API is unavailable.
- **RGP co-op.** Enable accepted match, reservation, gate-pass draft, pickup and return/replacement tracking. Implement the Urgency Credits ledger and display a sample facilitation fee. OEM direct shipping is initially a tracked replacement commitment using demo events.
- **Micro-fulfillment.** QR-coded shelf records for repair shops, photo-assisted part entry, condition and quantity, opening hours and explicit after-hours availability. Request reconfirmation for stale stock. Reminder cadence defaults to monthly inventory review, with availability rechecked for urgent requests.
- **Dual scores and recommendations.** Explain compatible part rankings, company reliability, seller reliability and price comparison. Incentivize contributions through score and credits. Make prospective company fee tiers visible, with starter access for new members.

## 3. The main judge journey

Scenario data is illustrative. All organizations, stock, prices, time estimates and loss calculations in the demo are fictional.

At 09:42, a conveyor stops at Vidarbha Motion Works in Hingna. Maintenance engineer Rohan needs one bearing marked `6205-2RS` and enters an estimated downtime cost of ₹20,000/hour. He uploads a photo of the bearing marking or enters the model directly and confirms the part details. The stock system returns three offers.

| Offer | Availability | Distance / ETA estimate | Action |
| --- | --- | --- | --- |
| Saffron Precision Works (peer factory) | 5 on hand, safety stock 2, 3 potentially lendable, confirmed 7 min ago | 2.4 km / 25 min | Request one via mutual aid |
| Axis Industrial Supply (dealer) | 4 new in stock, ₹1,250 each | 5.8 km / 55 min | Request purchase |
| Metro Mechanical Repair (shop) | 1 inspected salvaged part, confirmation pending | 1.7 km / unknown until confirmed | Request confirmation and condition documentation |

1. Rohan opens the emergency request, confirms required technical specifications, checks the stock freshness, and selects the peer factory.
2. The lender receives an alert, verifies the request, approves one available unit, and confirms pick-up details. The dashboard updates, one unit is reserved and an electronic gate-pass draft is generated.
3. Rohan and the lender can chat. The pickup and receipt are logged and the borrower explicitly confirms the line has restarted. Receipt/dispatch/restart in the judge dataset are role-played demo events.
4. The application opens a 72-hour replacement target. For a reusable loan, the lender receives the original unit back. For an installed or consumed part, an equivalent new replacement can be arranged with the lender's prior consent under the applicable commercial and tax documentation. OEM dispatch and lender receipt are logged as separate events.
5. The lender acknowledges receipt of the replacement. The transaction closes and the lender receives a credit ledger entry. The application updates both organizations' activity histories.
6. The buyer sees inventory risk and can add another bearing to a normal replenishment order to reach target safety stock.

If stock is stale, the offer shows a request-confirmation action. If the lender declines or the deadline expires, release any reservation and re-rank other valid offers. If no local part is available, the request stays open and verified suppliers can respond. A suggested substitute or salvaged item needs engineer confirmation of fit, condition and applicability before reservation. The demo should never show a replacement as completed before the lender confirms receipt.

### RGP documentation and commercial logic

The gate-pass workflow reduces approval and paperwork delay. A blanket GST-free claim is unsuitable for an installed spare that is effectively exchanged for another part. Indian GST rules allow delivery challans in specified circumstances, including certain non-supply movements, while the scope of supply can include exchange and barter. [CGST Rules, Rule 55](https://cbic-gst.gov.in/pdf/15102020_CGST-Rules-2017-Part-A-Rules.pdf#page=64) · [CGST Act, Section 7](https://cbic-gst.gov.in/pdf/CGST-Act-2017-amended-01012022.pdf#page=24)

For the prototype, clearly mark gate passes as sample drafts, record a configurable 72-hour replacement target and show a compliance/documentation status. Production treatment of in-kind replacement, invoices, applicable tax, freight documents and service fees requires review by both parties' finance teams or a qualified GST adviser. The 72 hours is a service target subject to OEM stock and delivery, with overdue cases escalated. A fee can be configured per fulfilled transaction, and credits are internal, non-transferable participation points. The real payment and carrier integration can follow the pilot.

## 4. Matching, predictions and trust

### Matching

Normalize part codes and aliases, check requested quantity and required properties, and exclude unavailable/expired offers. Exact technical matches should be prioritized. Suggested equivalents remain a distinct engineer-review state. Lendable quantity = max(0, on-hand − reserved − lender safety stock). Allow an explicit lender opt-in with visible quantity limits.

Rank eligible offers using estimated fulfillment time, availability and confirmation freshness, condition/quality, reliability and total quoted price. Compute approximate distance with stored coordinates and clearly label travel estimates. Show the reason each offer is ranked. Supplier availability and quote expiry are confirmed through accepted offers.

### Predictive inventory

- Use failure/service dates and the median historical interval for an approximate next-service date when adequate events exist. If history is sparse, show the configured maintenance schedule or request more data.
- Use consumption during estimated lead time plus a user-configured buffer to suggest a minimum stock level. Highlight low current stock and imminent maintenance needs.
- Let the storekeeper see the inputs behind a flag and adjust the target. Suggest extra order quantity to fill a projected shortage and keep checkout opt-in.
- Use AI for extracting part codes/specification candidates from photos, normalizing messy inventory rows and transcription/translation. Require user confirmation on extracted specifications and allow manual entry throughout.

### Company Score and Urgency Credits

Prototype a transparent 0–100 score from verified transaction events (for example: return/replacement timeliness 40%, accepted aid fulfillment 25%, verified stock accuracy 20%, dispute resolution 15%). Base it on observed events; display a new/unrated state where evidence is sparse. New verified participants receive starter request access. Urgency, safety and confirmed availability remain central; a score can influence normal concurrent borrowing limits and discount tiers with an explicit emergency review path. Every transaction contributes once to the credit ledger, with one illustrative +10 credit reward when a lender's case closes successfully. No monetary balance or credit sale is assumed.

### Seller Score

Measure fulfillment reliability, confirmed stock/quote accuracy, documented quality and response time. Show order count alongside the score. Display comparable exact-part quotes with timestamps and conditions and flag unusual price differences against recent comparable quotes for review. Rotate similarly ranked sellers fairly when appropriate. Price transparency and diverse suppliers may improve competition; market behavior must be tested in the pilot.

## 5. UI and application structure

Design a responsive industrial operations console. The first view is a dashboard with a conspicuous emergency action and a realistic open incident. Use a dark graphite/navy navigation rail, warm off-white surfaces, teal for availability, amber for warnings and orange-red for critical incidents. Strong typography, generous spacing, clean tables, compact status chips and realistic part photography give the product a finished look. Use a local network map with address and distance in an accessible list alternative. All numbers shown in the judge workspace are identified as demo data.

| Route / view | Purpose |
| --- | --- |
| `/` | Compact submission landing page with the value proposition, illustrative scenario and prominent Explore demo button |
| `/app` | Factory operations dashboard with active urgent incident, at-risk parts, network availability and open replacement commitments |
| `/app/emergency` | Request wizard, photo/voice attachment, confirm part, local matches, filters and map/list |
| `/app/requests/[id]` | Request timeline, lender acceptance, draft gate pass, messaging, pickup and restart confirmation |
| `/app/exchanges` | Borrowed and lent items, return/replacement countdown, tracking and overdue cases |
| `/app/inventory` | Import spreadsheet, stock and safety targets, failure logs, estimated service dates and replenishment suggestions |
| `/app/marketplace` | Browse parts, prices, seller reliability and purchase cart with optional stock top-up |
| `/app/network` | Factory/dealer/repair-shop discovery, company and seller profiles, scores and credit activity |
| `/app/shelves/[id]` | Mobile-friendly QR shelf update, photo, model, quantity, condition and confirmation date |
| `/app/inbox` | Request conversations and notification feed |

The demo must have a visible role-switcher within an isolated sample workspace so that a judge can experience both sides of the transaction. Build real state changes, interactive forms, filtering, validation, empty states and error recovery. Desktop presentation is primary for judging; QR shelf and emergency reporting should be particularly comfortable on a phone.

## 6. Architecture and implementation

The intended submission stack is Next.js with TypeScript, Tailwind CSS, accessible shadcn/ui components, and Supabase for authentication, Postgres, Realtime and Storage. Use GitHub as the source of truth for versioned application code, schema migrations, seed data and a concise setup README. Supabase has a documented Next.js integration. [Supabase Next.js guide](https://supabase.com/docs/guides/getting-started/tutorials/with-nextjs)

Lovable's standard app runtimes currently use TanStack Start or React + Vite. Since Next.js is the requested implementation target, use Lovable for the design system, screen layouts and interaction prototype, then bring the reviewed React components, styles and interactions into the Next.js application via Git sync/export. Keep a single Next.js submission app and avoid implementing two independent backends. [Lovable framework documentation](https://docs.lovable.dev/features/seo-aeo) · [Lovable hosting and Git sync](https://docs.lovable.dev/features/hosting-options)

### Backend outline

| Data group | Tables / records |
| --- | --- |
| Organization identity | organizations, profiles, organization_members, locations, operating_hours |
| Inventory | parts, inventory_items, shelves, failure_logs, stock_events |
| Sourcing | emergency_requests, offers, reservations, purchases |
| Mutual aid | exchanges, exchange_events, gate_passes, replacement_commitments |
| Communication | conversations, messages, message_attachments, notifications |
| Reputation | feedback, score_events, credit_events |

Store private inventory under organization-scoped access. Share only opted-in listings with authorized network participants. Enable RLS on exposed tables and storage. Use an authenticated server-side transaction to lock and reserve available quantity, validate organization and state transitions, and prevent oversubscription or duplicate credit awards. Use Realtime for offer, chat and fulfillment updates. Generate gate-pass drafts with transaction IDs and participant acknowledgement. Keep API secrets server-side. Use an isolated, resettable demo dataset so a public judge session cannot change another visitor's state or access real factory records.

Request lifecycle: `open → matched → reserved → collected → received → restart_confirmed`. Exchange lifecycle: `requested → accepted → picked_up → replacement_pending → delivered → closed`. Include declined, expired, cancelled and overdue transitions, and make releasing reservations and credit awards idempotent.

Start with a seeded dataset of 5 factories, 3 dealers, 2 repair shops, roughly 25–40 standardized parts, several failure logs, sample inventory rows, and a few past transactions. Use synthetic organization names and locations; make seed values easy to reset.

## 7. Build sequence

The exact deadline is unknown, so split the available time into relative blocks.

1. **First 15% — product and visual system.** Finalize the scenario, routes, component style, schema and seeded records. Create the Lovable design concept and initialize the Next.js repository.
2. **Next 35% — working vertical slice.** Auth/demo session, stock, search, request submission, lender approval, reservation, timeline, gate-pass draft and borrower restart confirmation. Verify state changes in both roles.
3. **Next 30% — supporting workflows.** Replacement loop, credits and scores, inventory risk, purchase/cart, relevant notifications, QR shelf onboarding and photo/voice input with manual fallback.
4. **Final 20% — demo and reliability.** Apply the reviewed design across screens, verify every critical button, desktop/mobile layouts and role isolation, prepare a working URL and record a short backup walkthrough. Document configured integrations and simulated events.

If the schedule compresses, preserve the completed emergency search-to-receipt flow first. Use seeded integrations for external OEM shipping, payment, route calculation and any AI services with uncertain access. A manual path must remain fully usable. Commit database migrations and seed/reset instructions together with code.

### Submission completion checklist

- Published, judge-accessible demo with no private credentials required for entry.
- Search and request creation, lender approval, reservation, receipt and replacement closure functioning against the same persisted data.
- Demonstrable prevention, messaging, QR inventory update, trust and incentive workflows.
- Clear sample data and integration statuses, accurate cost estimates and no unsupported compliance guarantees.
- README with launch steps, architecture, seed information, demo script, deployed URL, and short video link if required.

## 8. Pilot, impact and business plan

Start with one MIDC cluster and recruit 5–10 nearby factories, 2–3 dealers and 1–2 repair shops through an association contact. Onboard only their highest-priority compatible parts initially. Make the first stock upload or shelf scan assisted; require owners to confirm live urgent availability. Expansion to Butibori, MIHAN and additional clusters depends on stock overlap, turnaround and participant trust.

| Metric | Illustrative baseline | Pilot target |
| --- | --- | --- |
| Time to confirmed compatible offer | 1–2 hours of calls | 5–15 minutes |
| Time to local part receipt | 12 hours when central supply is needed | 45–90 minutes when eligible local stock exists |
| Confirmed offer rate | Unknown | At least 70% of pilot requests with a relevant local listing |
| On-time replacement | Unknown | 90% within agreed target |
| Inventory accuracy | Unknown | 95% of sampled confirmed listings correct |

These are proposed pilot targets. For a modeled incident at ₹20,000 lost contribution per downtime hour, reducing a 12-hour wait to 45 minutes could avoid 11.25 hours of downtime and ₹2,25,000 in losses if installation/restart timing is comparable. Replacement costs, transport and fees must be accounted for when calculating net benefit. Validate with actual timestamps, stock checks and the factory's confirmed loss-rate estimate. Record unmatched cases, declined loans, late replacements and inaccurate listings so failure is visible.

Business model hypothesis: initial participation and limited emergency access are free for verified pilot companies. Factories may pay a modest monthly fee for inventory analytics, additional users and procurement workflow. A transparent per-completed-exchange facilitation fee can support coordination and shop fulfillment. For illustration, 20 subscribing factories at ₹999/month implies ₹19,980 monthly subscription revenue before expenses; willingness to pay and costs remain unverified. Main operating costs are onboarding, verification, support, payments, maps and optional AI processing.

## 9. Demo and pitch

**0:00–0:20 — Hook.** A small bearing can stop a whole factory, even when an unused replacement is sitting two kilometres away.

**0:20–1:25 — Live interaction.** Open the incident dashboard. Enter the part with a photo/nameplate or part code. Show the closest verified match and its safety-stock limit. Select the peer, switch to the lender, approve the request, and show the reservation and RGP draft appearing for the buyer. Confirm receipt and restart in the sample workflow.

**1:25–1:55 — Close the loop.** Track the agreed 72-hour replacement, show the lender confirming receipt and the credit award, then show the company's updated inventory risk and recommended restock.

**1:55–2:25 — Network growth.** Scan a demo QR shelf record and publish an after-hours repair-shop listing. Show how a storekeeper with paper records can participate. Explain seller comparison and local-language input.

**2:25–3:00 — Business and outcome.** Show the illustrative downtime calculation, describe the Hingna pilot and the measured targets, and close with the message that every verified spare listed can help a nearby factory restart sooner.

### Likely judge questions

- **What is the innovation?** Combining local stock discovery, safe reservation, agreed replenishment and low-tech onboarding in a cluster-scale emergency workflow. Spare pooling already exists, so differentiation relies on execution and local adoption.
- **Why would factories help each other?** The network protects their minimum stock, lets them choose each offer, provides a replacement commitment, credits and documented transaction history. Test lender participation in the pilot.
- **How do you trust a paper-stock record?** CSV, manual or photo entry is only the initial listing. Urgent availability depends on owner verification, condition and recent confirmation. Protect against duplicates with a reservation transaction.
- **Will GST be avoided?** The gate pass is an operational document. The tax treatment and required documentation depend on the transaction, especially for replacement in kind. The production workflow would follow the applicable requirements.
- **Why AI?** It reduces manual entry and language barriers and helps assess maintenance risk. Exact part compatibility, lender approval and receipt are human-confirmed.
- **What if there is no match?** Keep the incident open, notify eligible dealers, expand the search radius and track quotes. Show no-match frequency in the pilot.
- **How do you know it saves money?** The application computes an illustrative cost from a user-supplied rate and actual or simulated timestamps. Confirm with factory data before presenting measured savings.

## 10. Lovable design brief

Create a polished, responsive B2B industrial emergency-procurement web application named SpareSort (tagline: Find it nearby. Restart faster.). Use a navy/graphite sidebar, off-white cards, teal availability accents and strong orange-red critical alerts. Design for maintenance engineers, storekeepers, factory procurement and nearby repair shops. Prioritize a highly legible operations dashboard and emergency sourcing screen. Use realistic spare-part imagery, an accurate-looking local map/list, clear stock freshness and estimated ETA, and visibly accessible status labels. Design the main demo around a fictional stopped conveyor in Hingna MIDC requiring one bearing marked 6205-2RS. The user can create the request from a model number/photo, find a nearby factory with surplus, request mutual aid, switch to a lender view, approve it, view a draft gate pass and track the replacement target. Provide role-based dashboards, predictive inventory with explainable alerts, marketplace/cart, request chat, notification inbox, network trust profiles and a mobile QR shelf update screen. Seed believable fictional data and provide working interactions and empty/error states. Explicitly label sample data and simulated external events. Use reusable React, Tailwind and accessible components suitable for porting to Next.js. Retain the planned Supabase integration boundaries so the final persistence layer can live in the Next.js application.
