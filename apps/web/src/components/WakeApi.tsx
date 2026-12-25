"use client";
import { useEffect } from "react";

/**
 * Render sleeps on the free plan, so the first visitor would wait on a cold
 * start. We knock on the door as soon as the home page loads. Lessons and
 * stored audio come from Vercel and Cloudinary, so the first step still plays
 * while the API wakes.
 */
export function WakeApi() {
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/health", { signal: controller.signal }).catch(() => {
      // A sleeping API is not an error the visitor needs to see.
    });
    return () => controller.abort();
  }, []);
  return null;
}
