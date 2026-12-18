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

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult:
    | ((event: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void)
    | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
};

type BrowserLanguageTools = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
  Translator?: {
    create(options: {
      sourceLanguage: string;
      targetLanguage: string;
    }): Promise<{ translate(text: string): Promise<string>; destroy(): void }>;
  };
};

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
  const recorder = useRef<MediaRecorder | null>(null);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState("");
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [language, setLanguage] = useState("Marathi");
  const recognition = useRef<Recognition | null>(null);
  const [transcribing, setTranscribing] = useState(false);
  const [translationBusy, setTranslationBusy] = useState(false);
  function transcribe() {
    if (transcribing) {
      recognition.current?.stop();
      return;
    }
    const browser = window as BrowserLanguageTools;
    const Speech = browser.SpeechRecognition || browser.webkitSpeechRecognition;
    if (!Speech) {
      setError(
        "Live transcription is unavailable in this browser. Record audio and enter or use the sample transcript.",
      );
      return;
    }
    try {
      const instance = new Speech();
      recognition.current = instance;
      instance.lang =
        language === "Marathi"
          ? "mr-IN"
          : language === "Hindi"
            ? "hi-IN"
            : "en-IN";
      instance.continuous = false;
      instance.interimResults = false;
      instance.onresult = (event) => {
        const result = Array.from(event.results)
          .map((r) => r[0]?.transcript ?? "")
          .join(" ");
        onTranscript({ text: result, source: "browser" });
      };
      instance.onerror = () => {
        setError(
          "Live transcription could not start. Please enter the transcript manually.",
        );
        setTranscribing(false);
      };
      instance.onend = () => setTranscribing(false);
      setError("");
      instance.start();
      setTranscribing(true);
    } catch {
      setError(
        "Live transcription is unavailable. Manual entry remains available.",
      );
    }
  }
  async function translate() {
    if (!transcript?.text) return;
    if (language === "English") {
      onTranscript({
        ...transcript,
        translation: { text: transcript.text, source: "manual" },
      });
      return;
    }
    const browser = window as BrowserLanguageTools;
    if (!browser.Translator) {
      setError(
        "This browser does not provide translation for this language. Enter the English translation or load the labeled sample.",
      );
      return;
    }
    setError("");
    setTranslationBusy(true);
    try {
      const translator = await browser.Translator.create({
        sourceLanguage: language === "Marathi" ? "mr" : "hi",
        targetLanguage: "en",
      });
      try {
        onTranscript({
          ...transcript,
          translation: {
            text: await translator.translate(transcript.text),
            source: "browser",
          },
        });
      } finally {
        translator.destroy();
      }
    } catch {
      setError(
        "Translation is unavailable for this language. Please enter it manually.",
      );
    } finally {
      setTranslationBusy(false);
    }
  }
  async function record() {
    if (recording) {
      recorder.current?.stop();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const media = new MediaRecorder(stream);
      recorder.current = media;
      const chunks: Blob[] = [];
      media.ondataavailable = (event) => chunks.push(event.data);
      media.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        const reader = new FileReader();
        reader.onload = () => {
          if (String(reader.result).length < 300000)
            onAudio?.(String(reader.result));
          else setError("Record a shorter voice note (under 20 seconds).");
        };
        reader.readAsDataURL(new Blob(chunks, { type: media.mimeType }));
      };
      media.start();
      setRecording(true);
      setTimeout(() => {
        if (media.state === "recording") media.stop();
      }, 16000);
    } catch {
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
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option>Marathi</option>
              <option>Hindi</option>
              <option>English</option>
            </select>
            <Button variant="secondary" onClick={record}>
              {recording ? <Square size={14} /> : <Mic size={14} />}
              {recording ? "Stop" : "Record voice"}
            </Button>
            <Button variant="secondary" onClick={transcribe}>
              {transcribing ? "Stop listening" : "Transcribe live"}
            </Button>
            <Button
              variant="ghost"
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
          {audio && <audio controls src={audio} />}
          <label className="field-label">Editable transcript</label>
          <textarea
            placeholder="Enter the spoken message"
            value={transcript?.text ?? ""}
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
              disabled={!transcript?.text || translationBusy}
              onClick={translate}
            >
              {translationBusy ? "Translating…" : "Translate"}
            </Button>
          </div>
          <textarea
            placeholder="Enter translation"
            value={transcript?.translation?.text ?? ""}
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
