"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Inquiry } from "@/types/database";

interface UseRealtimeInquiriesOptions {
  enabled?: boolean;
  onInsert?: (inquiry: Inquiry) => void;
  onUpdate?: (inquiry: Inquiry) => void;
  onDelete?: (oldId: string) => void;
}

export type RealtimeStatus = "idle" | "connecting" | "subscribed" | "error";

/**
 * Subscribes authenticated admins to real-time updates on public.inquiries.
 * RLS ensures anonymous users cannot receive inquiry records.
 */
export function useRealtimeInquiries({
  enabled = true,
  onInsert,
  onUpdate,
  onDelete,
}: UseRealtimeInquiriesOptions): RealtimeStatus {
  const channelId = useId();
  const [status, setStatus] = useState<RealtimeStatus>(
    enabled ? "connecting" : "idle"
  );
  const callbacksRef = useRef({ onInsert, onUpdate, onDelete });

  useEffect(() => {
    callbacksRef.current = { onInsert, onUpdate, onDelete };
  }, [onInsert, onUpdate, onDelete]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      return;
    }

    const channelName = `admin-inquiries-realtime-${channelId.replace(/:/g, "")}`;
    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "inquiries",
        },
        (payload) => {
          callbacksRef.current.onInsert?.(payload.new as Inquiry);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "inquiries",
        },
        (payload) => {
          callbacksRef.current.onUpdate?.(payload.new as Inquiry);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "inquiries",
        },
        (payload) => {
          const oldRecord = payload.old as { id?: string } | null;
          if (oldRecord?.id) {
            callbacksRef.current.onDelete?.(oldRecord.id);
          }
        }
      )
      .subscribe((state) => {
        if (state === "SUBSCRIBED") {
          setStatus("subscribed");
        } else if (
          state === "CHANNEL_ERROR" ||
          state === "TIMED_OUT" ||
          state === "CLOSED"
        ) {
          setStatus("error");
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [enabled, channelId]);

  return status;
}
