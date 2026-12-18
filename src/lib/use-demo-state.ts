"use client";

import { useEffect, useRef, useState } from "react";
import { cloudConfigured, readDemo, saveDemo } from "./demo-persistence";

export type SyncStatus = "loading" | "saving" | "synced" | "local" | "offline";

/** Stores only fictional, user-editable demonstration data. Each browser owns its session. */
export function useDemoState<T>(initialState: T, storageKey: string) {
  const [state, setState] = useState(initialState);
  const [status, setStatus] = useState<SyncStatus>("loading");
  const [ready, setReady] = useState(false);
  const revision = useRef(0);
  const savedSnapshot = useRef("");
  const queue = useRef<Promise<void>>(Promise.resolve());
  const canSync = useRef(false);
  const initial = useRef(initialState);

  useEffect(() => {
    let active = true;
    async function load() {
      let local = initial.current;
      try {
        const cached = window.localStorage.getItem(storageKey);
        if (cached) local = JSON.parse(cached) as T;
      } catch {
        /* A malformed or unavailable cache does not block the demo. */
      }
      if (cloudConfigured) {
        try {
          const remote = await readDemo<T>();
          if (!active) return;
          if (remote) {
            local = remote.state;
            revision.current = remote.revision;
            savedSnapshot.current = JSON.stringify(local);
          }
          canSync.current = true;
          setStatus(remote ? "synced" : "saving");
        } catch {
          if (active) setStatus("offline");
        }
      } else if (active) setStatus("local");
      if (!active) return;
      setState(local);
      setReady(true);
    }
    void load();
    return () => {
      active = false;
    };
  }, [storageKey]);

  useEffect(() => {
    if (!ready) return;
    const snapshot = JSON.stringify(state);
    try {
      window.localStorage.setItem(storageKey, snapshot);
    } catch {
      /* Cloud can still save. */
    }
    if (!canSync.current || snapshot === savedSnapshot.current) return;
    setStatus("saving");
    queue.current = queue.current.then(async () => {
      if (!canSync.current || snapshot === savedSnapshot.current) return;
      try {
        revision.current = await saveDemo(state, revision.current);
        savedSnapshot.current = snapshot;
        setStatus("synced");
      } catch {
        canSync.current = false;
        setStatus("offline");
      }
    });
  }, [state, ready, storageKey]);

  return { state, setState, status, ready };
}
