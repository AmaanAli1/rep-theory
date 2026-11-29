import type { Metadata } from "next";
import PageIntro from "@/components/PageIntro";
import ContactForm from "@/components/ContactForm";
import { CONTACT_EMAIL } from "@/data/journal";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Questions about Rep Theory gear, training programs, coaching or an order? Send us a message and get an instant confirmation; we reply within 1 business day.",
  alternates: { canonical: "/contact" },
};

const facts = [
  ["Reply time", "Within 1 business day"],
  ["Email", CONTACT_EMAIL],
  ["Quick answers", "Tap “Ask us” in the corner of any page"],
  ["Based in", "Waterloo, Ontario"],
];

export default function ContactPage() {
  return (
    <>
      <PageIntro
        metaLeft="Contact · Support"
        metaRight="Replies in 1 business day"
        title="Contact"
        tag="Talk to us"
        quote="Real people read every message. You'll get a confirmation the moment you hit send."
        sub="Send a message ↓"
      />
      <section className="grid items-start gap-[clamp(2rem,5vw,5rem)] px-4 pb-24 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,24rem)] lg:px-12">
        <div className="border-2 border-ink bg-paper p-5 shadow-[8px_8px_0_var(--color-ink)] sm:p-7">
          <ContactForm source="/contact" />
        </div>
        <dl className="grid grid-cols-[8rem_1fr] text-[15px]">
          {facts.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="border-b border-[#c9c6be] py-3.5 font-mono text-[11px] uppercase tracking-[0.12em] text-stone">{k}</dt>
              <dd className="border-b border-[#c9c6be] py-3.5">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
