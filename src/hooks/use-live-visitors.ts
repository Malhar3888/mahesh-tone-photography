"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/**
 * Tracks live active visitors on the public website via Supabase Realtime Presence
 * and listens for new recorded visits to keep Total Views updated in real time.
 */
export function useLiveAnalytics(initialTotalViews: number) {
  const [liveVisitors, setLiveVisitors] = useState(0);
  const [totalViews, setTotalViews] = useState(initialTotalViews);

  useEffect(() => {
    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      return;
    }

    const presenceChannel = supabase
      .channel("site-live-visitors")
      .on("presence", { event: "sync" }, () => {
        const state = presenceChannel.presenceState();
        setLiveVisitors(Object.keys(state).length);
      })
      .subscribe();

    const visitsChannel = supabase
      .channel("admin-site-visits-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "site_visits",
        },
        () => {
          setTotalViews((count) => count + 1);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(presenceChannel);
      supabase.removeChannel(visitsChannel);
    };
  }, []);

  return {
    liveVisitors,
    totalViews,
  };
}
