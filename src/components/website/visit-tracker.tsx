"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

function getOrCreateVisitorSessionId(): string {
  const storageKey = "mtp_visitor_session_id";
  const existing = window.sessionStorage.getItem(storageKey);
  if (existing && existing.length >= 8) {
    return existing;
  }

  const generated =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  window.sessionStorage.setItem(storageKey, generated);
  return generated;
}

/**
 * Records a genuine site visit once per browser session and joins the
 * Supabase Realtime Presence channel for live visitor counting.
 */
export function VisitTracker() {
  useEffect(() => {
    const visitorId = getOrCreateVisitorSessionId();
    const recordedKey = "mtp_visit_recorded";

    if (!window.sessionStorage.getItem(recordedKey)) {
      window.sessionStorage.setItem(recordedKey, "1");
      fetch("/api/analytics/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorSessionId: visitorId,
          pagePath: window.location.pathname || "/",
          referrer: document.referrer || null,
        }),
        keepalive: true,
      }).catch(() => {
        window.sessionStorage.removeItem(recordedKey);
      });
    }

    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      return;
    }

    const channel = supabase.channel("site-live-visitors", {
      config: {
        presence: {
          key: visitorId,
        },
      },
    });

    channel.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await channel.track({
          online_at: new Date().toISOString(),
          page: window.location.pathname || "/",
        });
      }
    });

    return () => {
      channel.untrack().catch(() => null);
      supabase.removeChannel(channel);
    };
  }, []);

  return null;
}
