import { NextResponse } from "next/server";
import {
  cleanInput,
  clientIp,
  EMAIL_RE,
  getRedis,
  hasLink,
  rateLimit,
  sameOrigin,
  shortCode,
} from "@/lib/store";
import { CONTACT_EMAIL } from "@/data/journal";

export const runtime = "nodejs";

const TOPICS = ["Order", "Product question", "Coaching", "Sizing", "Other"] as const;
const KEEP_DAYS = 90; // matches the privacy policy

/**
 * POST /api/contact { name, email, topic, message, source, website }
 * Stores the message for the team and returns an instant auto-reply.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Honeypot: pretend it worked so bots don't retry
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ticket: "RT-MSG-OK", reply: "Thanks!" }, { status: 201 });
  }

  const name = cleanInput(body.name, 60);
  const email = cleanInput(body.email, 120).toLowerCase();
  const message = cleanInput(body.message, 1500);
  const topicRaw = cleanInput(body.topic, 40);
  const topic = (TOPICS as readonly string[]).includes(topicRaw) ? topicRaw : "Other";
  const source = cleanInput(body.source, 120); // page or "chat"

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Add your name.";
  if (!EMAIL_RE.test(email)) errors.email = "Enter an email we can reply to.";
  if (message.length < 10) errors.message = "Tell us a bit more (at least 10 characters).";
  if (hasLink(message)) errors.message = "Please remove links from your message.";
  if (Object.keys(errors).length) {
    return NextResponse.json({ error: "Check the highlighted fields", errors }, { status: 422 });
  }

  const redis = getRedis();
  if (!redis) {
    return NextResponse.json(
      { error: `Messages are offline right now. Email us at ${CONTACT_EMAIL} instead.` },
      { status: 503 },
    );
  }

  // 3 messages per visitor every 10 minutes
  const limit = await rateLimit("contact", clientIp(req), 3, 600);
  if (!limit.ok) {
    return NextResponse.json(
      { error: `You've sent a few messages already. Try again in ${Math.ceil(limit.retryAfter / 60)} min.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const ticket = `RT-MSG-${shortCode(5)}`;
  const record = { ticket, name, email, topic, message, source, createdAt: new Date().toISOString() };
  await redis.set(`contact:${ticket}`, record, { ex: KEEP_DAYS * 86400 });
  await redis.lpush("contact:inbox", ticket);
  await redis.ltrim("contact:inbox", 0, 499);

  const first = name.split(" ")[0];
  const reply =
    topic === "Order"
      ? `Thanks, ${first}. We've got your order question (${ticket}). Keep your RT-2026 order number handy; we'll reply to ${email} within 1 business day.`
      : topic === "Coaching"
        ? `Thanks, ${first}. A coach will reply to ${email} within 24 hours. Your ticket is ${ticket}.`
        : `Thanks, ${first}. Your message is in (${ticket}). We read everything and reply to ${email} within 1 business day.`;

  return NextResponse.json({ ticket, reply }, { status: 201 });
}
