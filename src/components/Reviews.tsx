"use client";

import { useEffect, useId, useState } from "react";
import { REVIEW_LIMITS, summarize, type Review, type ReviewSummary } from "@/lib/reviews";
import { track } from "@/lib/track";

const dateFmt = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", year: "numeric" });

/** Row of 5 stars; `value` can be fractional (4.5 fills half the 5th) */
export function Stars({ value, size = "size-4" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - (i - 1)));
        return (
          <svg key={i} viewBox="0 0 20 20" className={size}>
            <defs>
              <linearGradient id={`s${i}-${Math.round(fill * 100)}`}>
                <stop offset={`${fill * 100}%`} stopColor="var(--color-accent)" />
                <stop offset={`${fill * 100}%`} stopColor="transparent" />
              </linearGradient>
            </defs>
            <path
              d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z"
              fill={`url(#s${i}-${Math.round(fill * 100)})`}
              stroke="var(--color-ink)"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
    </span>
  );
}

type State =
  | { kind: "loading" }
  | { kind: "offline" }
  | { kind: "ready"; data: ReviewSummary };

export default function Reviews({ slug, productName }: { slug: string; productName: string }) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [formOpen, setFormOpen] = useState(false);
  const [justPosted, setJustPosted] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/reviews?slug=${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        return (await r.json()) as ReviewSummary;
      })
      .then((data) => alive && setState({ kind: "ready", data }))
      .catch(() => alive && setState({ kind: "offline" }));
    return () => {
      alive = false;
    };
  }, [slug]);

  const onPosted = (review: Review) => {
    setState((s) =>
      s.kind === "ready" ? { kind: "ready", data: summarize([review, ...s.data.reviews]) } : s,
    );
    setJustPosted(review.id);
    setFormOpen(false);
    track("review_submitted", { item_id: slug, rating: review.rating });
  };

  const data = state.kind === "ready" ? state.data : null;

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-24 px-4 pb-20 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-[3px] border-ink pb-2.5">
        <h2 id="reviews-title" className="font-display text-[2.5rem] font-black uppercase">
          Reviews
        </h2>
        {data && data.count > 0 && (
          <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
            {data.average.toFixed(1)} / 5 · {data.count} review{data.count === 1 ? "" : "s"}
          </span>
        )}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(16rem,22rem)_minmax(0,1fr)] lg:gap-14">
        {/* Summary */}
        <div className="flex flex-col gap-4">
          {state.kind === "loading" && <div className="h-40 animate-pulse bg-[#e3e0d8]" aria-label="Loading reviews" />}
          {state.kind === "offline" && (
            <p className="border-2 border-dashed border-stone p-4 text-[15px] text-stone">
              Reviews are offline right now. Please check back soon.
            </p>
          )}
          {data && (
            <>
              <div className="flex items-end gap-4">
                <span className={`font-display font-black leading-[0.8] ${data.count ? "text-[5rem]" : "text-[3.5rem] text-stone"}`}>
                  {data.count ? data.average.toFixed(1) : "New"}
                </span>
                <div className="flex flex-col gap-1.5 pb-1">
                  <Stars value={data.average} size="size-5" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-stone">
                    {data.count ? `Based on ${data.count} review${data.count === 1 ? "" : "s"}` : "No reviews yet"}
                  </span>
                </div>
              </div>
              <ul className="flex flex-col gap-1.5" aria-label="Rating breakdown">
                {([5, 4, 3, 2, 1] as const).map((n) => {
                  const c = data.breakdown[n];
                  const pct = data.count ? Math.round((c / data.count) * 100) : 0;
                  return (
                    <li key={n} className="grid grid-cols-[2.5rem_1fr_2rem] items-center gap-2.5 font-mono text-[11px]">
                      <span>{n} ★</span>
                      <span className="h-2 bg-[#d8d5cd]">
                        <span className="block h-full bg-accent" style={{ width: `${pct}%` }} />
                      </span>
                      <span className="text-right text-stone">{c}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          {state.kind !== "offline" && (
            <button
              type="button"
              onClick={() => setFormOpen((o) => !o)}
              aria-expanded={formOpen}
              aria-controls="review-form"
              className="group mt-1 flex items-center justify-between border-2 border-ink bg-ink px-4.5 py-3.5 font-mono text-xs uppercase tracking-[0.14em] text-chalk transition-colors hover:border-ember hover:bg-ember"
            >
              {formOpen ? "Close the form" : "Write a review"}
              <span aria-hidden="true" className={`transition-transform ${formOpen ? "rotate-45" : ""}`}>+</span>
            </button>
          )}
          <p className="text-[13px] leading-relaxed text-stone">
            This is a class-project store, so reviews come from our test team and visitors. We never edit,
            hide or invent them.
          </p>
        </div>

        {/* Form + list */}
        <div className="flex min-w-0 flex-col gap-6">
          {formOpen && <ReviewForm slug={slug} productName={productName} onPosted={onPosted} />}
          {justPosted && (
            <p role="status" className="border-2 border-ink bg-caution px-4 py-3 font-mono text-xs uppercase tracking-[0.1em]">
              ✓ Thanks! Your review is live below.
            </p>
          )}
          {data && data.count === 0 && !formOpen && (
            <div className="flex flex-col items-start gap-3 border-2 border-dashed border-ink p-6">
              <span className="font-display text-3xl font-black uppercase">Be the first to review it.</span>
              <span className="text-[15px] text-stone">Tried the {productName}? Tell other lifters how it held up.</span>
            </div>
          )}
          {data && data.count > 0 && (
            <ul className="flex flex-col">
              {data.reviews.map((r) => (
                <li
                  key={r.id}
                  className={`flex flex-col gap-2 border-b border-[#c9c6be] py-5 first:pt-0 ${r.id === justPosted ? "review-new" : ""}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2.5">
                      <Stars value={r.rating} />
                      <span className="sr-only">{r.rating} out of 5 stars</span>
                      <strong className="font-medium">{r.title}</strong>
                    </span>
                    <time dateTime={r.createdAt} className="font-mono text-[11px] uppercase tracking-[0.1em] text-stone">
                      {dateFmt.format(new Date(r.createdAt))}
                    </time>
                  </div>
                  <p className="whitespace-pre-line text-[15px] leading-relaxed">{r.body}</p>
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-stone">— {r.name}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function ReviewForm({
  slug,
  productName,
  onPosted,
}: {
  slug: string;
  productName: string;
  onPosted: (r: Review) => void;
}) {
  const id = useId();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const local: Record<string, string> = {};
    if (!rating) local.rating = "Pick a rating from 1 to 5 stars.";
    if (name.trim().length < 2) local.name = "Add your first name (or initials).";
    if (title.trim().length < 3) local.title = "Add a short headline.";
    if (body.trim().length < REVIEW_LIMITS.minBody)
      local.body = `Tell us a bit more (at least ${REVIEW_LIMITS.minBody} characters).`;
    setErrors(local);
    setFormError(null);
    if (Object.keys(local).length) return;

    setSending(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, name, rating, title, body, website }),
      });
      const data = (await res.json()) as { review?: Review; error?: string; errors?: Record<string, string> };
      if (!res.ok || !data.review) {
        setErrors(data.errors ?? {});
        setFormError(data.error ?? "Couldn't post your review. Please try again.");
        return;
      }
      onPosted(data.review);
    } catch {
      setFormError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  const shown = hover || rating;
  const field = "w-full border-2 border-ink bg-paper px-3.5 py-3 text-[15px] outline-none transition-shadow focus:shadow-[4px_4px_0_var(--color-accent)]";
  const err = (k: string) =>
    errors[k] ? (
      <span id={`${id}-${k}-err`} className="font-mono text-[11px] uppercase tracking-[0.06em] text-danger">
        ✕ {errors[k]}
      </span>
    ) : null;

  return (
    <form id="review-form" onSubmit={submit} noValidate className="drop-in flex flex-col gap-4 border-2 border-ink bg-paper p-5 shadow-[6px_6px_0_var(--color-ink)]">
      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ember">Review · {productName}</span>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-mono text-[11px] uppercase tracking-[0.12em]">Your rating</legend>
        <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer" onMouseEnter={() => setHover(n)}>
              <input
                type="radio"
                name={`${id}-rating`}
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="peer sr-only"
                aria-describedby={errors.rating ? `${id}-rating-err` : undefined}
              />
              <span className="sr-only">{n} star{n === 1 ? "" : "s"}</span>
              <svg viewBox="0 0 20 20" aria-hidden="true" className="size-8 transition-transform peer-focus-visible:outline-2 peer-focus-visible:outline-accent hover:scale-110">
                <path
                  d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z"
                  fill={n <= shown ? "var(--color-accent)" : "transparent"}
                  stroke="var(--color-ink)"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
              </svg>
            </label>
          ))}
          <span className="ml-2 font-mono text-[11px] uppercase tracking-[0.1em] text-stone">
            {["Tap a star", "Poor", "Fair", "Good", "Great", "Excellent"][shown]}
          </span>
        </div>
        {err("rating")}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em]">First name or initials</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={REVIEW_LIMITS.name} autoComplete="given-name" className={field} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? `${id}-name-err` : undefined} />
          {err("name")}
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em]">Headline</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={REVIEW_LIMITS.title} placeholder="e.g. Grip finally stopped giving out" className={field} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? `${id}-title-err` : undefined} />
          {err("title")}
        </label>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="flex justify-between font-mono text-[11px] uppercase tracking-[0.12em]">
          Your review <span className="text-stone">{body.length} / {REVIEW_LIMITS.body}</span>
        </span>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} maxLength={REVIEW_LIMITS.body} placeholder="How did it feel, what did you use it for, would you buy it again?" className={`${field} resize-y`} aria-invalid={Boolean(errors.body)} aria-describedby={errors.body ? `${id}-body-err` : undefined} />
        {err("body")}
      </label>

      {/* Honeypot: hidden from people and screen readers, bots fill it in */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>

      {formError && (
        <p role="alert" className="border-2 border-danger px-3 py-2 font-mono text-[11px] uppercase tracking-[0.06em] text-danger">
          {formError}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-[13px] text-stone">Shown publicly with your first name. No email needed.</span>
        <button type="submit" disabled={sending} className="group border-2 border-ink bg-ink px-5 py-3 font-mono text-xs uppercase tracking-[0.14em] text-chalk transition-colors hover:border-ember hover:bg-ember disabled:cursor-wait disabled:opacity-60">
          {sending ? "Posting…" : "Post review"} <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1">→</span>
        </button>
      </div>
    </form>
  );
}
