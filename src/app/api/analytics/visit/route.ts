import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const visitSchema = z.object({
  visitorSessionId: z.string().trim().min(8).max(120),
  pagePath: z.string().trim().min(1).max(200).default("/"),
  referrer: z.string().trim().max(500).optional().nullable(),
});

export async function POST(request: Request) {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  try {
    const parsed = visitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid visit payload." }, { status: 400 });
    }

    const forwardedFor = request.headers.get("x-forwarded-for");
    const clientIp =
      forwardedFor?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const rate = checkRateLimit(
      `visit:${clientIp}:${parsed.data.visitorSessionId}`,
      30,
      60 * 60 * 1000
    );
    if (!rate.allowed) {
      return NextResponse.json({ ok: true, rateLimited: true });
    }

    const supabase = await createClient();
    const userAgent = request.headers.get("user-agent")?.slice(0, 300) || null;

    const { error } = await supabase.from("site_visits").insert({
      visitor_session_id: parsed.data.visitorSessionId,
      page_path: parsed.data.pagePath,
      referrer: parsed.data.referrer || null,
      user_agent: userAgent,
    });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 200 });
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
