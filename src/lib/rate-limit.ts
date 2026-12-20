interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();
const recentSubmissions = new Map<string, number>();

/**
 * Checks in-memory sliding-window rate limits for public form submissions.
 */
export function checkRateLimit(
  key: string,
  maxRequests = 5,
  windowMs = 10 * 60 * 1000
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();

  if (store.size > 1000) {
    for (const [k, v] of store.entries()) {
      if (v.resetAt <= now) store.delete(k);
    }
  }

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

function getInquiryFingerprint(
  mobileNumber: string,
  eventDate?: string | null
): string {
  const normalized = mobileNumber.replace(/\D/g, "");
  return `${normalized}:${eventDate || "any"}`;
}

/**
 * Checks whether an inquiry with the same mobile/date succeeded recently.
 */
export function hasRecentInquiry(
  mobileNumber: string,
  eventDate?: string | null,
  cooldownMs = 5 * 60 * 1000
): boolean {
  const now = Date.now();
  if (recentSubmissions.size > 500) {
    for (const [k, ts] of recentSubmissions.entries()) {
      if (now - ts > cooldownMs) recentSubmissions.delete(k);
    }
  }

  const fingerprint = getInquiryFingerprint(mobileNumber, eventDate);
  const last = recentSubmissions.get(fingerprint);
  return Boolean(last && now - last < cooldownMs);
}

/**
 * Records a successful inquiry submission for duplicate-submission cooldown.
 */
export function recordRecentInquiry(
  mobileNumber: string,
  eventDate?: string | null
): void {
  const fingerprint = getInquiryFingerprint(mobileNumber, eventDate);
  recentSubmissions.set(fingerprint, Date.now());
}

/**
 * Convenience check+record helper for duplicate inquiry cooldowns.
 */
export function isDuplicateInquiry(
  mobileNumber: string,
  eventDate?: string | null,
  cooldownMs = 5 * 60 * 1000
): boolean {
  if (hasRecentInquiry(mobileNumber, eventDate, cooldownMs)) {
    return true;
  }
  recordRecentInquiry(mobileNumber, eventDate);
  return false;
}
