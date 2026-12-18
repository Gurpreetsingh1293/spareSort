import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const supabase =
  url && key
    ? createClient(url, key, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      })
    : null;

const tokenKey = "sparesort-cloud-session";

export function getDemoSessionToken() {
  const existing = window.localStorage.getItem(tokenKey);
  if (existing) return existing;
  const token = window.crypto.randomUUID();
  window.localStorage.setItem(tokenKey, token);
  return token;
}

export const cloudConfigured = !!supabase;

export async function readDemo<T>(): Promise<{
  state: T;
  revision: number;
} | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("sparesort_demo_read", {
    token: getDemoSessionToken(),
  });
  if (error) throw new Error(error.message);
  return data as { state: T; revision: number } | null;
}

export async function saveDemo<T>(state: T, revision: number): Promise<number> {
  if (!supabase) return revision;
  const { data, error } = await supabase.rpc("sparesort_demo_save", {
    token: getDemoSessionToken(),
    expected_revision: revision,
    payload: state,
  });
  if (error) throw new Error(error.message);
  return data as number;
}
