"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Activity as ActivityIcon,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Clock,
  Download,
  Factory,
  Handshake,
  LayoutDashboard,
  Menu,
  MessageCircle,
  Package,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  ShoppingCart,
  Siren,
  TrendingUp,
  Truck,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useDemoState } from "@/lib/use-demo-state";
import {
  borrowingTerms,
  companyScore,
  createRequest,
  duration,
  eta,
  freeStock,
  fresh,
  id,
  money,
  notify,
  prediction,
  progressRequest,
  rankedOffers,
  seedDemo,
  sellerScore,
  setRole,
  statusLabel,
} from "@/lib/sparesort/demo";
import {
  ROLE_LABEL,
  ROLE_ORG,
  type AppState,
  type AidRequest,
  type InventoryItem,
  type Listing,
  type RequestStatus,
  type Role,
  type Transcript,
} from "@/lib/sparesort/types";
import {
  Activity,
  Attachments,
  Button,
  Downtime,
  Empty,
  Modal,
  NearbyPreview,
  NetworkMap,
  OrgIcon,
  Panel,
  PartArt,
  Pill,
  RiskPreview,
  Step,
  readPhoto,
} from "./sparesort-ui";

type View =
  | "overview"
  | "emergency"
  | "exchanges"
  | "inventory"
  | "marketplace"
  | "network"
  | "inbox"
  | "trust";
type Change = (update: (state: AppState) => AppState, message?: string) => void;
type Go = (view: View) => void;
const menu = [
  { id: "overview", name: "Overview", icon: LayoutDashboard },
  { id: "emergency", name: "Emergency SOS", icon: Siren },
  { id: "exchanges", name: "RGP Co-op", icon: Handshake },
  { id: "inventory", name: "Predictive inventory", icon: Package },
  { id: "marketplace", name: "Marketplace", icon: ShoppingCart },
  { id: "network", name: "Local network", icon: Building2 },
  { id: "inbox", name: "Messages", icon: MessageCircle },
  { id: "trust", name: "Trust & credits", icon: ShieldCheck },
] as const;

function PageHeading({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children && <div className="heading-actions">{children}</div>}
    </div>
  );
}

export function SpareSort() {
  const initial = useMemo(seedDemo, []);
  const { state, setState, status, ready } = useDemoState(
    initial,
    "sparesort-demo-v1",
  );
  const [view, setView] = useState<View>("overview");
  const [query, setQuery] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<string>();
  const [thread, setThread] = useState<string>();
  const [shelfCode, setShelfCode] = useState<string>();
  const [toast, setToast] = useState("");
  const [notifications, setNotifications] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [reset, setReset] = useState(false);
  const me = ROLE_ORG[state.role];
  const current = state.orgs.find((o) => o.id === me)!;
  const unread = state.notifications.filter((n) => n.orgId === me && !n.read);
  const incoming = state.requests.filter(
    (r) => r.providerOrgId === me && r.status === "pending",
  ).length;
  const go: Go = (next) => {
    setView(next);
    setMobileNav(false);
    setNotifications(false);
    if (typeof window !== "undefined")
      window.scrollTo({ top: 0, behavior: "instant" });
  };
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shelf = params.get("shelf");
    if (shelf) {
      setShelfCode(shelf);
      setView("network");
    }
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  const change: Change = (update, message) => {
    const next = update(state);
    if (next === state) {
      setToast("This action is unavailable. Check the role, status and stock.");
      return;
    }
    setState(next);
    if (message) setToast(message);
  };
  function openRequest(requestId: string) {
    setSelectedRequest(requestId);
    go("exchanges");
  }
  function openThread(threadId: string) {
    setThread(threadId);
    go("inbox");
  }
  function openSearch(model = "6205-2RS") {
    setQuery(model);
    go("emergency");
  }
  function search(event: FormEvent) {
    event.preventDefault();
    go("emergency");
  }
  const activeLabel = menu.find((m) => m.id === view)?.name;

  if (!ready)
    return (
      <div className="loading-shell">
        <div className="brand-symbol">
          <Zap size={25} fill="currentColor" />
        </div>
        <strong>SpareSort</strong>
        <p>Loading your demo workspace…</p>
      </div>
    );

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "mobile-open" : ""}`}>
        <button className="brand" onClick={() => go("overview")}>
          <span className="brand-symbol">
            <Zap size={21} fill="currentColor" />
          </span>
          <span>
            spare<span className="brand-accent">sort.</span>
            <small>INDUSTRIAL NETWORK</small>
          </span>
        </button>
        <div className="workspace-card">
          <div className="workspace-icon">
            <Factory size={19} />
          </div>
          <div>
            <strong>Hingna MIDC</strong>
            <small>Nagpur, Maharashtra</small>
          </div>
          <ChevronDown size={14} />
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          {menu.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${view === item.id ? "active" : ""}`}
              onClick={() => go(item.id)}
            >
              <item.icon size={19} strokeWidth={1.7} />
              <span>{item.name}</span>
              {item.id === "emergency" &&
                state.incidents[0].status === "stopped" && (
                  <i className="nav-alert" />
                )}
              {item.id === "exchanges" && incoming > 0 && (
                <span className="nav-notice">{incoming}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="cluster-online">
            <span>
              <i /> Cluster online
            </span>
            <strong>10 connected partners</strong>
            <div className="cluster-bar">
              <i />
            </div>
          </div>
          <button className="reset-link" onClick={() => setReset(true)}>
            <RefreshCw size={15} /> Reset demo
          </button>
          <div className="sidebar-foot">
            <span className="demo-dot" /> Sample workspace
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobileNav(!mobileNav)}
            >
              <Menu size={22} />
            </button>
            <span>Workspace</span>
            <ChevronRight size={14} />
            <strong>{activeLabel}</strong>
          </div>
          <form className="top-search" onSubmit={search}>
            <Search size={17} />
            <input
              aria-label="Search for part"
              placeholder="Search part, SKU or name…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" aria-label="Search">
              <ArrowRight size={16} />
            </button>
          </form>
          <div className="top-controls">
            <span className={`sync-label ${status}`}>
              <i />
              {status === "synced"
                ? "Supabase synced"
                : status === "saving"
                  ? "Saving…"
                  : status === "offline"
                    ? "Offline cache"
                    : "Local demo"}
            </span>
            <div className="notification-wrap">
              <button
                className="icon-btn"
                aria-label="Notifications"
                onClick={() => setNotifications(!notifications)}
              >
                <Bell size={19} />
                {unread.length > 0 && (
                  <span className="notification-count">{unread.length}</span>
                )}
              </button>
              {notifications && (
                <div className="notification-pop">
                  <div className="flex justify-between items-center">
                    <h3>Notifications</h3>
                    <button
                      className="text-link"
                      onClick={() =>
                        change((s) => ({
                          ...s,
                          notifications: s.notifications.map((n) =>
                            n.orgId === me ? { ...n, read: true } : n,
                          ),
                        }))
                      }
                    >
                      Mark all read
                    </button>
                  </div>
                  {state.notifications
                    .filter((n) => n.orgId === me)
                    .slice(0, 8)
                    .map((n) => (
                      <button
                        key={n.id}
                        className={`notification-row ${n.read ? "read" : ""}`}
                        onClick={() => {
                          change((s) => ({
                            ...s,
                            notifications: s.notifications.map((x) =>
                              x.id === n.id ? { ...x, read: true } : x,
                            ),
                          }));
                          if (n.link.to === "/requests/$id")
                            openRequest(n.link.id);
                          else
                            go(
                              n.link.to === "/inventory"
                                ? "inventory"
                                : n.link.to === "/messages"
                                  ? "inbox"
                                  : n.link.to === "/scores"
                                    ? "trust"
                                    : "network",
                            );
                        }}
                      >
                        <span>{n.text}</span>
                        <small>{duration(n.createdAt)}</small>
                      </button>
                    ))}
                  {state.notifications.filter((n) => n.orgId === me).length ===
                    0 && <Empty message="You’re all caught up." />}
                </div>
              )}
            </div>
            <label className="role-control">
              <span className="avatar">{current.short}</span>
              <span className="role-description">
                <strong>{current.name}</strong>
                <small>Demo role</small>
              </span>
              <select
                aria-label="Switch demo role"
                value={state.role}
                onChange={(e) => {
                  change(
                    (s) => setRole(s, e.target.value as Role),
                    "Workspace switched",
                  );
                  setSelectedRequest(undefined);
                  setThread(undefined);
                }}
              >
                {Object.entries(ROLE_LABEL).map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </label>
          </div>
        </header>
        <main className="content">
          {view === "overview" && (
            <Dashboard
              state={state}
              go={go}
              openSearch={openSearch}
              openRequest={openRequest}
            />
          )}
          {view === "emergency" && (
            <Emergency
              state={state}
              change={change}
              query={query}
              setQuery={setQuery}
              onCreated={openRequest}
            />
          )}
          {view === "exchanges" && (
            <Exchanges
              state={state}
              change={change}
              selected={selectedRequest}
              onSelect={setSelectedRequest}
              onChat={openThread}
              onNew={() => openSearch()}
            />
          )}
          {view === "inventory" && (
            <Inventory state={state} change={change} go={go} />
          )}
          {view === "marketplace" && (
            <Marketplace
              state={state}
              change={change}
              go={go}
              onSearch={openSearch}
            />
          )}
          {view === "network" && (
            <Network
              state={state}
              change={change}
              shelfCode={shelfCode}
              setShelfCode={setShelfCode}
            />
          )}
          {view === "inbox" && (
            <Inbox
              state={state}
              change={change}
              selected={thread}
              onSelect={setThread}
            />
          )}
          {view === "trust" && <Trust state={state} />}
          <footer className="main-footer">
            <span>SpareSort · Hingna pilot workspace</span>
            <span>
              Fictional stock, simulated external events and estimates
            </span>
          </footer>
        </main>
      </div>
      {mobileNav && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileNav(false)}
        />
      )}
      {toast && (
        <div className="toast">
          <CircleCheck size={19} />
          {toast}
          <button onClick={() => setToast("")} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}
      {reset && (
        <Modal title="Reset demonstration?" onClose={() => setReset(false)}>
          <p>
            Restore fictional stock, requests, messages and credits to the
            starting scenario for this session.
          </p>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setReset(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setState(seedDemo());
                setReset(false);
                go("overview");
                setSelectedRequest(undefined);
                setToast("Demo reset");
              }}
            >
              Reset demo
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Dashboard({
  state,
  go,
  openSearch,
  openRequest,
}: {
  state: AppState;
  go: Go;
  openSearch: (query?: string) => void;
  openRequest: (id: string) => void;
}) {
  const incident = state.incidents[0];
  const me = ROLE_ORG[state.role];
  const org = state.orgs.find((o) => o.id === me)!;
  const pending = state.requests.filter(
    (r) => r.providerOrgId === me && r.status === "pending",
  );
  const active = state.requests.filter(
    (r) =>
      [r.providerOrgId, r.requesterOrgId].includes(me) &&
      !["closed", "declined", "cancelled"].includes(r.status),
  );
  const riskCount = state.inventory.filter(
    (i) => prediction(i).risk !== "Healthy",
  ).length;
  const credit = state.credits
    .filter((c) => c.orgId === me)
    .reduce((n, c) => n + c.amount, 0);
  const requester = state.role === "requester";
  const status = incident.status === "stopped";
  const nearby = rankedOffers(state, incident.partId, incident.qtyNeeded);
  const peer = nearby.find(
    (listing) => listing.price === null && fresh(listing),
  );
  const peerOrg = state.orgs.find(
    (organization) => organization.id === peer?.orgId,
  );
  return (
    <>
      <PageHeading
        title={`Good morning, ${requester ? "Rohan" : org.short + " team"}.`}
        subtitle={
          requester
            ? "Here’s what’s happening across your plant and local spare network."
            : `Manage your stock, incoming requests and commitments at ${org.name}.`
        }
      >
        <Pill tone="green">
          <span className="mini-dot" /> Hingna cluster
        </Pill>
        <Button onClick={() => (requester ? openSearch() : go("exchanges"))}>
          <Zap size={17} /> {requester ? "New urgent request" : "View requests"}
        </Button>
      </PageHeading>
      <div className="metrics">
        <div>
          <span className="metric-label">
            <Siren size={16} /> Active incidents
          </span>
          <div className="metric-main">
            <strong>{status && requester ? "01" : "00"}</strong>
            <Pill tone={status && requester ? "red" : "green"}>
              {status && requester ? "Critical" : "Clear"}
            </Pill>
          </div>
          <small>
            {status && requester
              ? "Conveyor line 04 stopped"
              : "No active stoppage"}
          </small>
        </div>
        <div>
          <span className="metric-label">
            <Package size={16} /> Inventory at risk
          </span>
          <div className="metric-main">
            <strong>{riskCount.toString().padStart(2, "0")}</strong>
            <span className="metric-trend amber">
              <TrendingUp size={15} /> Review
            </span>
          </div>
          <small>Below target or due soon</small>
        </div>
        <div>
          <span className="metric-label">
            <Users size={16} /> Local partners
          </span>
          <div className="metric-main">
            <strong>{state.orgs.length - 1}</strong>
            <span className="metric-trend">
              <ActivityIcon size={16} />{" "}
              {state.orgs.filter((o) => o.id !== me && o.afterHours).length}{" "}
              on-call
            </span>
          </div>
          <small>Within 15 km of your plant</small>
        </div>
        <div>
          <span className="metric-label">
            <Wallet size={16} /> Urgency credits
          </span>
          <div className="metric-main">
            <strong>{credit}</strong>
            <span className="metric-trend">
              <ArrowUpRight size={16} /> Community
            </span>
          </div>
          <small>Rewarded for completed aid</small>
        </div>
      </div>
      {requester ? (
        <section className="incident-hero">
          <div className="incident-copy">
            <div className="incident-tag">
              <span className={status ? "urgent-pulse" : "mini-dot"} />
              {status ? "ACTIVE PRODUCTION STOP" : "PRODUCTION RESTORED"}
            </div>
            <h2>{status ? "Line 04 is down." : "Line 04 is back."}</h2>
            <p>{incident.machine} · Maintenance request</p>
            <Downtime state={state} />
            <div className="hero-part">
              <PartArt part={state.parts[0]} />
              <div>
                <strong>6205-2RS</strong>
                <small>Deep groove ball bearing · 1 unit</small>
              </div>
            </div>
            <Button
              className="hero-action"
              onClick={() =>
                incident.requestId
                  ? openRequest(incident.requestId)
                  : openSearch()
              }
            >
              {incident.requestId ? "Track request" : "Find spare nearby"}
              <ArrowRight size={18} />
            </Button>
            <span className="hero-note">
              {incident.requestId
                ? "View your request and replacement timeline"
                : `${nearby.length} local listing${nearby.length === 1 ? "" : "s"} · safety-stock protected`}
            </span>
          </div>
          <div className="hero-visual">
            <div className="hero-photo" />
            <div className="hero-network">
              <span className="eyebrow">LIVE NETWORK · HINGNA</span>
              <NetworkMap
                orgs={state.orgs}
                compact
                highlighted={peerOrg?.id}
                onSelect={() => openSearch()}
              />
              <div className="hero-match">
                <div>
                  <span className="mini-dot" /> NEAREST VERIFIED PEER
                </div>
                <strong>{peerOrg?.name ?? "No verified peer available"}</strong>
                <small>
                  {peerOrg
                    ? `${peerOrg.distanceKm} km away · approx. ${eta(peerOrg)} min`
                    : "Compare dealer and repair-shop alternatives"}
                </small>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="provider-hero">
          <div>
            <div className="incident-tag">
              <span className="mini-dot" /> LOCAL MUTUAL AID
            </div>
            <h2>
              {pending.length
                ? `${pending.length} incoming request${pending.length > 1 ? "s" : ""}.`
                : "Ready to help your neighbours."}
            </h2>
            <p>
              {pending.length
                ? "Review the request, confirm compatibility and reserve available stock."
                : "Keep your stock current and respond when a factory needs a spare."}
            </p>
            <Button
              className="hero-action"
              onClick={() =>
                pending[0] ? openRequest(pending[0].id) : go("network")
              }
            >
              {pending.length ? "Review incoming request" : "Manage stock"}
              <ArrowRight size={18} />
            </Button>
          </div>
          <Handshake className="provider-art" size={125} strokeWidth={0.8} />
        </section>
      )}
      {active.length > 0 && (
        <Panel className="active-strip">
          <div>
            <strong>
              {active.length} active sourcing commitment
              {active.length > 1 ? "s" : ""}
            </strong>
            <p>Track approvals, receipts and replacements.</p>
          </div>
          <Button variant="secondary" onClick={() => openRequest(active[0].id)}>
            View {active[0].code}
            <ChevronRight size={16} />
          </Button>
        </Panel>
      )}
      <div className="dashboard-bottom">
        <RiskPreview state={state} onOpen={() => go("inventory")} />
        <NearbyPreview state={state} onOpen={() => go("network")} />
        <Activity state={state} />
      </div>
    </>
  );
}

function Emergency({
  state,
  change,
  query,
  setQuery,
  onCreated,
}: {
  state: AppState;
  change: Change;
  query: string;
  setQuery: (query: string) => void;
  onCreated: (id: string) => void;
}) {
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState(
    "Line 04 conveyor stopped. Need one spare urgently.",
  );
  const [photo, setPhoto] = useState<string>();
  const [audio, setAudio] = useState<string>();
  const [transcript, setTranscript] = useState<Transcript>();
  const [selected, setSelected] = useState<Listing>();
  const [reviewed, setReviewed] = useState(false);
  const [filter, setFilter] = useState("all");
  const matches = rankedOffers(state, query, qty).filter(
    (l) =>
      filter === "all" ||
      (filter === "borrow" ? l.price === null : l.price !== null),
  );
  const part = state.parts.find((p) => p.id === query.trim().toUpperCase());
  const terms = borrowingTerms(state, ROLE_ORG[state.role]);
  function submit() {
    if (!selected) return;
    const next = createRequest(
      state,
      selected.id,
      qty,
      note,
      reviewed,
      photo,
      transcript,
    );
    if (next === state) {
      change((s) => s);
      return;
    }
    const request = next.requests[0];
    if (audio) {
      const message = next.messages.find(
        (m) => m.threadId === request.threadId,
      );
      if (message)
        next.messages.push({
          ...message,
          id: id(),
          attachment: { kind: "audio", dataUrl: audio, name: "Voice note" },
        });
    }
    change(() => next, "Request sent to the provider");
    setSelected(undefined);
    onCreated(request.id);
  }
  return (
    <>
      <PageHeading
        title="Emergency sourcing"
        subtitle="Find a compatible spare, confirm availability and get your line moving."
      />
      <div className="emergency-layout">
        <Panel className="request-form">
          <div className="panel-heading">
            <div>
              <span className="eyebrow text-danger">REPORT A BREAKDOWN</span>
              <h2>Find a spare</h2>
            </div>
            <Siren size={23} className="text-danger" />
          </div>
          <label className="field-label" htmlFor="part-query">
            Part number or name
          </label>
          <div className="input-icon">
            <Search size={17} />
            <input
              id="part-query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="6205-2RS"
            />
          </div>
          <div className="suggestions">
            {state.parts.slice(0, 4).map((p) => (
              <button key={p.id} onClick={() => setQuery(p.id)}>
                {p.id}
              </button>
            ))}
          </div>
          {part && (
            <div className="selected-part">
              <PartArt part={part} />
              <div>
                <strong>{part.name}</strong>
                <p>{part.spec}</p>
              </div>
              <Check size={16} />
            </div>
          )}
          <label className="field-label" htmlFor="request-qty">
            Quantity required
          </label>
          <input
            id="request-qty"
            type="number"
            min="1"
            max="999"
            value={qty}
            onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
          />
          <label className="field-label" htmlFor="request-note">
            Incident details
          </label>
          <textarea
            id="request-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
          />
          <Attachments
            photo={photo}
            onPhoto={setPhoto}
            transcript={transcript}
            onTranscript={setTranscript}
            audio={audio}
            onAudio={setAudio}
          />
          <div className="info-box">
            <ShieldCheck size={18} />
            <span>
              Availability respects each lender's minimum stock. Part
              specifications and condition require confirmation.
            </span>
          </div>
        </Panel>
        <div className="matches">
          <div className="results-heading">
            <div>
              <h2>
                Nearby matches <span>{matches.length}</span>
              </h2>
              <p>
                Ranked by verified stock, compatibility, ETA and reliability.
              </p>
            </div>
            <div className="tabs">
              {[
                ["all", "All"],
                ["borrow", "Borrow"],
                ["buy", "Buy"],
              ].map(([v, label]) => (
                <button
                  key={v}
                  className={filter === v ? "active" : ""}
                  onClick={() => setFilter(v)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {matches.length === 0 && (
            <Panel>
              <Empty message="No available matching stock. Try a different model or lower quantity." />
            </Panel>
          )}
          {matches.map((listing, i) => {
            const owner = state.orgs.find((o) => o.id === listing.orgId)!;
            const currentPart = state.parts.find(
              (p) => p.id === listing.partId,
            );
            const verified = fresh(listing);
            const benchmark = currentPart
              ? listing.condition === "new"
                ? currentPart.benchmark.dealerAvg
                : currentPart.benchmark.usedAvg
              : null;
            const highQuote =
              listing.price !== null &&
              benchmark !== null &&
              listing.price > benchmark * 1.25;
            return (
              <Panel
                key={listing.id}
                className={`offer-card ${i === 0 && verified ? "recommended" : ""}`}
              >
                <div className="offer-top">
                  <PartArt part={currentPart} photo={listing.photo} large />
                  <div className="offer-name">
                    <div className="flex flex-wrap gap-2 items-center">
                      <strong>{owner.name}</strong>
                      {i === 0 && verified && (
                        <Pill tone="green">Best match</Pill>
                      )}
                    </div>
                    <p>
                      {owner.kind} · {currentPart?.id}
                    </p>
                    <span className="offer-rating">
                      <ShieldCheck size={14} /> Seller{" "}
                      {sellerScore(owner) ?? "New"} ·{" "}
                      {owner.metrics.fulfilledOrders} completed
                    </span>
                  </div>
                  <div className="offer-price">
                    <strong>
                      {listing.price === null
                        ? "Mutual aid"
                        : money(listing.price)}
                    </strong>
                    <small>
                      {listing.price === null
                        ? "Replacement commitment"
                        : "Per unit · sample quote"}
                    </small>
                  </div>
                </div>
                <div className="offer-detail-grid">
                  <div>
                    <small>Availability</small>
                    <strong>{freeStock(listing)} units</strong>
                  </div>
                  <div>
                    <small>Distance</small>
                    <strong>{owner.distanceKm} km</strong>
                  </div>
                  <div>
                    <small>Estimated pickup</small>
                    <strong>
                      {verified ? `${eta(owner)} min` : "Confirm"}
                    </strong>
                  </div>
                  <div>
                    <small>Stock checked</small>
                    <strong>{duration(listing.lastVerifiedAt)}</strong>
                  </div>
                </div>
                <div className="offer-bottom">
                  <div className="flex flex-wrap gap-2">
                    <Pill tone={verified ? "green" : "amber"}>
                      {verified ? "Verified stock" : "Needs reconfirmation"}
                    </Pill>
                    <Pill
                      tone={listing.condition === "new" ? "neutral" : "amber"}
                    >
                      {listing.condition}
                    </Pill>
                    {listing.safetyStock > 0 && (
                      <Pill>Safety stock {listing.safetyStock}</Pill>
                    )}
                    {highQuote && (
                      <Pill tone="amber">Above sample benchmark</Pill>
                    )}
                  </div>
                  <Button
                    variant={i === 0 ? "primary" : "secondary"}
                    onClick={() => {
                      setSelected(listing);
                      setReviewed(false);
                    }}
                  >
                    {listing.price === null
                      ? "Request mutual aid"
                      : "Request purchase"}
                    <ArrowRight size={16} />
                  </Button>
                </div>
              </Panel>
            );
          })}
          <Panel className="map-panel">
            <div className="panel-heading">
              <h2>Cluster map</h2>
              <Pill>Estimated distance</Pill>
            </div>
            <NetworkMap
              orgs={state.orgs}
              highlighted={matches[0]?.orgId}
              onSelect={(o) => {
                const offer = matches.find((l) => l.orgId === o.id);
                if (offer) {
                  setSelected(offer);
                  setReviewed(false);
                }
              }}
            />
          </Panel>
        </div>
      </div>
      {selected && (
        <Modal
          title={
            selected.price === null
              ? "Confirm mutual-aid request"
              : "Confirm purchase request"
          }
          onClose={() => setSelected(undefined)}
        >
          <div className="confirmation-summary">
            <strong>
              {qty} × {selected.partId}
            </strong>
            <p>
              {state.orgs.find((o) => o.id === selected.orgId)?.name} ·{" "}
              {freeStock(selected)} available
            </p>
            <p>
              {selected.price === null
                ? `Sample facilitation fee ${money(terms.fee)} · replacement target 72 hours after receipt`
                : `${money(selected.price * qty)} sample quote`}
            </p>
          </div>
          <label className="check-label">
            <input
              type="checkbox"
              checked={reviewed}
              onChange={(e) => setReviewed(e.target.checked)}
            />{" "}
            I have checked the specification and will confirm condition with the
            provider before collection.
          </label>
          {!fresh(selected) && (
            <p className="warning-copy">
              The provider must reconfirm stock before approval.
            </p>
          )}
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setSelected(undefined)}>
              Cancel
            </Button>
            {selected.price === null && !terms.eligible && (
              <p className="warning-copy">
                Borrowing limit reached ({terms.active}/{terms.limit}). Complete
                an open exchange or use a purchase offer.
              </p>
            )}
            <Button
              disabled={
                !reviewed || (selected.price === null && !terms.eligible)
              }
              onClick={submit}
            >
              Send request
              <Send size={15} />
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

function Exchanges({
  state,
  change,
  selected,
  onSelect,
  onChat,
  onNew,
}: {
  state: AppState;
  change: Change;
  selected?: string;
  onSelect: (id?: string) => void;
  onChat: (id: string) => void;
  onNew: () => void;
}) {
  const me = ROLE_ORG[state.role];
  const requests = state.requests.filter(
    (r) => r.requesterOrgId === me || r.providerOrgId === me,
  );
  const request = requests.find((r) => r.id === selected) ?? requests[0];
  const [gatePass, setGatePass] = useState(false);
  const next = (target: RequestStatus) => {
    if (request)
      change(
        (s) => progressRequest(s, request.id, target),
        statusLabel(target),
      );
  };
  const actions = (r: AidRequest) => {
    const provider = r.providerOrgId === me;
    switch (r.status) {
      case "pending":
        return provider ? (
          <>
            <Button variant="secondary" onClick={() => next("declined")}>
              Decline
            </Button>
            <Button onClick={() => next("approved")}>
              Confirm stock & approve <Check size={17} />
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={() => next("cancelled")}>
            Cancel request
          </Button>
        );
      case "approved":
        return (
          !provider && (
            <Button onClick={() => next("received")}>
              <Package size={16} /> Confirm part received
            </Button>
          )
        );
      case "received":
        return (
          !provider && (
            <Button onClick={() => next("restarted")}>
              <Zap size={16} /> Confirm line restarted
            </Button>
          )
        );
      case "restarted":
        return (
          !provider &&
          r.kind === "mutual_aid" && (
            <Button onClick={() => next("replacement_dispatched")}>
              <Truck size={16} /> Simulate OEM dispatch
            </Button>
          )
        );
      case "replacement_dispatched":
        return (
          provider && (
            <Button onClick={() => next("closed")}>
              <Check size={17} /> Confirm replacement received
            </Button>
          )
        );
      default:
        return null;
    }
  };
  return (
    <>
      <PageHeading
        title="RGP Co-op"
        subtitle="Manage mutual-aid exchanges, purchase requests and replacement commitments."
      >
        <Button onClick={onNew}>
          <Plus size={16} /> New request
        </Button>
      </PageHeading>
      {!request ? (
        <Panel>
          <Empty message="No requests for this organization yet. Use Emergency SOS to create one or switch to a provider role." />
          <div className="center-actions">
            <Button onClick={onNew}>
              Find a spare
              <ArrowRight size={16} />
            </Button>
          </div>
        </Panel>
      ) : (
        <div className="exchange-layout">
          <Panel className="request-list">
            <div className="panel-heading">
              <h2>
                Requests <span className="count-small">{requests.length}</span>
              </h2>
            </div>
            {requests.map((r) => (
              <button
                className={`request-row ${r.id === request.id ? "selected" : ""}`}
                key={r.id}
                onClick={() => onSelect(r.id)}
              >
                <div>
                  <strong>
                    {r.code} · {r.partId}
                  </strong>
                  <p>
                    {r.providerOrgId === me ? "Incoming" : "Outgoing"} · {r.qty}{" "}
                    unit(s)
                  </p>
                  <Pill
                    tone={
                      r.status === "closed"
                        ? "green"
                        : r.status === "pending"
                          ? "amber"
                          : "neutral"
                    }
                  >
                    {statusLabel(r.status)}
                  </Pill>
                </div>
                <ChevronRight size={16} />
              </button>
            ))}
          </Panel>
          <div className="exchange-detail">
            <Panel>
              <div className="panel-heading">
                <div>
                  <Pill tone={request.status === "closed" ? "green" : "amber"}>
                    {statusLabel(request.status)}
                  </Pill>
                  <h2 className="mt-3">
                    {request.code} · {request.partId}
                  </h2>
                  <p>
                    {request.kind === "mutual_aid"
                      ? "Mutual-aid exchange"
                      : "Purchase request"}{" "}
                    · {request.qty} unit(s)
                  </p>
                </div>
                <PartArt
                  part={state.parts.find((p) => p.id === request.partId)}
                  photo={request.photo}
                  large
                />
              </div>
              <div className="party-grid">
                {[request.requesterOrgId, request.providerOrgId].map(
                  (orgId, i) => {
                    const organization = state.orgs.find(
                      (o) => o.id === orgId,
                    )!;
                    return (
                      <div key={orgId}>
                        <span className="field-label">
                          {i ? "Provider" : "Requesting factory"}
                        </span>
                        <OrgIcon organization={organization} />
                        <strong>{organization.name}</strong>
                        <small>
                          {organization.distanceKm} km · {organization.area}
                        </small>
                      </div>
                    );
                  },
                )}
              </div>
              <p className="request-note">{request.note}</p>
              {request.transcript && (
                <div className="info-box">
                  <MessageCircle size={16} />
                  <span>
                    {request.transcript.text}
                    <br />
                    <small>
                      {request.transcript.translation?.text} (
                      {request.transcript.source})
                    </small>
                  </span>
                </div>
              )}
              <div className="request-btns">
                <Button
                  variant="secondary"
                  onClick={() => onChat(request.threadId)}
                >
                  <MessageCircle size={16} /> Open conversation
                </Button>
                {request.status !== "pending" &&
                  request.status !== "declined" &&
                  request.status !== "cancelled" && (
                    <Button
                      variant="secondary"
                      onClick={() => setGatePass(true)}
                    >
                      <Download size={16} /> RGP draft
                    </Button>
                  )}
                {actions(request)}
              </div>
              {(
                [
                  "pending",
                  "approved",
                  "received",
                  "restarted",
                  "replacement_dispatched",
                ] as RequestStatus[]
              ).includes(request.status) &&
                !actions(request) && (
                  <p className="muted-text">
                    Waiting for the other participant. Use the role switcher to
                    continue the demo.
                  </p>
                )}
            </Panel>
            <div className="exchange-panels">
              <Panel>
                <div className="panel-heading">
                  <h2>Event timeline</h2>
                </div>
                {request.events.map((e) => (
                  <Step
                    key={e.id}
                    done
                    label={e.label}
                    sub={`${state.orgs.find((o) => o.id === e.byOrgId)?.name} · ${duration(e.at)}`}
                  />
                ))}
                {!request.events.some((e) => e.label.includes("Completed")) &&
                  request.status !== "closed" && (
                    <Step
                      done={false}
                      label="Next confirmation"
                      sub="Waiting for the next participant"
                    />
                  )}
              </Panel>
              <Panel>
                <div className="panel-heading">
                  <h2>Replacement commitment</h2>
                  <Clock size={20} />
                </div>
                {request.kind === "mutual_aid" ? (
                  <>
                    <p className="replacement-time">
                      {request.replacementDueAt
                        ? `${Math.max(0, Math.ceil((Date.parse(request.replacementDueAt) - Date.now()) / 3600000))}h remaining`
                        : "72 hours"}
                    </p>
                    <p className="muted-text">
                      Target after confirmed receipt. OEM shipping is a
                      simulated event.
                    </p>
                    <div className="summary-line">
                      <span>Facilitation estimate</span>
                      <strong>{money(request.feeEstimate)}</strong>
                    </div>
                    <div className="summary-line">
                      <span>Lender reward</span>
                      <strong>
                        {request.creditsAwarded
                          ? "+10 awarded"
                          : "+10 credits on closure"}
                      </strong>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="replacement-time">
                      {money((request.unitPrice ?? 0) * request.qty)}
                    </p>
                    <p className="muted-text">
                      Sample purchase quote · no payment processed
                    </p>
                  </>
                )}
              </Panel>
            </div>
          </div>
        </div>
      )}
      {gatePass && request && (
        <Modal
          title="Sample Returnable Gate Pass"
          onClose={() => setGatePass(false)}
        >
          <div className="print-area gate-pass">
            <div className="gate-mark">sparesort.</div>
            <h2>{request.gatePassNo}</h2>
            <Pill tone="amber">DEMO DRAFT</Pill>
            <div className="summary-line">
              <span>Part</span>
              <strong>
                {request.partId} × {request.qty}
              </strong>
            </div>
            <div className="summary-line">
              <span>From</span>
              <strong>
                {state.orgs.find((o) => o.id === request.providerOrgId)?.name}
              </strong>
            </div>
            <div className="summary-line">
              <span>To</span>
              <strong>
                {state.orgs.find((o) => o.id === request.requesterOrgId)?.name}
              </strong>
            </div>
            <div className="summary-line">
              <span>Replacement target</span>
              <strong>
                {request.replacementDueAt
                  ? new Date(request.replacementDueAt).toLocaleString()
                  : "72h after receipt"}
              </strong>
            </div>
            <p>
              Sample operational gate pass. Applicable invoices, tax and
              transport documents require finance confirmation.
            </p>
          </div>
          <div className="modal-actions no-print">
            <Button onClick={() => window.print()}>
              <Download size={16} /> Print / Save PDF
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

function Inventory({
  state,
  change,
  go,
}: {
  state: AppState;
  change: Change;
  go: Go;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState<InventoryItem>();
  const [failureDate, setFailureDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [search, setSearch] = useState("");
  const rows = state.inventory.filter((i) =>
    `${i.partId} ${i.line}`.toLowerCase().includes(search.toLowerCase()),
  );
  const addCart = (item: InventoryItem) =>
    change(
      (s) => ({
        ...s,
        cart: [
          ...s.cart.filter((c) => c.itemId !== item.id),
          {
            itemId: item.id,
            qty: Math.max(1, prediction(item).suggested),
            suggested: prediction(item).suggested,
          },
        ],
      }),
      "Added replenishment to cart",
    );
  async function importCsv(file: File) {
    const lines = (await file.text())
      .replace(/^\uFEFF/, "")
      .trim()
      .split(/\r?\n/);
    const updates: {
      partId: string;
      line: string;
      onHand: number;
      target: number;
      lead: number;
      cost: number;
      failures: string[];
    }[] = [];
    for (const line of lines.slice(1)) {
      const [partId, machine, stock, target, lead, cost, failures] = line
        .split(",")
        .map((v) => v.trim());
      if (
        !partId ||
        !machine ||
        ![stock, target, lead, cost].every(
          (v) =>
            v !== undefined &&
            v !== "" &&
            Number.isFinite(Number(v)) &&
            Number(v) >= 0,
        ) ||
        !state.parts.some((p) => p.id === partId)
      )
        continue;
      updates.push({
        partId,
        line: machine,
        onHand: Math.floor(Number(stock)),
        target: Math.floor(Number(target)),
        lead: Number(lead),
        cost: Number(cost),
        failures: (failures || "")
          .split("|")
          .filter(
            (v) =>
              /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)),
          ),
      });
    }
    if (!updates.length) {
      change((s) => s);
      return;
    }
    change(
      (s) => ({
        ...s,
        inventory: updates.reduce((items, update) => {
          const existing = items.find((i) => i.partId === update.partId);
          const entry: InventoryItem = {
            id: existing?.id ?? id(),
            partId: update.partId,
            line: update.line,
            onHand: update.onHand,
            safetyTarget: update.target,
            leadTimeDays: update.lead,
            unitCost: update.cost,
            failures: [
              ...new Set([...(existing?.failures ?? []), ...update.failures]),
            ],
          };
          return [...items.filter((i) => i.partId !== update.partId), entry];
        }, s.inventory),
      }),
      `${updates.length} stock rows imported`,
    );
  }
  function template() {
    const blob = new Blob(
      [
        "partId,line,onHand,safetyTarget,leadTimeDays,unitCost,failureDates\n6205-2RS,Line 04,1,3,4,1250,2026-10-01|2026-11-09\n",
      ],
      { type: "text/csv" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sparesort-inventory-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }
  const critical = state.inventory.filter(
    (i) => prediction(i).risk === "Critical",
  ).length;
  const due = state.inventory.filter(
    (i) => prediction(i).days !== null && prediction(i).days! <= i.leadTimeDays,
  ).length;
  return (
    <>
      <PageHeading
        title="Predictive inventory"
        subtitle="Plan ahead with explainable failure history, lead times and safety-stock alerts."
      >
        <Button variant="secondary" onClick={template}>
          <Download size={16} /> CSV template
        </Button>
        <Button onClick={() => fileInput.current?.click()}>
          <Plus size={16} /> Import inventory
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept=".csv,text/csv"
          hidden
          onChange={(e) => {
            if (e.target.files?.[0]) void importCsv(e.target.files[0]);
            e.target.value = "";
          }}
        />
      </PageHeading>
      <div className="metrics inventory-metrics">
        <div>
          <span className="metric-label">
            <Package size={16} /> Tracked components
          </span>
          <div className="metric-main">
            <strong>{state.inventory.length}</strong>
          </div>
          <small>In this sample plant</small>
        </div>
        <div>
          <span className="metric-label">
            <Siren size={16} /> Critical stockouts
          </span>
          <div className="metric-main">
            <strong>{critical}</strong>
            <Pill tone="red">Critical</Pill>
          </div>
          <small>Zero on hand</small>
        </div>
        <div>
          <span className="metric-label">
            <Clock size={16} /> Due within lead time
          </span>
          <div className="metric-main">
            <strong>{due}</strong>
            <Pill tone="amber">Review</Pill>
          </div>
          <small>Estimated from failure logs</small>
        </div>
        <div>
          <span className="metric-label">
            <ShoppingCart size={16} /> Replenishment cart
          </span>
          <div className="metric-main">
            <strong>{state.cart.reduce((n, c) => n + c.qty, 0)}</strong>
            <button className="text-link" onClick={() => go("marketplace")}>
              Open cart <ArrowRight size={15} />
            </button>
          </div>
          <small>Suggested quantities are editable</small>
        </div>
      </div>
      <Panel>
        <div className="panel-heading">
          <div>
            <h2>Component health & stock</h2>
            <p>
              Median historical failure interval · sparse histories require
              manual review
            </p>
          </div>
          <div className="input-icon table-search">
            <Search size={16} />
            <input
              placeholder="Filter inventory"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Part / asset</th>
                <th>On hand / safety</th>
                <th>Next due estimate</th>
                <th>Risk</th>
                <th>Suggested buy</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => {
                const part = state.parts.find((p) => p.id === item.partId);
                const p = prediction(item);
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="table-part">
                        <PartArt part={part} />
                        <div>
                          <strong>{item.partId}</strong>
                          <small>{item.line}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <strong>
                        {item.onHand} / {item.safetyTarget}
                      </strong>
                      <div className="stock-bar">
                        <span
                          style={{
                            width: `${Math.min(100, (item.onHand / Math.max(1, item.safetyTarget)) * 100)}%`,
                          }}
                        />
                      </div>
                    </td>
                    <td>
                      <strong>
                        {p.due?.toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        }) ?? "Needs history"}
                      </strong>
                      <small>
                        {p.interval !== null
                          ? `${Math.round(p.interval)} day interval · ${item.failures.length} logs`
                          : `${item.failures.length} log(s)`}
                      </small>
                    </td>
                    <td>
                      <Pill
                        tone={
                          p.risk === "Critical"
                            ? "red"
                            : p.risk === "At risk"
                              ? "amber"
                              : "green"
                        }
                      >
                        {p.risk}
                      </Pill>
                    </td>
                    <td>
                      <strong>{p.suggested} units</strong>
                      <small>{p.shortage} below safety</small>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="text-link"
                          onClick={() => {
                            setEditing({ ...item });
                            setFailureDate(
                              new Date().toISOString().slice(0, 10),
                            );
                          }}
                        >
                          Edit / logs
                        </button>
                        <Button
                          variant="secondary"
                          onClick={() => addCart(item)}
                          disabled={p.suggested === 0}
                        >
                          <Plus size={15} /> Add
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && <Empty message="No matching components." />}
        </div>
      </Panel>
      <Panel className="explain-panel">
        <div>
          <Pill tone="green">
            <TrendingUp size={14} /> Explainable prediction
          </Pill>
          <h2>How the risk is calculated</h2>
          <p>
            Next service estimate = most recent logged failure plus the median
            interval between failures. Recommended quantity = safety-stock
            shortage plus one unit if the estimated service date falls within
            the lead time. Sparse history uses stock thresholds.
          </p>
        </div>
        <Button variant="secondary" onClick={() => go("marketplace")}>
          Review replenishment cart <ArrowRight size={16} />
        </Button>
      </Panel>
      {editing && (
        <Modal
          title={`Edit ${editing.partId}`}
          onClose={() => setEditing(undefined)}
        >
          <div className="form-grid">
            <label>
              On-hand stock
              <input
                type="number"
                min="0"
                value={editing.onHand}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    onHand: Math.max(0, Math.floor(Number(e.target.value))),
                  })
                }
              />
            </label>
            <label>
              Safety target
              <input
                type="number"
                min="0"
                value={editing.safetyTarget}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    safetyTarget: Math.max(
                      0,
                      Math.floor(Number(e.target.value)),
                    ),
                  })
                }
              />
            </label>
            <label>
              Lead time (days)
              <input
                type="number"
                min="0"
                value={editing.leadTimeDays}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    leadTimeDays: Math.max(0, Number(e.target.value)),
                  })
                }
              />
            </label>
            <label>
              Unit cost (₹)
              <input
                type="number"
                min="0"
                value={editing.unitCost}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    unitCost: Math.max(0, Number(e.target.value)),
                  })
                }
              />
            </label>
          </div>
          <h3>Failure / service history</h3>
          <div className="history-list">
            {editing.failures.map((date, i) => (
              <div key={`${date}-${i}`}>
                <Clock size={14} />
                {new Date(date).toLocaleDateString("en-IN")}
                <button
                  onClick={() =>
                    setEditing({
                      ...editing,
                      failures: editing.failures.filter((_, idx) => idx !== i),
                    })
                  }
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              aria-label="Failure date"
              type="date"
              value={failureDate}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setFailureDate(e.target.value)}
            />
            <Button
              variant="secondary"
              onClick={() => {
                if (
                  failureDate &&
                  !editing.failures.some((d) => d.slice(0, 10) === failureDate)
                )
                  setEditing({
                    ...editing,
                    failures: [...editing.failures, failureDate],
                  });
              }}
            >
              Log failure
            </Button>
          </div>
          <div className="modal-actions">
            <Button
              onClick={() => {
                change(
                  (s) => ({
                    ...s,
                    inventory: s.inventory.map((i) =>
                      i.id === editing.id ? editing : i,
                    ),
                  }),
                  "Inventory and risk updated",
                );
                setEditing(undefined);
              }}
            >
              Save changes
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

function Marketplace({
  state,
  change,
  go,
  onSearch,
}: {
  state: AppState;
  change: Change;
  go: Go;
  onSearch: (query?: string) => void;
}) {
  const [filter, setFilter] = useState("");
  const cart = state.cart
    .map((c) => ({
      ...c,
      item: state.inventory.find((i) => i.id === c.itemId)!,
    }))
    .filter((c) => c.item);
  const total = cart.reduce((n, c) => n + c.qty * c.item.unitCost, 0);
  function checkout() {
    if (!cart.length) return;
    change(
      (s) => ({
        ...s,
        inventory: s.inventory.map((i) => ({
          ...i,
          onHand: i.onHand + (s.cart.find((c) => c.itemId === i.id)?.qty ?? 0),
        })),
        cart: [],
        activity: [
          {
            id: id(),
            at: new Date().toISOString(),
            orgId: ROLE_ORG[s.role],
            text: "Demo replenishment order received into stock",
            tone: "success",
          },
          ...s.activity,
        ],
      }),
      "Demo order received into stock",
    );
  }
  return (
    <>
      <PageHeading
        title="Parts marketplace"
        subtitle="Compare local offers and replenish critical inventory."
      >
        <Button variant="secondary" onClick={() => go("inventory")}>
          <Package size={16} /> Inventory
        </Button>
      </PageHeading>
      <div className="market-layout">
        <div>
          <Panel className="market-catalog">
            <div className="panel-heading">
              <h2>Parts catalogue</h2>
              <div className="input-icon table-search">
                <Search size={16} />
                <input
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Search catalogue"
                />
              </div>
            </div>
            <div className="product-grid">
              {state.parts
                .filter((p) =>
                  `${p.id} ${p.name}`
                    .toLowerCase()
                    .includes(filter.toLowerCase()),
                )
                .map((p) => {
                  const offers = state.listings.filter(
                    (l) =>
                      l.partId === p.id &&
                      l.published &&
                      l.price !== null &&
                      freeStock(l) > 0,
                  );
                  const inv = state.inventory.find((i) => i.partId === p.id);
                  return (
                    <div className="product-card" key={p.id}>
                      <div className="product-art">
                        <PartArt part={p} large />
                      </div>
                      <span className="eyebrow text-muted-foreground">
                        {p.category}
                      </span>
                      <h3>{p.name}</h3>
                      <p>
                        {p.id} · {p.spec}
                      </p>
                      <strong>
                        {offers.length
                          ? `From ${money(Math.min(...offers.map((o) => o.price!)))}`
                          : "Request quote"}
                      </strong>
                      <small>
                        {offers.length} local offers · sample prices
                      </small>
                      <div className="flex gap-2 flex-wrap">
                        <Button
                          variant="secondary"
                          onClick={() => onSearch(p.id)}
                        >
                          Compare
                          <ArrowRight size={14} />
                        </Button>
                        {inv && (
                          <Button
                            onClick={() =>
                              change(
                                (s) => ({
                                  ...s,
                                  cart: s.cart.some((c) => c.itemId === inv.id)
                                    ? s.cart.map((c) =>
                                        c.itemId === inv.id
                                          ? { ...c, qty: c.qty + 1 }
                                          : c,
                                      )
                                    : [
                                        ...s.cart,
                                        {
                                          itemId: inv.id,
                                          qty: 1,
                                          suggested: prediction(inv).suggested,
                                        },
                                      ],
                                }),
                                "Added one unit to cart",
                              )
                            }
                          >
                            <Plus size={14} /> Add
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </Panel>
        </div>
        <Panel className="cart">
          <div className="panel-heading">
            <div>
              <h2>Replenishment cart</h2>
              <p>{cart.length} line items</p>
            </div>
            <ShoppingCart size={21} />
          </div>
          {cart.length === 0 && (
            <Empty message="Add a part or an inventory recommendation." />
          )}
          {cart.map((c) => (
            <div key={c.itemId} className="cart-row">
              <strong>{c.item.partId}</strong>
              <p>{money(c.item.unitCost)} per unit</p>
              <div className="cart-quantity">
                <button
                  aria-label="Decrease quantity"
                  onClick={() =>
                    change((s) => ({
                      ...s,
                      cart: s.cart.map((l) =>
                        l.itemId === c.itemId
                          ? { ...l, qty: Math.max(1, l.qty - 1) }
                          : l,
                      ),
                    }))
                  }
                >
                  −
                </button>
                <strong>{c.qty}</strong>
                <button
                  aria-label="Increase quantity"
                  onClick={() =>
                    change((s) => ({
                      ...s,
                      cart: s.cart.map((l) =>
                        l.itemId === c.itemId ? { ...l, qty: l.qty + 1 } : l,
                      ),
                    }))
                  }
                >
                  +
                </button>
                <button
                  className="text-link"
                  onClick={() =>
                    change((s) => ({
                      ...s,
                      cart: s.cart.filter((l) => l.itemId !== c.itemId),
                    }))
                  }
                >
                  Remove
                </button>
              </div>
              {prediction(c.item).suggested > c.qty && (
                <div className="cart-suggestion">
                  <TrendingUp size={15} />
                  <span>
                    Add {prediction(c.item).suggested - c.qty} to cover
                    estimated shortage.
                  </span>
                  <button
                    onClick={() =>
                      change((s) => ({
                        ...s,
                        cart: s.cart.map((l) =>
                          l.itemId === c.itemId
                            ? { ...l, qty: prediction(c.item).suggested }
                            : l,
                        ),
                      }))
                    }
                  >
                    Add
                  </button>
                </div>
              )}
            </div>
          ))}
          <div className="summary-line">
            <span>Sample total</span>
            <strong>{money(total)}</strong>
          </div>
          <Button disabled={!cart.length} className="w-full" onClick={checkout}>
            Confirm demo replenishment
            <Check size={16} />
          </Button>
          <small className="muted-text">
            Simulates a completed replenishment and updates on-hand stock. No
            payment or supplier order is sent.
          </small>
        </Panel>
      </div>
    </>
  );
}

function Network({
  state,
  change,
  shelfCode,
  setShelfCode,
}: {
  state: AppState;
  change: Change;
  shelfCode?: string;
  setShelfCode: (value?: string) => void;
}) {
  const me = ROLE_ORG[state.role];
  const [chosenOrg, setChosenOrg] = useState<string>();
  const [kind, setKind] = useState("all");
  const [editing, setEditing] = useState<Listing>();
  const [afterHours, setAfterHours] = useState(
    state.orgs.find((o) => o.id === me)?.afterHours ?? false,
  );
  const photoRef = useRef<HTMLInputElement>(null);
  const current = state.orgs.find((o) => o.id === me)!;
  const owned = state.listings.filter((l) => l.orgId === me);
  const shelf = shelfCode ?? owned[0]?.shelfCode ?? `${current.short}-A01`;
  const shelfOwner =
    state.listings.find((l) => l.shelfCode === shelf)?.orgId ?? me;
  const shelfListings = state.listings.filter((l) => l.shelfCode === shelf);
  const [origin, setOrigin] = useState("");
  useEffect(() => {
    setOrigin(
      `${window.location.origin}${window.location.pathname.replace(/\/$/, "")}`,
    );
  }, []);
  useEffect(() => {
    setAfterHours(current.afterHours);
  }, [current.afterHours]);
  function addListing() {
    setEditing({
      id: id(),
      orgId: me,
      partId: state.parts[0].id,
      qty: 1,
      reserved: 0,
      safetyStock: 0,
      condition: "new",
      price:
        state.role === "lender" ? null : state.parts[0].benchmark.dealerAvg,
      compatibility: "exact",
      compatNote: "Owner-listed model",
      lastVerifiedAt: new Date().toISOString(),
      shelfCode: shelfOwner === me ? shelf : `${current.short}-A01`,
      bin: "A-01",
      published: true,
    });
  }
  function save() {
    if (!editing) return;
    const listing = {
      ...editing,
      lastVerifiedAt: new Date().toISOString(),
      compatibility: (editing.condition === "new"
        ? "exact"
        : "review") as Listing["compatibility"],
    };
    if (listing.qty < listing.reserved + listing.safetyStock) return;
    change(
      (s) => ({
        ...s,
        listings: [...s.listings.filter((l) => l.id !== listing.id), listing],
        activity: [
          {
            id: id(),
            orgId: me,
            at: new Date().toISOString(),
            text: `${current.name} confirmed ${listing.qty} × ${listing.partId} on shelf`,
            tone: "success",
          },
          ...s.activity,
        ],
      }),
      "Shelf listing saved and searchable",
    );
    setEditing(undefined);
  }
  return (
    <>
      <PageHeading
        title="Local fulfillment network"
        subtitle="Discover nearby partners and keep physical shelf stock visible."
      >
        <Button
          onClick={() => {
            setShelfCode(shelf);
            addListing();
          }}
        >
          <Plus size={16} /> Add shelf listing
        </Button>
      </PageHeading>
      <div className="network-layout">
        <Panel>
          <div className="panel-heading">
            <div>
              <h2>Hingna industrial cluster</h2>
              <p>
                {state.orgs.length} demo organizations · estimated coordinates
              </p>
            </div>
            <Pill tone="green">Network active</Pill>
          </div>
          <NetworkMap
            orgs={state.orgs}
            highlighted={chosenOrg ?? "f-kaveri"}
            onSelect={(o) => setChosenOrg(o.id)}
          />
          <div className="tabs network-tabs">
            {["all", "factory", "dealer", "repair"].map((k) => (
              <button
                className={kind === k ? "active" : ""}
                key={k}
                onClick={() => setKind(k)}
              >
                {k === "all"
                  ? "All partners"
                  : k === "repair"
                    ? "Repair shops"
                    : `${k[0].toUpperCase()}${k.slice(1)}s`}
              </button>
            ))}
          </div>
          <div className="network-list">
            {state.orgs
              .filter((o) => kind === "all" || o.kind === kind)
              .map((o) => (
                <button
                  className={chosenOrg === o.id ? "selected" : ""}
                  key={o.id}
                  onClick={() => setChosenOrg(o.id)}
                >
                  <OrgIcon organization={o} />
                  <div>
                    <strong>{o.name}</strong>
                    <p>
                      {o.area} · {o.distanceKm} km
                    </p>
                  </div>
                  <Pill tone={o.afterHours ? "green" : "neutral"}>
                    {o.afterHours ? "On-call" : "Day shift"}
                  </Pill>
                  <strong>{sellerScore(o) ?? "New"}</strong>
                </button>
              ))}
          </div>
        </Panel>
        <div className="network-side">
          <Panel>
            <div className="panel-heading">
              <div>
                <h2>QR shelf kit</h2>
                <p>Scan a label to update stock from the shop floor.</p>
              </div>
              <QrCode size={24} />
            </div>
            <label className="field-label">Choose shelf</label>
            <select
              value={shelf}
              onChange={(e) => setShelfCode(e.target.value)}
            >
              {[
                ...new Set([
                  ...owned.map((l) => l.shelfCode),
                  "SAI-A03",
                  shelf,
                ]),
              ].map((code) => (
                <option key={code}>{code}</option>
              ))}
            </select>
            <div className="qr-card print-area">
              <QRCodeSVG
                value={`${origin || "https://sparesort.example"}/?shelf=${encodeURIComponent(shelf)}`}
                size={158}
                fgColor="#102d2a"
                bgColor="#ffffff"
                level="M"
                marginSize={3}
              />
              <strong>{shelf}</strong>
              <small>SpareSort shelf record</small>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button variant="secondary" onClick={() => window.print()}>
                <Download size={16} /> Print label
              </Button>
              <Button
                variant="secondary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      `${origin}/?shelf=${encodeURIComponent(shelf)}`,
                    );
                  } catch {
                    window.prompt(
                      "Copy shelf link",
                      `${origin}/?shelf=${encodeURIComponent(shelf)}`,
                    );
                  }
                }}
              >
                Copy link
              </Button>
            </div>
            <div className="summary-line">
              <span>Shelf owner</span>
              <strong>
                {state.orgs.find((o) => o.id === shelfOwner)?.name}
              </strong>
            </div>
            {shelfOwner !== me && (
              <p className="muted-text">
                Switch to the repair shop or owning demo role to edit this
                shelf.
              </p>
            )}
            {shelfOwner === me && (
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={afterHours}
                  onChange={(e) => {
                    setAfterHours(e.target.checked);
                    change(
                      (s) => ({
                        ...s,
                        orgs: s.orgs.map((o) =>
                          o.id === me
                            ? {
                                ...o,
                                afterHours: e.target.checked,
                                hours: e.target.checked
                                  ? "24-hour on-call"
                                  : "09:00–18:00",
                              }
                            : o,
                        ),
                      }),
                      "Operating hours updated",
                    );
                  }}
                />{" "}
                Available outside normal working hours
              </label>
            )}
          </Panel>
          {chosenOrg && (
            <Panel>
              <div className="panel-heading">
                <h2>Partner profile</h2>
              </div>
              {(() => {
                const o = state.orgs.find((o) => o.id === chosenOrg)!;
                return (
                  <>
                    <div className="flex gap-3 items-center">
                      <OrgIcon organization={o} />
                      <strong>{o.name}</strong>
                    </div>
                    <div className="summary-line">
                      <span>Company score</span>
                      <strong>{companyScore(o) ?? "New"}</strong>
                    </div>
                    <div className="summary-line">
                      <span>Seller score</span>
                      <strong>{sellerScore(o) ?? "New"}</strong>
                    </div>
                    <div className="summary-line">
                      <span>Hours</span>
                      <strong>{o.hours}</strong>
                    </div>
                  </>
                );
              })()}
            </Panel>
          )}
        </div>
      </div>
      <Panel className="shelf-list">
        <div className="panel-heading">
          <div>
            <h2>Stock on shelf {shelf}</h2>
            <p>
              Last confirmation, condition and lendable stock are visible to
              buyers.
            </p>
          </div>
          {shelfOwner === me && (
            <Button onClick={addListing}>
              <Plus size={16} /> Add stock
            </Button>
          )}
        </div>
        {!shelfListings.length && (
          <Empty message="No listings on this shelf yet." />
        )}
        {shelfListings.map((l) => (
          <div className="shelf-row" key={l.id}>
            <PartArt
              part={state.parts.find((p) => p.id === l.partId)}
              photo={l.photo}
            />
            <div>
              <strong>{l.partId}</strong>
              <p>
                {l.condition} · bin {l.bin} · checked{" "}
                {duration(l.lastVerifiedAt)}
              </p>
            </div>
            <Pill tone={fresh(l) ? "green" : "amber"}>
              {fresh(l) ? "Verified" : "Needs refresh"}
            </Pill>
            <strong>{freeStock(l)} available</strong>
            {l.orgId === me && (
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setEditing({ ...l });
                  }}
                >
                  Edit
                </Button>
                <Button
                  onClick={() =>
                    change(
                      (s) => ({
                        ...s,
                        listings: s.listings.map((x) =>
                          x.id === l.id
                            ? { ...x, lastVerifiedAt: new Date().toISOString() }
                            : x,
                        ),
                      }),
                      "Stock verified",
                    )
                  }
                >
                  Confirm stock
                </Button>
              </div>
            )}
          </div>
        ))}
      </Panel>
      {editing && (
        <Modal title="Update shelf stock" onClose={() => setEditing(undefined)}>
          <label className="field-label">Part number</label>
          <select
            value={editing.partId}
            onChange={(e) => setEditing({ ...editing, partId: e.target.value })}
          >
            {state.parts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} · {p.name}
              </option>
            ))}
          </select>
          <p className="muted-text">
            Select a known model from the pilot catalogue.
          </p>
          <div className="form-grid">
            <label>
              On hand
              <input
                type="number"
                min="0"
                value={editing.qty}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    qty: Math.max(0, Math.floor(Number(e.target.value))),
                  })
                }
              />
            </label>
            <label>
              Safety stock
              <input
                type="number"
                min="0"
                value={editing.safetyStock}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    safetyStock: Math.max(
                      0,
                      Math.floor(Number(e.target.value)),
                    ),
                  })
                }
              />
            </label>
            <label>
              Condition
              <select
                value={editing.condition}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    condition: e.target.value as Listing["condition"],
                  })
                }
              >
                <option>new</option>
                <option>used</option>
                <option>refurbished</option>
              </select>
            </label>
            <label>
              Price (₹, blank = mutual aid)
              <input
                type="number"
                min="0"
                value={editing.price ?? ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    price:
                      e.target.value === ""
                        ? null
                        : Math.max(0, Number(e.target.value)),
                  })
                }
              />
            </label>
            <label>
              Bin / shelf
              <input
                value={editing.bin}
                onChange={(e) =>
                  setEditing({ ...editing, bin: e.target.value })
                }
              />
            </label>
            <label>
              Photo
              <input
                ref={photoRef}
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  if (e.target.files?.[0])
                    setEditing({
                      ...editing,
                      photo: await readPhoto(e.target.files[0]),
                    });
                }}
              />
            </label>
          </div>
          {editing.photo && (
            <PartArt
              part={state.parts.find((p) => p.id === editing.partId)}
              photo={editing.photo}
              large
            />
          )}
          <label className="check-label">
            <input
              type="checkbox"
              checked={editing.published}
              onChange={(e) =>
                setEditing({ ...editing, published: e.target.checked })
              }
            />{" "}
            Publish for network search
          </label>
          {editing.qty < editing.reserved + editing.safetyStock && (
            <p className="warning-copy">
              On-hand stock must cover existing reservations and safety stock.
            </p>
          )}
          <div className="modal-actions">
            <Button
              disabled={editing.qty < editing.reserved + editing.safetyStock}
              onClick={save}
            >
              Save & verify listing
              <Check size={16} />
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

function Inbox({
  state,
  change,
  selected,
  onSelect,
}: {
  state: AppState;
  change: Change;
  selected?: string;
  onSelect: (id: string) => void;
}) {
  const me = ROLE_ORG[state.role];
  const threads = state.threads.filter((t) => t.orgIds.includes(me));
  const thread = threads.find((t) => t.id === selected) ?? threads[0];
  const messages = state.messages.filter((m) => m.threadId === thread?.id);
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<string>();
  const [audio, setAudio] = useState<string>();
  const [transcript, setTranscript] = useState<Transcript>();
  useEffect(() => {
    setText("");
    setPhoto(undefined);
    setAudio(undefined);
    setTranscript(undefined);
  }, [thread?.id]);
  function sendMessage() {
    if (!thread || (!text.trim() && !photo && !audio && !transcript?.text))
      return;
    const msg = {
      id: id(),
      fromOrgId: me,
      threadId: thread.id,
      text: text.trim() || "Attachment",
      createdAt: new Date().toISOString(),
      transcript,
      ...(photo
        ? {
            attachment: {
              kind: "image" as const,
              dataUrl: photo,
              name: "Part photo",
            },
          }
        : audio
          ? {
              attachment: {
                kind: "audio" as const,
                dataUrl: audio,
                name: "Voice note",
              },
            }
          : {}),
    };
    change((s) => {
      const messages = [...s.messages, msg];
      if (photo && audio)
        messages.push({
          ...msg,
          id: id(),
          text: "Voice note",
          attachment: { kind: "audio", dataUrl: audio, name: "Voice note" },
        });
      return thread.orgIds
        .filter((o) => o !== me)
        .reduce(
          (next, orgId) =>
            notify(
              next,
              orgId,
              `New message: ${thread.title}`,
              thread.requestId,
            ),
          { ...s, messages },
        );
    }, "Message sent");
    setText("");
    setPhoto(undefined);
    setAudio(undefined);
    setTranscript(undefined);
  }
  return (
    <>
      <PageHeading
        title="Messages"
        subtitle="Coordinate directly with factory teams, dealers and repair shops."
      />
      <div className="chat-layout">
        <Panel>
          <div className="panel-heading">
            <h2>Conversations</h2>
          </div>
          {threads.map((t) => (
            <button
              key={t.id}
              className={`thread-row ${t.id === thread?.id ? "selected" : ""}`}
              onClick={() => onSelect(t.id)}
            >
              <MessageCircle size={18} />
              <div>
                <strong>{t.title}</strong>
                <small>
                  {state.messages.filter((m) => m.threadId === t.id).length}{" "}
                  messages
                </small>
              </div>
              <ChevronRight size={15} />
            </button>
          ))}
          {!threads.length && (
            <Empty message="New request conversations will appear here." />
          )}
        </Panel>
        <Panel className="chat-panel">
          {thread ? (
            <>
              <div className="panel-heading">
                <div>
                  <h2>{thread.title}</h2>
                  <p>
                    {thread.orgIds
                      .map(
                        (orgId) => state.orgs.find((o) => o.id === orgId)?.name,
                      )
                      .join(" · ")}
                  </p>
                </div>
                <Pill tone="green">Demo conversation</Pill>
              </div>
              <div className="chat-messages">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`chat-message ${m.fromOrgId === me ? "own" : ""}`}
                  >
                    <small>
                      {state.orgs.find((o) => o.id === m.fromOrgId)?.name} ·{" "}
                      {duration(m.createdAt)}
                    </small>
                    <div>
                      {m.text}
                      {m.attachment?.kind === "image" && (
                        <img
                          src={m.attachment.dataUrl}
                          alt={m.attachment.name}
                        />
                      )}
                      {m.attachment?.kind === "audio" && (
                        <audio controls src={m.attachment.dataUrl} />
                      )}
                      {m.transcript && (
                        <p className="message-transcript">
                          {m.transcript.text}
                          <br />
                          <small>
                            {m.transcript.translation?.text} ·{" "}
                            {m.transcript.source}
                          </small>
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="compose">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write a message…"
                  rows={2}
                />
                <Attachments
                  key={thread.id}
                  photo={photo}
                  onPhoto={setPhoto}
                  audio={audio}
                  onAudio={setAudio}
                  transcript={transcript}
                  onTranscript={setTranscript}
                />
                <div className="flex justify-end">
                  <Button
                    disabled={
                      !text.trim() && !photo && !audio && !transcript?.text
                    }
                    onClick={sendMessage}
                  >
                    Send message
                    <Send size={16} />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <Empty message="Choose a conversation." />
          )}
        </Panel>
      </div>
    </>
  );
}

function Trust({ state }: { state: AppState }) {
  const me = ROLE_ORG[state.role];
  const org = state.orgs.find((o) => o.id === me)!;
  const terms = borrowingTerms(state, me);
  const company = companyScore(org);
  const seller = sellerScore(org);
  const credits = state.credits.filter((c) => c.orgId === me);
  const total = credits.reduce((n, c) => n + c.amount, 0);
  return (
    <>
      <PageHeading
        title="Trust & urgency credits"
        subtitle="Reward verified cooperation and make supplier comparisons transparent."
      />
      <div className="trust-grid">
        <Panel className="score-card">
          <div className="panel-heading">
            <div>
              <Pill tone="green">
                <ShieldCheck size={15} /> Company score
              </Pill>
              <h2>{org.name}</h2>
            </div>
            <div className="score-circle">
              <strong>{company ?? "New"}</strong>
              <small>/ 100</small>
            </div>
          </div>
          <p>
            Company reliability reflects return timeliness, replacement
            commitments, stock accuracy and dispute history.
          </p>
          <div className="summary-line">
            <span>On-time loans</span>
            <strong>
              {org.metrics.loansReturnedOnTime}/{org.metrics.loansTotal}
            </strong>
          </div>
          <div className="summary-line">
            <span>Replacement commitments kept</span>
            <strong>
              {org.metrics.replacementsKept}/{org.metrics.replacementsTotal}
            </strong>
          </div>
          <div className="summary-line">
            <span>Stock accuracy</span>
            <strong>{org.metrics.stockAccuracyPct}%</strong>
          </div>
          <div className="summary-line">
            <span>Concurrent aid requests</span>
            <strong>
              {terms.active} / {terms.limit}
            </strong>
          </div>
          <div className="summary-line">
            <span>Estimated facilitation fee</span>
            <strong>{money(terms.fee)}</strong>
          </div>
          <Pill>Verified starter access supported</Pill>
        </Panel>
        <Panel className="score-card">
          <div className="panel-heading">
            <div>
              <Pill tone="green">
                <TrendingUp size={15} /> Seller score
              </Pill>
              <h2>Fulfillment reliability</h2>
            </div>
            <div className="score-circle">
              <strong>{seller ?? "New"}</strong>
              <small>/ 100</small>
            </div>
          </div>
          <p>
            Seller reliability is calculated from inventory accuracy, response
            times and fulfilled order history.
          </p>
          <div className="summary-line">
            <span>Completed orders</span>
            <strong>{org.metrics.fulfilledOrders}</strong>
          </div>
          <div className="summary-line">
            <span>Average response</span>
            <strong>{org.metrics.avgResponseMin} min</strong>
          </div>
          <div className="summary-line">
            <span>Disputes</span>
            <strong>{org.metrics.disputes}</strong>
          </div>
        </Panel>
        <Panel className="credit-card">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">URGENT MUTUAL AID</span>
              <h2>Urgency credits</h2>
            </div>
            <Wallet size={25} />
          </div>
          <strong className="credit-total">{total}</strong>
          <p>
            Participation points earned for successful exchanges. New verified
            members receive starter request access.
          </p>
          <div className="credit-history">
            {credits.map((c) => (
              <div key={c.id}>
                <span>
                  {c.reason}
                  <small>{new Date(c.at).toLocaleDateString("en-IN")}</small>
                </span>
                <strong>+{c.amount}</strong>
              </div>
            ))}
            {credits.length === 0 && (
              <p>
                No rewards yet. Close a mutual-aid exchange to earn +10 credits.
              </p>
            )}
          </div>
        </Panel>
      </div>
      <Panel className="trust-table">
        <div className="panel-heading">
          <div>
            <h2>Network reliability</h2>
            <p>
              Sample transaction evidence and transparent ranking for comparable
              offers.
            </p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Participant</th>
                <th>Company score</th>
                <th>Seller score</th>
                <th>Verified stock</th>
                <th>Orders</th>
              </tr>
            </thead>
            <tbody>
              {[...state.orgs]
                .sort((a, b) => (sellerScore(b) ?? 0) - (sellerScore(a) ?? 0))
                .map((o) => (
                  <tr key={o.id}>
                    <td>
                      <div className="table-part">
                        <OrgIcon organization={o} />
                        <div>
                          <strong>{o.name}</strong>
                          <small>
                            {o.kind} · {o.distanceKm} km
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>{companyScore(o) ?? "Starter"}</td>
                    <td>
                      <Pill tone="green">{sellerScore(o) ?? "New"}</Pill>
                    </td>
                    <td>{o.metrics.stockAccuracyPct}%</td>
                    <td>{o.metrics.fulfilledOrders}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel>
        <div className="panel-heading">
          <div>
            <h2>Price transparency</h2>
            <p>
              Illustrative model-specific benchmarks for equivalent comparison.
            </p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Part</th>
                <th>OEM list</th>
                <th>Dealer average</th>
                <th>Used average</th>
                <th>Local quotes</th>
              </tr>
            </thead>
            <tbody>
              {state.parts.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{money(p.benchmark.oemList)}</td>
                  <td>{money(p.benchmark.dealerAvg)}</td>
                  <td>{money(p.benchmark.usedAvg)}</td>
                  <td>
                    {state.listings
                      .filter(
                        (l) =>
                          l.partId === p.id && l.published && l.price !== null,
                      )
                      .map((l) => money(l.price!))
                      .join(" · ") || "None"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
