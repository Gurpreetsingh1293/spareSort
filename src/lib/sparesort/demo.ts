import type {
  ActivityEntry,
  AidRequest,
  AppState,
  InventoryItem,
  Listing,
  Org,
  OrgMetrics,
  Part,
  RequestStatus,
  Role,
  Transcript,
} from "./types";
import { ROLE_ORG } from "./types";

export const money = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
export const id = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const dateOffset = (days: number) =>
  new Date(Date.now() + days * 86400000).toISOString();
const minuteOffset = (minutes: number) =>
  new Date(Date.now() + minutes * 60000).toISOString();

const metrics = (
  stockAccuracyPct: number,
  fulfilledOrders: number,
  avgResponseMin: number,
): OrgMetrics => ({
  loansTotal: 12,
  loansReturnedOnTime: 11,
  replacementsTotal: 10,
  replacementsKept: 9,
  avgResponseMin,
  stockAccuracyPct,
  fulfilledOrders,
  disputes: 1,
});

const org = (
  id: string,
  name: string,
  short: string,
  kind: Org["kind"],
  distanceKm: number,
  bearingDeg: number,
  afterHours: boolean,
  quality: number,
  orders: number,
): Org => ({
  id,
  name,
  short,
  kind,
  area: "Hingna MIDC",
  distanceKm,
  bearingDeg,
  afterHours,
  hours: afterHours ? "24-hour on-call" : "09:00–18:00",
  phone: "Demo contact",
  joinedOn: "2026-10-01",
  starter: orders === 0,
  metrics: metrics(quality, orders, afterHours ? 7 : 18),
});

const parts: Part[] = [
  {
    id: "6205-2RS",
    name: "Deep groove ball bearing",
    category: "Bearings",
    spec: "6205-2RS · 25 × 52 × 15 mm",
    image: "bearing",
    benchmark: { oemList: 1550, dealerAvg: 1250, usedAvg: 550 },
  },
  {
    id: "M18-PNP",
    name: "Inductive proximity sensor",
    category: "Sensors",
    spec: "M18 · 10–30V DC · PNP NO",
    image: "sensor",
    benchmark: { oemList: 1850, dealerAvg: 1450, usedAvg: 780 },
  },
  {
    id: "5/2-24V",
    name: "Solenoid control valve",
    category: "Valves",
    spec: "5/2 way · 24V DC",
    image: "valve",
    benchmark: { oemList: 2850, dealerAvg: 2450, usedAvg: 1500 },
  },
  {
    id: "A-42",
    name: "Industrial V-belt",
    category: "Belts",
    spec: "A-42 · A profile",
    image: "belt",
    benchmark: { oemList: 600, dealerAvg: 440, usedAvg: 180 },
  },
  {
    id: "LC1-09",
    name: "Motor contactor",
    category: "Electrical",
    spec: "9A · 3 pole · 24V",
    image: "contactor",
    benchmark: { oemList: 4100, dealerAvg: 3550, usedAvg: 2100 },
  },
];

export function seedDemo(): AppState {
  const organizations = [
    org("f-nimbus", "Nimbus Packaging", "NP", "factory", 0, 0, false, 98, 23),
    org(
      "f-kaveri",
      "Kaveri Auto Components",
      "KA",
      "factory",
      2.4,
      32,
      true,
      99,
      37,
    ),
    org("f-prime", "Prime Castings", "PC", "factory", 4.2, 145, false, 93, 18),
    org(
      "f-vidarbha",
      "Vidarbha Motion Works",
      "VM",
      "factory",
      6.4,
      270,
      false,
      95,
      12,
    ),
    org(
      "f-trident",
      "Trident Fabrication",
      "TF",
      "factory",
      8.1,
      210,
      false,
      90,
      0,
    ),
    org(
      "d-bharat",
      "Bharat Bearings",
      "BB",
      "dealer",
      5.8,
      108,
      false,
      98,
      108,
    ),
    org("d-patel", "Patel Hydraulics", "PH", "dealer", 7.4, 328, false, 94, 45),
    org(
      "d-allied",
      "Allied Industrial",
      "AI",
      "dealer",
      12.2,
      45,
      true,
      97,
      75,
    ),
    org("r-sai", "Sai Motor Rewinding", "SM", "repair", 1.7, 230, true, 88, 24),
    org(
      "r-nova",
      "Nova Machine Repair",
      "NR",
      "repair",
      3.8,
      300,
      true,
      95,
      16,
    ),
  ];
  const listing = (
    id: string,
    orgId: string,
    partId: string,
    qty: number,
    safetyStock: number,
    price: number | null,
    condition: Listing["condition"] = "new",
    stale = false,
  ): Listing => ({
    id,
    orgId,
    partId,
    qty,
    reserved: 0,
    safetyStock,
    condition,
    price,
    compatibility: condition === "new" ? "exact" : "review",
    compatNote:
      condition === "new"
        ? "Exact listed model • confirm specifications"
        : "Engineer condition approval needed",
    lastVerifiedAt: stale ? dateOffset(-4) : minuteOffset(-7),
    shelfCode: orgId === "r-sai" ? "SAI-A03" : `${orgId.toUpperCase()}-A01`,
    bin: "A-03",
    published: true,
  });
  const inventory: InventoryItem[] = [
    {
      id: "i1",
      partId: "6205-2RS",
      line: "Line 04 · Conveyor",
      onHand: 0,
      safetyTarget: 3,
      leadTimeDays: 4,
      unitCost: 1250,
      failures: [-119, -78, -39, 0].map(dateOffset),
    },
    {
      id: "i2",
      partId: "M18-PNP",
      line: "Line 02 · Filling",
      onHand: 1,
      safetyTarget: 3,
      leadTimeDays: 7,
      unitCost: 1450,
      failures: [-89, -60, -31].map(dateOffset),
    },
    {
      id: "i3",
      partId: "5/2-24V",
      line: "Line 06 · Pneumatic",
      onHand: 2,
      safetyTarget: 2,
      leadTimeDays: 5,
      unitCost: 2450,
      failures: [-155, -105, -52].map(dateOffset),
    },
    {
      id: "i4",
      partId: "A-42",
      line: "Line 01 · Drive",
      onHand: 6,
      safetyTarget: 4,
      leadTimeDays: 3,
      unitCost: 440,
      failures: [-105, -60, -15].map(dateOffset),
    },
    {
      id: "i5",
      partId: "LC1-09",
      line: "Panel 03 · Motor",
      onHand: 1,
      safetyTarget: 2,
      leadTimeDays: 8,
      unitCost: 3550,
      failures: [-180].map(dateOffset),
    },
  ];
  return {
    version: 1,
    role: "requester",
    seededAt: now(),
    orgs: organizations,
    parts,
    inventory,
    listings: [
      listing("l1", "f-kaveri", "6205-2RS", 5, 2, null),
      listing("l2", "d-bharat", "6205-2RS", 4, 0, 1250),
      listing("l3", "r-sai", "6205-2RS", 1, 0, 550, "used", true),
      listing("l4", "d-allied", "M18-PNP", 8, 0, 1450),
      listing("l5", "d-patel", "5/2-24V", 6, 0, 2450),
      listing("l6", "f-prime", "A-42", 9, 4, null),
      listing("l7", "d-bharat", "A-42", 15, 0, 440),
      listing("l8", "r-nova", "LC1-09", 2, 0, 2100, "refurbished"),
    ],
    incidents: [
      {
        id: "incident1",
        line: "Line 04",
        machine: "Conveyor drive · Station B",
        partId: "6205-2RS",
        qtyNeeded: 1,
        stoppedAt: minuteOffset(-23),
        status: "stopped",
        lossPerHour: 20000,
      },
    ],
    requests: [],
    cart: [],
    threads: [
      { id: "t0", title: "Nimbus ↔ Kaveri", orgIds: ["f-nimbus", "f-kaveri"] },
    ],
    messages: [
      {
        id: "m0",
        threadId: "t0",
        fromOrgId: "f-kaveri",
        text: "We have 6205-2RS bearings in stores. Reach out if you need one urgently.",
        createdAt: minuteOffset(-15),
      },
    ],
    notifications: [
      {
        id: "n0",
        orgId: "f-nimbus",
        text: "Line 04 bearing inventory is below safety stock.",
        link: { to: "/inventory" },
        read: false,
        createdAt: minuteOffset(-23),
      },
    ],
    credits: [
      {
        id: "c0",
        orgId: "f-nimbus",
        amount: 40,
        reason: "Pilot member contribution",
        at: dateOffset(-14),
      },
      {
        id: "c1",
        orgId: "f-kaveri",
        amount: 80,
        reason: "Previous mutual-aid fulfillment",
        at: dateOffset(-7),
      },
    ],
    activity: [
      {
        id: "a1",
        at: minuteOffset(-7),
        orgId: "f-kaveri",
        text: "Kaveri confirmed 3 lendable bearings",
        tone: "success",
      },
      {
        id: "a2",
        at: minuteOffset(-23),
        orgId: "f-nimbus",
        text: "Conveyor Line 04 reported stopped",
        tone: "urgent",
      },
      {
        id: "a3",
        at: minuteOffset(-42),
        orgId: "r-sai",
        text: "Sai Repair marked on-call availability",
        tone: "neutral",
      },
    ],
  };
}

export const freeStock = (listing: Listing) =>
  Math.max(0, listing.qty - listing.reserved - listing.safetyStock);
export const fresh = (listing: Listing) =>
  Date.now() - Date.parse(listing.lastVerifiedAt) < 24 * 3600000;
export const companyScore = (organization: Org) =>
  organization.starter
    ? null
    : Math.round(
        (40 * organization.metrics.loansReturnedOnTime) /
          Math.max(1, organization.metrics.loansTotal) +
          (30 * organization.metrics.replacementsKept) /
            Math.max(1, organization.metrics.replacementsTotal) +
          0.2 * organization.metrics.stockAccuracyPct +
          10 *
            (1 -
              Math.min(
                1,
                organization.metrics.disputes /
                  Math.max(1, organization.metrics.fulfilledOrders),
              )),
      );
export function borrowingTerms(state: AppState, orgId: string) {
  const organization = state.orgs.find((o) => o.id === orgId)!;
  const score = companyScore(organization);
  const limit = score === null || score < 70 ? 1 : score >= 90 ? 5 : 3;
  const active = state.requests.filter(
    (r) =>
      r.kind === "mutual_aid" &&
      r.requesterOrgId === orgId &&
      !["closed", "declined", "cancelled"].includes(r.status),
  ).length;
  return {
    active,
    limit,
    eligible: active < limit,
    fee:
      score !== null && score >= 90
        ? 79
        : score !== null && score >= 80
          ? 89
          : 99,
  };
}
export const sellerScore = (organization: Org) =>
  organization.starter
    ? null
    : Math.round(
        organization.metrics.stockAccuracyPct * 0.5 +
          Math.max(0, 100 - organization.metrics.avgResponseMin * 2) * 0.3 +
          (1 -
            Math.min(
              1,
              organization.metrics.disputes /
                Math.max(1, organization.metrics.fulfilledOrders),
            )) *
            20,
      );
export const duration = (iso: string) => {
  const mins = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60000));
  return mins < 60
    ? `${mins}m ago`
    : mins < 1440
      ? `${Math.floor(mins / 60)}h ago`
      : `${Math.floor(mins / 1440)}d ago`;
};
export const eta = (organization: Org) =>
  Math.round(10 + organization.distanceKm * 6);

export function rankedOffers(state: AppState, query: string, qty: number) {
  const cleaned = query.trim().toLowerCase();
  return state.listings
    .filter((listing) => {
      const part = state.parts.find((p) => p.id === listing.partId);
      return (
        listing.published &&
        freeStock(listing) >= qty &&
        listing.orgId !== ROLE_ORG[state.role] &&
        (!cleaned ||
          `${part?.id} ${part?.name} ${part?.spec}`
            .toLowerCase()
            .includes(cleaned))
      );
    })
    .sort((a, b) => {
      const score = (listing: Listing) => {
        const owner = state.orgs.find((o) => o.id === listing.orgId)!;
        const part = state.parts.find((p) => p.id === listing.partId);
        const pricePenalty =
          listing.price !== null && part
            ? Math.max(
                0,
                listing.price /
                  (listing.condition === "new"
                    ? part.benchmark.dealerAvg
                    : part.benchmark.usedAvg) -
                  1,
              ) * 10
            : 0;
        return (
          (fresh(listing) ? 40 : 0) +
          (listing.compatibility === "exact" ? 40 : 0) +
          (sellerScore(owner) ?? 50) * 0.2 -
          eta(owner) * 0.3 -
          pricePenalty
        );
      };
      return score(b) - score(a);
    });
}

export function prediction(item: InventoryItem) {
  const dates = [
    ...new Set(item.failures.map(Date.parse).filter(Number.isFinite)),
  ].sort((a, b) => a - b);
  const gaps = dates
    .slice(1)
    .map((date, i) => (date - dates[i]) / 86400000)
    .sort((a, b) => a - b);
  const middle = Math.floor(gaps.length / 2);
  const interval =
    gaps.length >= 2
      ? gaps.length % 2
        ? gaps[middle]
        : (gaps[middle - 1] + gaps[middle]) / 2
      : null;
  const due =
    interval === null
      ? null
      : new Date(dates[dates.length - 1] + interval * 86400000);
  const days = due ? Math.ceil((due.getTime() - Date.now()) / 86400000) : null;
  const shortage = Math.max(0, item.safetyTarget - item.onHand);
  const dueSoon = days !== null && days <= item.leadTimeDays;
  return {
    interval,
    due,
    days,
    shortage,
    suggested: shortage + (dueSoon ? 1 : 0),
    risk:
      item.onHand === 0
        ? "Critical"
        : dueSoon || shortage > 0
          ? "At risk"
          : "Healthy",
  };
}

function addActivity(
  state: AppState,
  orgId: string,
  text: string,
  tone: ActivityEntry["tone"] = "neutral",
) {
  return {
    ...state,
    activity: [
      { id: id(), at: now(), orgId, text, tone },
      ...state.activity,
    ].slice(0, 80),
  };
}

export function notify(
  state: AppState,
  orgId: string,
  text: string,
  requestId?: string,
): AppState {
  return {
    ...state,
    notifications: [
      {
        id: id(),
        orgId,
        text,
        read: false,
        createdAt: now(),
        link: requestId
          ? { to: "/requests/$id", id: requestId }
          : { to: "/network" },
      },
      ...state.notifications,
    ],
  };
}

export function createRequest(
  state: AppState,
  listingId: string,
  qty: number,
  note: string,
  reviewed: boolean,
  photo?: string,
  transcript?: Transcript,
): AppState {
  const listing = state.listings.find((l) => l.id === listingId);
  const requester = ROLE_ORG[state.role];
  if (
    !listing ||
    !listing.published ||
    requester === listing.orgId ||
    !Number.isInteger(qty) ||
    qty < 1 ||
    freeStock(listing) < qty ||
    (!reviewed && (!fresh(listing) || listing.compatibility !== "exact"))
  )
    return state;
  const terms = borrowingTerms(state, requester);
  if (listing.price === null && !terms.eligible) return state;
  const incident = state.incidents.find(
    (i) =>
      i.partId === listing.partId && i.status === "stopped" && !i.requestId,
  );
  const uid = id();
  const code = `SOS-${String(state.requests.length + 1).padStart(3, "0")}`;
  const request: AidRequest = {
    id: uid,
    code,
    kind: listing.price === null ? "mutual_aid" : "purchase",
    partId: listing.partId,
    qty,
    requesterOrgId: requester,
    providerOrgId: listing.orgId,
    listingId,
    note,
    photo,
    transcript,
    status: "pending",
    createdAt: now(),
    feeEstimate: listing.price === null ? terms.fee : 0,
    unitPrice: listing.price,
    gatePassNo: `RGP-${String(state.requests.length + 1001)}`,
    engineerReviewed: reviewed,
    creditsAwarded: false,
    incidentId: incident?.id,
    threadId: `thread-${uid}`,
    events: [
      {
        id: id(),
        at: now(),
        byOrgId: requester,
        label: "Request submitted",
        detail: "Waiting for provider confirmation",
      },
    ],
  };
  const next: AppState = {
    ...state,
    requests: [request, ...state.requests],
    incidents: state.incidents.map((i) =>
      i.id === incident?.id ? { ...i, requestId: uid } : i,
    ),
    threads: [
      ...state.threads,
      {
        id: request.threadId,
        title: `${code} · ${listing.partId}`,
        orgIds: [requester, listing.orgId],
        requestId: uid,
      },
    ],
    messages: [
      ...state.messages,
      {
        id: id(),
        fromOrgId: requester,
        threadId: request.threadId,
        text: note || `Urgent request for ${qty} × ${listing.partId}`,
        createdAt: now(),
        ...(photo
          ? {
              attachment: { kind: "image", dataUrl: photo, name: "Part photo" },
            }
          : {}),
        transcript,
      },
    ],
  };
  return notify(
    addActivity(
      next,
      requester,
      `${code} sent for ${listing.partId}`,
      "urgent",
    ),
    listing.orgId,
    `${code}: ${qty} × ${listing.partId} requested`,
    uid,
  );
}

const labels: Record<RequestStatus, string> = {
  pending: "Awaiting approval",
  approved: "Approved • reserved",
  declined: "Declined",
  cancelled: "Cancelled",
  received: "Part received",
  restarted: "Line restarted",
  replacement_dispatched: "Replacement dispatched",
  closed: "Completed",
};
export const statusLabel = (status: RequestStatus) => labels[status];

export function progressRequest(
  state: AppState,
  requestId: string,
  target: RequestStatus,
): AppState {
  const request = state.requests.find((r) => r.id === requestId);
  if (!request) return state;
  const me = ROLE_ORG[state.role];
  const isProvider = me === request.providerOrgId;
  const isBuyer = me === request.requesterOrgId;
  const listing = state.listings.find((l) => l.id === request.listingId);
  if (!listing) return state;
  const valid =
    (request.status === "pending" &&
      isProvider &&
      (target === "approved" || target === "declined")) ||
    (request.status === "pending" && isBuyer && target === "cancelled") ||
    (request.status === "approved" && isBuyer && target === "received") ||
    (request.status === "received" && isBuyer && target === "restarted") ||
    (request.status === "restarted" &&
      isBuyer &&
      target === "replacement_dispatched" &&
      request.kind === "mutual_aid") ||
    (request.status === "replacement_dispatched" &&
      isProvider &&
      target === "closed");
  if (!valid || (target === "approved" && freeStock(listing) < request.qty))
    return state;
  const final =
    target === "restarted" && request.kind === "purchase" ? "closed" : target;
  let newListing = listing;
  if (target === "approved")
    newListing = {
      ...listing,
      reserved: listing.reserved + request.qty,
      lastVerifiedAt: now(),
    };
  if (target === "received")
    newListing = {
      ...listing,
      qty: listing.qty - request.qty,
      reserved: listing.reserved - request.qty,
    };
  if (target === "closed" && !request.creditsAwarded)
    newListing = {
      ...listing,
      qty: listing.qty + request.qty,
      lastVerifiedAt: now(),
    };
  const creditEarned =
    target === "closed" &&
    request.kind === "mutual_aid" &&
    !request.creditsAwarded;
  const updated: AidRequest = {
    ...request,
    status: final,
    ...(target === "received"
      ? {
          receivedAt: now(),
          replacementDueAt:
            request.kind === "mutual_aid" ? dateOffset(3) : undefined,
        }
      : {}),
    ...(target === "replacement_dispatched"
      ? { replacementEtaAt: dateOffset(1) }
      : {}),
    creditsAwarded: creditEarned || request.creditsAwarded,
    events: [
      ...request.events,
      {
        id: id(),
        at: now(),
        byOrgId: me,
        label:
          target === "restarted"
            ? "Engineer confirmed restart (demo)"
            : statusLabel(target),
      },
    ],
  };
  const next: AppState = {
    ...state,
    requests: state.requests.map((r) => (r.id === requestId ? updated : r)),
    listings: state.listings.map((l) => (l.id === listing.id ? newListing : l)),
    incidents: state.incidents.map((i) =>
      i.id !== request.incidentId
        ? i
        : target === "restarted"
          ? { ...i, status: "restored", restoredAt: now() }
          : ["declined", "cancelled"].includes(target)
            ? { ...i, requestId: undefined }
            : i,
    ),
    credits: creditEarned
      ? [
          ...state.credits,
          {
            id: id(),
            orgId: request.providerOrgId,
            amount: 10,
            reason: `Completed mutual aid ${request.code}`,
            requestId,
            at: now(),
          },
        ]
      : state.credits,
    orgs: creditEarned
      ? state.orgs.map((o) =>
          o.id === request.requesterOrgId
            ? {
                ...o,
                metrics: {
                  ...o.metrics,
                  replacementsTotal: o.metrics.replacementsTotal + 1,
                  replacementsKept: o.metrics.replacementsKept + 1,
                },
              }
            : o.id === request.providerOrgId
              ? {
                  ...o,
                  metrics: {
                    ...o.metrics,
                    fulfilledOrders: o.metrics.fulfilledOrders + 1,
                  },
                }
              : o,
        )
      : state.orgs,
  };
  return notify(
    addActivity(
      next,
      me,
      `${request.code} · ${statusLabel(final)}`,
      final === "closed" ? "success" : "neutral",
    ),
    isProvider ? request.requesterOrgId : request.providerOrgId,
    `${request.code}: ${statusLabel(final)}`,
    requestId,
  );
}

export function setRole(state: AppState, role: Role): AppState {
  return { ...state, role };
}
