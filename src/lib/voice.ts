import { getDemoSessionToken } from "./demo-persistence";

export const MAX_AUDIO_DATA_URL = 300_000;
export type VoiceLanguage = "Marathi" | "Hindi" | "English";

export async function processVoiceNote(
  input: { language: VoiceLanguage } & (
    | { action: "transcribe"; audio: string }
    | { action: "translate"; text: string }
  ),
  signal?: AbortSignal,
): Promise<{ transcript: string; translation: string }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key)
    throw new Error("Cloud voice processing requires a synced demo workspace.");
  const timeout = AbortSignal.timeout(32_000);
  const response = await fetch(`${url}/functions/v1/sparesort-voice`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, token: getDemoSessionToken() }),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  }).catch((error) => {
    if (timeout.aborted) throw new Error("Gemini took too long to respond. Retry or use the editable transcript.");
    throw error;
  });
  const result = await response.json();
  if (!response.ok)
    throw new Error(
      typeof result.error === "string"
        ? result.error
        : "Voice processing is temporarily unavailable.",
    );
  if (
    typeof result.transcript !== "string" ||
    typeof result.translation !== "string"
  )
    throw new Error("Gemini returned an incomplete transcript.");
  return result;
}
