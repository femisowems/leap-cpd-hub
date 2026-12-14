import * as React from "react";
import { NextResponse } from "next/server";
import { render } from "@react-email/render";
import CpdInvite, { subject as inviteSubject } from "@/emails/cpd-invite";
import RegistrationConfirmation, {
  subject as confirmationSubject,
} from "@/emails/registration-confirmation";

/**
 * Real email sending via SendGrid.
 *
 * POST /api/send-email
 *   { type: "invite" | "confirmation", email: string,
 *     name?: string, courseTitle?: string, date?: string, hours?: number }
 *
 * The SendGrid key is read from the server-only SENDGRID_API_KEY env var —
 * it is never exposed to the client. When the var is unset the route
 * returns 503 { code: "not_configured" } and the UI falls back to the
 * mailto preview behaviour, so the site works identically without it.
 *
 * Sender is the verified SendGrid sender femi@starterdev.com with display
 * name "LEAP Canada" (starterdev.com is domain-authenticated in SendGrid).
 */

export const runtime = "nodejs";

const FROM = { email: "femi@starterdev.com", name: "LEAP Canada" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Basic in-memory rate limit: 5 sends per IP and per recipient per 10 min.
// Per-instance only (serverless), which is enough to stop casual abuse of
// a demo endpoint; a production deployment would use a shared store.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

export async function POST(request: Request) {
  const apiKey = process.env.SENDGRID_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { ok: false, code: "not_configured" },
      { status: 503 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, code: "bad_request" }, { status: 400 });
  }

  const type = body.type;
  const email = clean(body.email, 254).toLowerCase();
  if ((type !== "invite" && type !== "confirmation") || !EMAIL_RE.test(email)) {
    return NextResponse.json({ ok: false, code: "bad_request" }, { status: 400 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(`ip:${ip}`) || rateLimited(`to:${email}`)) {
    return NextResponse.json({ ok: false, code: "rate_limited" }, { status: 429 });
  }

  const name = clean(body.name, 80);
  const firstName = name ? name.split(/\s+/)[0] : "there";
  const courseTitle = clean(body.courseTitle, 160) || "LEAP Initial Training Program";
  const date = clean(body.date, 80) || "Demo date — Jan 2027";
  const hoursNum = typeof body.hours === "number" && body.hours > 0 ? body.hours : 3;

  const element =
    type === "invite" ? (
      <CpdInvite firstName={firstName} />
    ) : (
      <RegistrationConfirmation
        firstName={firstName}
        courseTitle={courseTitle}
        sessionDate={date}
        hours={String(hoursNum)}
      />
    );
  const subject = type === "invite" ? inviteSubject : confirmationSubject;

  const [html, text] = await Promise.all([
    render(element),
    render(element, { plainText: true }),
  ]);

  const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email }] }],
      from: FROM,
      reply_to: FROM,
      subject,
      content: [
        { type: "text/plain", value: text },
        { type: "text/html", value: html },
      ],
    }),
    signal: AbortSignal.timeout(10000),
  }).catch(() => null);

  if (!res || (res.status !== 200 && res.status !== 202)) {
    return NextResponse.json({ ok: false, code: "send_failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
