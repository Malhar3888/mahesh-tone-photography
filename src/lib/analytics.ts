declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export type StudioAnalyticsEvent =
  | "phone_click"
  | "whatsapp_click"
  | "inquiry_submit"
  | "gallery_image_view"
  | "video_play";

/**
 * Dispatches privacy-conscious GA4 events only when GA4 is configured and active.
 */
export function trackEvent(
  eventName: StudioAnalyticsEvent,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }

  window.gtag("event", eventName, params ?? {});
}
