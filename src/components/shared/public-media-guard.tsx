"use client";

import { useEffect } from "react";

/**
 * Protects all public website <img> and <video> elements against right-click
 * context menus and drag-and-drop without interfering with text selection or navigation.
 */
export function PublicMediaGuard() {
  useEffect(() => {
    const isProtectedTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest("img, video, .protected-media")
      );
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (isProtectedTarget(e.target)) {
        e.preventDefault();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      if (isProtectedTarget(e.target)) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", handleContextMenu, {
      capture: true,
    });
    document.addEventListener("dragstart", handleDragStart, {
      capture: true,
    });

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu, {
        capture: true,
      });
      document.removeEventListener("dragstart", handleDragStart, {
        capture: true,
      });
    };
  }, []);

  return null;
}
