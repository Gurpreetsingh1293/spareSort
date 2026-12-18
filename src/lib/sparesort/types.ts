// Domain model for SpareSort. Framework-neutral: no React, no browser APIs.
// Shapes map 1:1 to future tables (orgs, parts, listings, requests, ...).

export type Role = "requester" | "lender" | "dealer" | "repair";
export type OrgKind = "factory" | "dealer" | "repair";
export type Condition = "new" | "used" | "refurbished";
export type Compatibility = "exact" | "equivalent" | "review";
export type PartImageKey =
  "bearing" | "sensor" | "valve" | "belt" | "contactor";

export interface OrgMetrics {
  loansTotal: number;
  loansReturnedOnTime: number;
  replacementsTotal: number;
  replacementsKept: number;
  avgResponseMin: number;
  stockAccuracyPct: number;
  fulfilledOrders: number;
  disputes: number;
}

export interface Org {
  id: string;
  name: string;
  short: string;
  kind: OrgKind;
  area: string;
  distanceKm: number; // from the requesting factory (demo origin)
  bearingDeg: number; // map placement around the origin
  hours: string;
  afterHours: boolean;
  phone: string;
  joinedOn: string;
  starter: boolean;
  metrics: OrgMetrics;
}

export interface Part {
  id: string;
  name: string;
  category: string;
  spec: string;
  image: PartImageKey;
  benchmark: { oemList: number; dealerAvg: number; usedAvg: number };
}

export interface Listing {
  id: string;
  orgId: string;
  partId: string;
  qty: number;
  reserved: number;
  safetyStock: number; // factories keep this back; dealers 0
  condition: Condition;
  price: number | null; // null = mutual-aid loan, no sale price
  compatibility: Compatibility;
  compatNote: string;
  lastVerifiedAt: string;
  shelfCode: string;
  bin: string;
  photo?: string;
  published: boolean;
}

export interface Transcript {
  text: string;
  source: "browser" | "gemini" | "manual" | "sample";
  translation?: {
    text: string;
    source: "sample" | "manual" | "browser" | "gemini";
  };
}

export interface TimelineEvent {
  id: string;
  at: string;
  byOrgId: string;
  label: string;
  detail?: string;
}

export type RequestKind = "mutual_aid" | "purchase";
export type RequestStatus =
  | "pending"
  | "approved"
  | "declined"
  | "cancelled"
  | "received"
  | "restarted"
  | "replacement_dispatched"
  | "closed";

export interface AidRequest {
  id: string;
  code: string;
  kind: RequestKind;
  partId: string;
  qty: number;
  requesterOrgId: string;
  providerOrgId: string;
  listingId: string;
  note: string;
  photo?: string;
  transcript?: Transcript;
  status: RequestStatus;
  createdAt: string;
  receivedAt?: string;
  replacementDueAt?: string;
  replacementEtaAt?: string;
  feeEstimate: number;
  unitPrice: number | null;
  gatePassNo: string;
  engineerReviewed: boolean;
  creditsAwarded: boolean;
  incidentId?: string;
  threadId: string;
  events: TimelineEvent[];
}

export interface Incident {
  id: string;
  line: string;
  machine: string;
  partId: string;
  qtyNeeded: number;
  stoppedAt: string;
  restoredAt?: string;
  status: "stopped" | "restored";
  requestId?: string;
  lossPerHour: number;
}

export interface InventoryItem {
  id: string;
  partId: string;
  line: string;
  onHand: number;
  safetyTarget: number;
  leadTimeDays: number;
  unitCost: number;
  failures: string[]; // ISO dates of logged failures / replacements
}

export interface CartLine {
  itemId: string;
  qty: number;
  suggested: number;
}

export interface Attachment {
  kind: "image" | "audio";
  dataUrl: string;
  name: string;
}

export interface Message {
  id: string;
  threadId: string;
  fromOrgId: string;
  text: string;
  createdAt: string;
  attachment?: Attachment;
  transcript?: Transcript;
}

export interface Thread {
  id: string;
  title: string;
  orgIds: string[];
  requestId?: string;
}

export type NotifLink =
  | { to: "/requests/$id"; id: string }
  | { to: "/inventory" }
  | { to: "/messages" }
  | { to: "/network" }
  | { to: "/scores" };

export interface Notification {
  id: string;
  orgId: string;
  text: string;
  link: NotifLink;
  read: boolean;
  createdAt: string;
}

export interface CreditEntry {
  id: string;
  orgId: string;
  amount: number;
  reason: string;
  requestId?: string;
  at: string;
}

export interface ActivityEntry {
  id: string;
  at: string;
  orgId: string;
  text: string;
  tone: "neutral" | "urgent" | "success";
}

export interface AppState {
  version: number;
  role: Role;
  seededAt: string;
  orgs: Org[];
  parts: Part[];
  listings: Listing[];
  requests: AidRequest[];
  incidents: Incident[];
  inventory: InventoryItem[];
  cart: CartLine[];
  threads: Thread[];
  messages: Message[];
  notifications: Notification[];
  credits: CreditEntry[];
  activity: ActivityEntry[];
}

export const ROLE_ORG: Record<Role, string> = {
  requester: "f-nimbus",
  lender: "f-kaveri",
  dealer: "d-bharat",
  repair: "r-sai",
};

export const ROLE_LABEL: Record<Role, string> = {
  requester: "Requesting factory",
  lender: "Lender factory",
  dealer: "Dealer",
  repair: "Repair shop",
};
