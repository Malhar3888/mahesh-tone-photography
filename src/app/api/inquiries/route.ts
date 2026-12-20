import { NextResponse } from "next/server";
import {
  checkRateLimit,
  hasRecentInquiry,
  recordRecentInquiry,
} from "@/lib/rate-limit";
import { submitPublicInquiry } from "@/services/inquiry.service";
import { inquirySchema } from "@/validations/inquiry.schema";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  try {
    const parsed = inquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid inquiry details.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ success: true }, { status: 201 });
    }

    const forwardedFor = request.headers.get("x-forwarded-for");
    const clientIp =
      forwardedFor?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const rate = checkRateLimit(`api-inquiry:${clientIp}`);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please try again in ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    if (hasRecentInquiry(parsed.data.mobile_number, parsed.data.event_date)) {
      return NextResponse.json(
        {
          error:
            "We already received an inquiry with this mobile number recently.",
        },
        { status: 409 }
      );
    }

    await submitPublicInquiry(parsed.data);
    recordRecentInquiry(parsed.data.mobile_number, parsed.data.event_date);
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unable to process your inquiry right now.",
      },
      { status: 500 }
    );
  }
}
