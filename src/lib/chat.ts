import { getProduct } from "@/data/catalog";

/** Chat answers and matching, kept separate from the widget so they can be unit tested */
export type Answer = { text: string; link?: { href: string; label: string }; handoff?: boolean };

/** Instant answers, written from what's already on the site */
export const ANSWERS: { id: string; chip: string; keys: RegExp; answer: Answer }[] = [
  {
    id: "shipping",
    chip: "Shipping",
    keys: /ship|deliver|arriv|how long|free/i,
    answer: {
      text: "Gear ships anywhere in Canada in 3–5 business days for $9.99, and it's free once your gear adds up to $75. Custom embroidery adds 2 days. Programs are digital: your download link is in your receipt email.",
    },
  },
  {
    id: "straps",
    chip: "Which straps?",
    keys: /strap|grip|figure|deadlift|row/i,
    answer: {
      text: "Custom Lifting Straps ($34, 38 mm cotton, your name stitched on) are the all-rounder for rows and deadlifts. Figure-8 straps lock in harder for max pulls, but are slower to get out of.",
      link: { href: "/blog/how-to-set-up-lifting-straps", label: "3-step strap setup" },
    },
  },
  {
    id: "programs",
    chip: "Pick a program",
    keys: /program|plan|hypertroph|cut|strength|muscle|fat/i,
    answer: {
      text: "Want size? Hypertrophy. Leaning out without losing your lifts? Cutting. Chasing a bigger squat, bench and deadlift? Strength. All three are 12 weeks with deloads built in.",
      link: { href: "/programs", label: "Compare programs" },
    },
  },
  {
    id: "coaching",
    chip: "1:1 Coaching",
    keys: /coach|subscri|cancel|month/i,
    answer: {
      text: "1:1 Coaching is $129/month, month to month. Cancel before your next billing date and you won't be charged again. Your coach emails the intake form within 24 hours of subscribing.",
      link: { href: "/programs/one-on-one-coaching", label: "About coaching" },
    },
  },
  {
    id: "test",
    chip: "Is checkout real?",
    keys: /test|real|card|pay|stripe|money/i,
    answer: {
      text: "This is a class project, so checkout runs in Stripe test mode: no real money moves. Use card 4242 4242 4242 4242, any future date and any CVC.",
    },
  },
  {
    id: "human",
    chip: "Talk to a person",
    keys: /person|human|someone|return|refund|order|problem|help|contact|email/i,
    answer: { text: "Sure. Leave your details and we'll reply by email, usually within 1 business day.", handoff: true },
  },
];

/**
 * Things only a person can sort out. Checked before topic keywords so
 * "Can I return my straps?" goes to the team, not to strap advice.
 */
const NEEDS_PERSON = /\b(return|refund|exchange|cancel|broken|damaged|wrong|missing|my order|where is|person|human|someone|speak|talk to)\b/i;

export const FALLBACK: Answer = {
  text: "Good question. I don't have an instant answer for that one, so let's get it to the team.",
  handoff: true,
};

/** Pick the instant answer for a typed question (or by chip id) */
export function matchAnswer(question: string, chipId?: string): { id: string; answer: Answer } {
  if (chipId) {
    const hit = ANSWERS.find((a) => a.id === chipId);
    if (hit) return { id: hit.id, answer: hit.answer };
  }
  if (NEEDS_PERSON.test(question)) {
    const human = ANSWERS.find((a) => a.id === "human")!;
    return { id: human.id, answer: human.answer };
  }
  const hit = ANSWERS.find((a) => a.keys.test(question));
  return hit ? { id: hit.id, answer: hit.answer } : { id: "unknown", answer: FALLBACK };
}

export function greetingFor(pathname: string): string {
  const slug = pathname.split("/")[2];
  const product = slug ? getProduct(slug)?.product : undefined;
  if (product) return `Hey! Looking at the ${product.name}? Ask me about sizing, shipping or how it pairs with your training.`;
  if (pathname.startsWith("/cart")) return "Hey! Questions before you check out? Shipping, test cards and coaching are covered below.";
  return "Hey! I'm the Rep Theory helper. Ask about gear, programs or shipping, or talk to a person.";
}
