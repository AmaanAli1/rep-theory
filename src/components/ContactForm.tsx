"use client";

import { useId, useState } from "react";
import { track } from "@/lib/track";

const TOPICS = ["Product question", "Order", "Sizing", "Coaching", "Other"];

export type ContactResult = { ticket: string; reply: string };

/**
 * Contact form with an instant auto-reply. Used on /contact and inside the
 * chat widget (compact). The server stores the message and returns a ticket.
 */
export default function ContactForm({
  compact = false,
  initialMessage = "",
  source,
  onSent,
}: {
  compact?: boolean;
  initialMessage?: string;
  source: string;
  onSent?: (r: ContactResult) => void;
}) {
  const id = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState(initialMessage);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<ContactResult | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const local: Record<string, string> = {};
    if (name.trim().length < 2) local.name = "Add your name.";
    if (!/^\S+@\S+\.\S{2,}$/.test(email.trim())) local.email = "Enter an email we can reply to.";
    if (message.trim().length < 10) local.message = "Tell us a bit more (at least 10 characters).";
    setErrors(local);
    setFormError(null);
    if (Object.keys(local).length) return;

    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message, source, website }),
      });
      const data = (await res.json()) as Partial<ContactResult> & { error?: string; errors?: Record<string, string> };
      if (!res.ok || !data.ticket || !data.reply) {
        setErrors(data.errors ?? {});
        setFormError(data.error ?? "Couldn't send your message. Please try again.");
        return;
      }
      const result = { ticket: data.ticket, reply: data.reply };
      track("contact_submitted", { topic, source });
      if (onSent) onSent(result);
      else setSent(result);
    } catch {
      setFormError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div role="status" className="drop-in flex flex-col gap-3 border-2 border-ink bg-ink p-6 text-chalk shadow-[8px_8px_0_var(--color-accent)]">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">✓ Message received · {sent.ticket}</span>
        <p className="font-serif text-[1.6rem] italic leading-[1.15]">{sent.reply}</p>
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ash">Auto-reply · sent instantly</span>
      </div>
    );
  }

  const field = `w-full border-2 border-ink bg-paper outline-none transition-shadow focus:shadow-[4px_4px_0_var(--color-accent)] ${compact ? "px-3 py-2 text-sm" : "px-3.5 py-3 text-[15px]"}`;
  const label = "font-mono text-[11px] uppercase tracking-[0.12em]";
  const err = (k: string) =>
    errors[k] ? (
      <span id={`${id}-${k}-err`} className="font-mono text-[10px] uppercase tracking-[0.06em] text-danger">✕ {errors[k]}</span>
    ) : null;

  return (
    <form onSubmit={submit} noValidate className={`flex flex-col ${compact ? "gap-2.5" : "gap-4"}`}>
      <div className={`grid gap-2.5 ${compact ? "" : "sm:grid-cols-2 sm:gap-4"}`}>
        <label className="flex flex-col gap-1">
          <span className={label}>Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60} className={field} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? `${id}-name-err` : undefined} />
          {err("name")}
        </label>
        <label className="flex flex-col gap-1">
          <span className={label}>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={120} className={field} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? `${id}-email-err` : undefined} />
          {err("email")}
        </label>
      </div>
      <label className="flex flex-col gap-1">
        <span className={label}>Topic</span>
        <select value={topic} onChange={(e) => setTopic(e.target.value)} className={field}>
          {TOPICS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className={label}>Message</span>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={compact ? 3 : 5} maxLength={1500} className={`${field} resize-y`} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? `${id}-message-err` : undefined} />
        {err("message")}
      </label>
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>
      {formError && (
        <p role="alert" className="border-2 border-danger px-3 py-2 font-mono text-[10px] uppercase tracking-[0.06em] text-danger">{formError}</p>
      )}
      <button type="submit" disabled={sending} className="group flex items-center justify-between border-2 border-ink bg-ink px-4 py-3 font-mono text-xs uppercase tracking-[0.14em] text-chalk transition-colors hover:border-ember hover:bg-ember disabled:cursor-wait disabled:opacity-60">
        {sending ? "Sending…" : "Send message"}
        <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
      </button>
      {!compact && <span className="text-[13px] text-stone">We store messages for 90 days to reply, then delete them. See our privacy policy.</span>}
    </form>
  );
}
