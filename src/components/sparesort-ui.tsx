"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  AudioLines,
  Check,
  ChevronRight,
  CircleDot,
  Clock3,
  Cog,
  Factory,
  ImagePlus,
  MapPin,
  Mic,
  Package,
  Square,
  Store,
  Wrench,
  X,
} from "lucide-react";
import type { AppState, Org, Part, Transcript } from "@/lib/sparesort/types";
import { duration, freeStock, money, prediction } from "@/lib/sparesort/demo";
import {
  MAX_AUDIO_DATA_URL,
  processVoiceNote,
  type VoiceLanguage,
} from "@/lib/voice";

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={`panel ${className}`}>{children}</section>;
}

export function Pill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "green" | "amber" | "red" | "neutral";
}) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

export function Button({
  children,
  onClick,
  variant = "primary",
  disabled = false,
  type = "button",
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
}) {
  return (
    <button
      type={type}
      className={`btn ${variant} ${className}`}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function PartArt({
  part,
  photo,
  large = false,
}: {
  part?: Part;
  photo?: string;
  large?: boolean;
}) {
  const Icon =
    part?.image === "sensor"
      ? CircleDot
      : part?.image === "valve"
        ? Cog
        : part?.image === "belt"
          ? CircleDot
          : part?.image === "contactor"
            ? Package
            : Cog;
  return (
    <div
      className={`part-art ${large ? "large" : ""} ${part?.image === "bearing" ? "bearing" : ""}`}
    >
      {photo ? (
        <img src={photo} alt={part?.name || "Uploaded part"} />
      ) : part?.image === "bearing" ? (
        <div className="bearing-model">
          <i />
          <b />
          <span />
        </div>
      ) : (
        <Icon size={large ? 46 : 24} strokeWidth={1.2} />
      )}
    </div>
  );
}

export function OrgIcon({ organization }: { organization: Org }) {
  const Icon =
    organization.kind === "factory"
      ? Factory
      : organization.kind === "dealer"
        ? Store
        : Wrench;
  return (
    <span className={`org-icon ${organization.kind}`}>
      <Icon size={16} strokeWidth={1.8} />
    </span>
  );
}

export function NetworkMap({
  orgs,
  compact = false,
  highlighted,
  onSelect,
}: {
  orgs: Org[];
  compact?: boolean;
  highlighted?: string;
  onSelect?: (organization: Org) => void;
}) {
  const maxRing = 13;
  return (
    <div className={`network-map ${compact ? "compact" : ""}`}>
      <div className="map-grid" />
      <div className="map-rings">
        <i />
        <i />
        <i />
        <i />
      </div>
      <span className="map-north">N ↑</span>
      <span className="map-scale">Approx. distances</span>
      <div className="map-origin">
        <span />
        <small>You</small>
      </div>
      {orgs
        .filter((o) => o.distanceKm > 0)
        .map((o) => {
          const radius = Math.max(10, (o.distanceKm / maxRing) * 43);
          const angle = (o.bearingDeg * Math.PI) / 180;
          return (
            <button
              key={o.id}
              type="button"
              title={`${o.name}: ${o.distanceKm} km`}
              className={`map-point ${o.kind} ${o.id === highlighted ? "highlighted" : ""}`}
              style={{
                left: `${50 + Math.sin(angle) * radius}%`,
                top: `${50 - Math.cos(angle) * radius}%`,
              }}
              onClick={() => onSelect?.(o)}
              aria-label={`${o.name}, ${o.distanceKm} kilometres`}
            >
              <span />
              {o.id === highlighted && <strong>{o.distanceKm} km</strong>}
            </button>
          );
        })}
      <div className="map-legend">
        <span>
          <i className="factory" />
          Factory
        </span>
        <span>
          <i className="dealer" />
          Dealer
        </span>
        <span>
          <i className="repair" />
          Repair shop
        </span>
      </div>
    </div>
  );
}

export function Downtime({ state }: { state: AppState }) {
  const [tick, setTick] = useState(Date.now());
  useEffect(() => {
    const interval = window.setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);
  const info = state.incidents[0];
  const secs = Math.max(
    0,
    Math.floor(
      ((info.restoredAt ? Date.parse(info.restoredAt) : tick) -
        Date.parse(info.stoppedAt)) /
        1000,
    ),
  );
  const display = [
    Math.floor(secs / 3600),
    Math.floor(secs / 60) % 60,
    secs % 60,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  return (
    <>
      <div className="timer">{display}</div>
      <span className="timer-caption">
        {money((secs / 3600) * info.lossPerHour)} estimated downtime cost
      </span>
    </>
  );
}

export function RiskPreview({
  state,
  onOpen,
}: {
  state: AppState;
  onOpen: () => void;
}) {
  const list = state.inventory
    .map((item) => ({ item, risk: prediction(item) }))
    .sort((a, b) => b.risk.suggested - a.risk.suggested)
    .slice(0, 3);
  return (
    <Panel>
      <div className="panel-heading">
        <div>
          <span className="eyebrow text-muted-foreground">
            Predictive inventory
          </span>
          <h2>Parts to act on</h2>
        </div>
        <button className="text-link" onClick={onOpen}>
          View inventory <ChevronRight size={15} />
        </button>
      </div>
      <div className="risk-list">
        {list.map(({ item, risk }) => (
          <div className="risk-item" key={item.id}>
            <PartArt part={state.parts.find((p) => p.id === item.partId)} />
            <div>
              <strong>{item.partId}</strong>
              <p>{state.parts.find((p) => p.id === item.partId)?.name}</p>
            </div>
            <div className="risk-right">
              <Pill
                tone={
                  risk.risk === "Critical"
                    ? "red"
                    : risk.risk === "At risk"
                      ? "amber"
                      : "green"
                }
              >
                {risk.risk}
              </Pill>
              <small>
                {item.onHand}/{item.safetyTarget} in stock
              </small>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function Activity({ state }: { state: AppState }) {
  return (
    <Panel>
      <div className="panel-heading">
        <div>
          <span className="eyebrow text-muted-foreground">
            Network activity
          </span>
          <h2>Recent updates</h2>
        </div>
        <span className="live-label">
          <i /> Live demo
        </span>
      </div>
      <div className="activity-list">
        {state.activity.slice(0, 5).map((a) => (
          <div key={a.id}>
            <span className={`activity-dot ${a.tone}`}>
              <span />
            </span>
            <div>
              <strong>{a.text}</strong>
              <p>
                {state.orgs.find((o) => o.id === a.orgId)?.name} ·{" "}
                {duration(a.at)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function NearbyPreview({
  state,
  onOpen,
}: {
  state: AppState;
  onOpen: () => void;
}) {
  return (
    <Panel>
      <div className="panel-heading">
        <div>
          <span className="eyebrow text-muted-foreground">Nearby stock</span>
          <h2>Local network</h2>
        </div>
        <button className="text-link" onClick={onOpen}>
          Explore <ArrowUpRight size={15} />
        </button>
      </div>
      <div className="nearby-list">
        {state.listings
          .filter((l) => l.partId === "6205-2RS" && l.published)
          .map((l) => {
            const owner = state.orgs.find((o) => o.id === l.orgId)!;
            return (
              <div key={l.id}>
                <OrgIcon organization={owner} />
                <div>
                  <strong>{owner.name}</strong>
                  <p>
                    <MapPin size={12} /> {owner.distanceKm} km · {owner.kind}
                  </p>
                </div>
                <span className="quantity">
                  {freeStock(l)} <small>available</small>
                </span>
              </div>
            );
          })}
      </div>
    </Panel>
  );
}

export async function readPhoto(file: File): Promise<string> {
  const source = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = source;
  });
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 640 / Math.max(img.width, img.height));
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.7);
}

export function Attachments({
  photo,
  onPhoto,
  transcript,
  onTranscript,
  audio,
  onAudio,
}: {
  photo?: string;
  onPhoto: (value?: string) => void;
  transcript?: Transcript;
  onTranscript: (value?: Transcript) => void;
  audio?: string;
  onAudio?: (value?: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const audioInput = useRef<HTMLInputElement>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const processing = useRef<AbortController | null>(null);
  const mounted = useRef(true);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState("");
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [language, setLanguage] = useState<VoiceLanguage>("Marathi");
  const [busy, setBusy] = useState<"transcribe" | "translate" | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      processing.current?.abort();
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);

  async function generate(
    input:
      | { action: "transcribe"; audio: string }
      | { action: "translate"; text: string },
  ) {
    if (processing.current) return;
    const controller = new AbortController();
    processing.current = controller;
    setError("");
    setBusy(input.action);
    try {
      const result = await processVoiceNote(
        { ...input, language },
        controller.signal,
      );
      if (mounted.current) {
        onTranscript({
          text: input.action === "transcribe" ? result.transcript : input.text,
          source:
            input.action === "transcribe"
              ? "gemini"
              : (transcript?.source ?? "manual"),
          translation: { text: result.translation, source: "gemini" },
        });
      }
    } catch (cause) {
      if (mounted.current && !controller.signal.aborted)
        setError(
          cause instanceof Error
            ? cause.message
            : "Voice processing failed. Manual entry remains available.",
        );
    } finally {
      processing.current = null;
      if (mounted.current) setBusy(null);
    }
  }

  function acceptAudio(blob: Blob) {
    if (blob.size === 0 || blob.size > 220_000) {
      setError(
        "Use a short voice note (up to 220 KB). The recorded audio stays attached if processing fails.",
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (!mounted.current) return;
      const data = String(reader.result);
      if (data.length > MAX_AUDIO_DATA_URL) {
        setError("Record a shorter voice note.");
        return;
      }
      onAudio?.(data);
      onTranscript(undefined);
      void generate({ action: "transcribe", audio: data });
    };
    reader.onerror = () => {
      if (mounted.current) setError("Unable to read this audio file.");
    };
    reader.readAsDataURL(blob);
  }

  async function record() {
    if (recording) {
      recorder.current?.stop();
      return;
    }
    let stream: MediaStream | undefined;
    try {
      setError("");
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const mimeType = [
        "audio/webm;codecs=opus",
        "audio/ogg;codecs=opus",
        "audio/mp4",
      ].find((type) => MediaRecorder.isTypeSupported(type));
      const media = new MediaRecorder(stream, {
        audioBitsPerSecond: 32_000,
        ...(mimeType ? { mimeType } : {}),
      });
      recorder.current = media;
      const chunks: Blob[] = [];
      media.ondataavailable = (event) => chunks.push(event.data);
      media.onstop = () => {
        stream?.getTracks().forEach((track) => track.stop());
        if (!mounted.current) return;
        setRecording(false);
        acceptAudio(new Blob(chunks, { type: media.mimeType }));
      };
      media.start();
      setRecording(true);
      setTimeout(() => {
        if (media.state === "recording") media.stop();
      }, 16000);
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      setError("Microphone unavailable. Enter or load a sample transcript.");
    }
  }
  const sample =
    language === "Marathi"
      ? "लाईन चार बंद आहे. 6205-2RS बेअरिंग तातडीने हवे आहे."
      : language === "Hindi"
        ? "लाइन चार बंद है। 6205-2RS बेयरिंग तुरंत चाहिए।"
        : "Line four is stopped. Need a 6205-2RS bearing urgently.";
  return (
    <div className="attachments">
      <div className="attachment-actions">
        <Button variant="secondary" onClick={() => input.current?.click()}>
          <ImagePlus size={16} /> {photo ? "Change photo" : "Attach photo"}
        </Button>
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file)
              try {
                onPhoto(await readPhoto(file));
              } catch {
                setError("Could not read this image.");
              }
          }}
        />
        <Button variant="secondary" onClick={() => setVoiceOpen(!voiceOpen)}>
          <AudioLines size={16} /> Voice / language
        </Button>
      </div>
      {photo && (
        <div className="attachment-preview">
          <img src={photo} alt="Part attachment" />
          <button aria-label="Remove photo" onClick={() => onPhoto(undefined)}>
            <X size={15} />
          </button>
        </div>
      )}
      {voiceOpen && (
        <div className="voice-box">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Speech language"
              value={language}
              disabled={!!busy || recording}
              onChange={(e) => setLanguage(e.target.value as VoiceLanguage)}
            >
              <option>Marathi</option>
              <option>Hindi</option>
              <option>English</option>
            </select>
            <Button variant="secondary" onClick={record} disabled={!!busy}>
              {recording ? <Square size={14} /> : <Mic size={14} />}
              {recording ? "Stop & transcribe" : "Record & transcribe"}
            </Button>
            <Button
              variant="secondary"
              disabled={!!busy || recording}
              onClick={() => audioInput.current?.click()}
            >
              Upload audio
            </Button>
            <input
              ref={audioInput}
              aria-label="Upload voice note"
              type="file"
              hidden
              accept="audio/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) acceptAudio(file);
                e.target.value = "";
              }}
            />
            {audio && (
              <Button
                variant="ghost"
                disabled={!!busy || recording}
                onClick={() => void generate({ action: "transcribe", audio })}
              >
                Transcribe again
              </Button>
            )}
            <Button
              variant="ghost"
              disabled={!!busy || recording}
              onClick={() =>
                onTranscript({
                  text: sample,
                  source: "sample",
                  translation: {
                    text: "Line four is stopped. Need a 6205-2RS bearing urgently.",
                    source: "sample",
                  },
                })
              }
            >
              Load sample
            </Button>
          </div>
          <small>
            Gemini processes short demo audio in the cloud and keeps the
            transcript editable. No local AI model download.
          </small>
          {busy && (
            <p role="status" className="muted-text">
              {busy === "transcribe"
                ? "Gemini is transcribing and translating your note…"
                : "Gemini is translating your note…"}
            </p>
          )}
          {audio && <audio controls src={audio} />}
          <label className="field-label">Editable transcript</label>
          <textarea
            placeholder="Enter the spoken message"
            value={transcript?.text ?? ""}
            disabled={!!busy}
            onChange={(e) =>
              onTranscript({
                text: e.target.value,
                source: "manual",
                translation: transcript?.translation,
              })
            }
          />
          <div className="flex items-center justify-between">
            <label className="field-label">English translation</label>
            <Button
              variant="ghost"
              disabled={!transcript?.text || !!busy}
              onClick={() =>
                transcript?.text &&
                void generate({ action: "translate", text: transcript.text })
              }
            >
              {busy === "translate" ? "Translating…" : "Translate with Gemini"}
            </Button>
          </div>
          <textarea
            placeholder="Enter translation"
            value={transcript?.translation?.text ?? ""}
            disabled={!!busy}
            onChange={(e) =>
              onTranscript({
                text: transcript?.text ?? "",
                source: transcript?.source ?? "manual",
                translation: { text: e.target.value, source: "manual" },
              })
            }
          />
          {transcript?.source === "sample" && (
            <small>Sample transcript and translation · illustrative</small>
          )}
          {transcript?.source === "browser" && (
            <small>Browser-generated transcript · verify before sending</small>
          )}
          {transcript?.source === "gemini" && (
            <small>
              Gemini-generated transcript · verify part numbers before sending
            </small>
          )}
        </div>
      )}
      {error && <p className="text-danger text-sm">{error}</p>}
    </div>
  );
}

export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-title">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Empty({ message }: { message: string }) {
  return (
    <div className="empty">
      <Package size={28} />
      <p>{message}</p>
    </div>
  );
}

export function Step({
  done,
  label,
  sub,
}: {
  done: boolean;
  label: string;
  sub?: string;
}) {
  return (
    <div className={`step ${done ? "done" : ""}`}>
      <div className="step-mark">
        {done ? <Check size={14} /> : <Clock3 size={14} />}
      </div>
      <div>
        <strong>{label}</strong>
        {sub && <p>{sub}</p>}
      </div>
    </div>
  );
}
