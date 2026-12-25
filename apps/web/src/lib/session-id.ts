"use client";

import { useMemo } from "react";

/**
 * One id per browser, so a guest's free allowance follows them across a
 * lesson rather than resetting on every page. It identifies nobody: it is a
 * random value this browser made up and keeps.
 */
export function useSessionId(): string {
  return useMemo(() => {
    if (typeof window === "undefined") return "";
    try {
      const existing = window.localStorage.getItem("koavo-session");
      if (existing !== null) return existing;
      const fresh = crypto.randomUUID();
      window.localStorage.setItem("koavo-session", fresh);
      return fresh;
    } catch {
      // A blocked store just means the allowance is counted by address alone.
      return crypto.randomUUID();
    }
  }, []);
}
