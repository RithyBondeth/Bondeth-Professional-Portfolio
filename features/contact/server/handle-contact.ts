import "server-only";

import { NextResponse } from "next/server";
import { Resend } from "resend";
import { siteConfig } from "@/features/portfolio/data/portfolio";
import { rateLimit, getClientId } from "@/shared/server/rate-limit";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Each POST sends an email via Resend, so keep this tight.
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60_000;

export async function POST(request: Request) {
  const km =
    request.headers.get("accept-language")?.toLowerCase().startsWith("km") ??
    false;
  const { allowed, retryAfter } = rateLimit(
    `contact:${getClientId(request)}`,
    RATE_LIMIT,
    RATE_WINDOW_MS,
  );
  if (!allowed) {
    return NextResponse.json(
      {
        error: km
          ? "សំណើច្រើនពេក។ សូមរង់ចាំបន្តិច រួចព្យាយាមម្ដងទៀត។"
          : "Too many requests. Please try again shortly.",
      },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
    if (!payload || typeof payload !== "object" || Array.isArray(payload))
      throw new Error("Invalid payload");
  } catch {
    return NextResponse.json(
      {
        error: km
          ? "ទិន្នន័យដែលបានផ្ញើមិនត្រឹមត្រូវ។"
          : "Invalid request body.",
      },
      { status: 400 },
    );
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const message =
    typeof payload.message === "string" ? payload.message.trim() : "";
  const projectType =
    typeof payload.projectType === "string" ? payload.projectType.trim() : "";
  const honeypot =
    typeof payload.company === "string" ? payload.company.trim() : "";

  // Bots fill every field; real users never see this one. Pretend it worked.
  if (honeypot) {
    return NextResponse.json({ ok: true });
  }

  if (!name || name.length > 100) {
    return NextResponse.json(
      { error: km ? "សូមបញ្ចូលឈ្មោះរបស់អ្នក។" : "Please provide your name." },
      { status: 400 },
    );
  }
  if (!EMAIL_REGEX.test(email) || email.length > 254) {
    return NextResponse.json(
      {
        error: km
          ? "សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលត្រឹមត្រូវ។"
          : "Please provide a valid email address.",
      },
      { status: 400 },
    );
  }
  if (!message || message.length > 5000) {
    return NextResponse.json(
      {
        error: km
          ? "សូមបញ្ចូលសារដែលមានប្រវែងមិនលើសពី ៥០០០ តួអក្សរ។"
          : "Please provide a message (max 5000 characters).",
      },
      { status: 400 },
    );
  }
  if (projectType.length > 80) {
    return NextResponse.json(
      {
        error: km
          ? "សូមជ្រើសរើសប្រភេទគម្រោងត្រឹមត្រូវ។"
          : "Please provide a valid project type.",
      },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error(
      "RESEND_API_KEY is not set — contact form cannot send email.",
    );
    return NextResponse.json(
      {
        error: km
          ? "ទម្រង់ទំនាក់ទំនងមិនទាន់រួចរាល់ទេ។ សូមទាក់ទងតាមអ៊ីមែល។"
          : "The contact form is not configured yet.",
      },
      { status: 500 },
    );
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    // Resend's shared sender works without domain verification;
    // set CONTACT_FROM_EMAIL once a custom domain is verified.
    from:
      process.env.CONTACT_FROM_EMAIL ??
      "Portfolio Contact <onboarding@resend.dev>",
    to: siteConfig.email,
    replyTo: email,
    subject: `${projectType ? `${projectType} — ` : ""}Portfolio contact from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\nProject type: ${projectType || "Not specified"}\n\n${message}`,
  });

  if (error) {
    console.error("Resend error:", error);
    return NextResponse.json(
      {
        error: km
          ? "មិនអាចផ្ញើសារបានទេ។ សូមព្យាយាមម្ដងទៀតនៅពេលក្រោយ។"
          : "Failed to send message. Please try again later.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
