import type { Metadata } from "next";
import Link from "next/link";
import PageIntro from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Sustainability: Our Commitments",
  description:
    "How Rep Theory keeps its footprint small: compostable and recycled packaging, GOTS organic cotton for straps and wraps, digital-first programs, and gear built to last.",
  keywords: ["sustainable gym gear", "eco-friendly packaging", "organic cotton lifting straps", "Rep Theory sustainability"],
  alternates: { canonical: "/sustainability" },
};

type Status = "Live" | "Next production run" | "Goal";

const commitments: { n: string; t: string; d: string; status: Status }[] = [
  {
    n: "01",
    t: "Digital-first programs",
    d: "Our 12-week programs and coaching are delivered as a PDF, tracker and email. No box, no shipping, zero packaging.",
    status: "Live",
  },
  {
    n: "02",
    t: "Fewer, fuller parcels",
    d: "Free shipping kicks in at $75 of gear, so customers combine orders into one parcel instead of several small ones.",
    status: "Live",
  },
  {
    n: "03",
    t: "Plastic-free shipping",
    d: "Straps and wraps ship in compostable or 100% recycled mailers; bulkier gear in right-sized recycled boxes.",
    status: "Next production run",
  },
  {
    n: "04",
    t: "Organic cotton straps",
    d: "Move our cotton straps and wraps to GOTS-certified organic cotton, grown without synthetic pesticides.",
    status: "Next production run",
  },
  {
    n: "05",
    t: "Built to last, then repaired",
    d: "Gear designed for years of heavy use. If stitching fails, we'll repair it before we replace it.",
    status: "Goal",
  },
];

const vendors = [
  {
    name: "noissue",
    url: "https://noissue.co",
    what: "Compostable and 100% recycled mailers, recyclable tissue",
    why: "noissue only sells packaging that is compostable, recycled or reusable. Its kraft mailers are 100% recycled paper and many are home-compostable, and its tissue is printed with soy-based inks that are easier to recycle or compost.",
    use: "Mailers for straps, wraps and clips, with low minimums (from 25 units) that suit a small brand like ours.",
    tag: "Mailers",
    chip: "Compostable mailers",
  },
  {
    name: "EcoEnclose",
    url: "https://www.ecoenclose.com",
    what: "100% recycled shipping boxes and paper mailers",
    why: "EcoEnclose boxes are 100% recycled with up to 95% post-consumer waste, and are cut to size to reduce wasted material and void fill. Its paper mailers are curbside recyclable and plastic-free.",
    use: "Right-sized recycled boxes for the lat bar and tricep rope, with recycled paper void fill instead of plastic air pillows.",
    tag: "Boxes",
    chip: "Recycled boxes",
  },
  {
    name: "Organic Cotton Plus",
    url: "https://organiccottonplus.com",
    what: "GOTS-certified organic cotton fabric",
    why: "Certified to the Global Organic Textile Standard (GOTS), which covers organic farming plus environmental and social rules for processing. They publish transaction certificates for their fabric.",
    use: "Source organic cotton for our Custom Lifting Straps and wrist wraps so the material is traceable from farm to strap.",
    tag: "Materials",
    chip: "GOTS organic cotton",
  },
];

const statusStyle: Record<Status, string> = {
  Live: "bg-[#5fd08a] text-ink",
  "Next production run": "bg-caution text-ink",
  Goal: "border border-ink text-ink",
};

export default function SustainabilityPage() {
  return (
    <>
      <PageIntro
        metaLeft="Sustainability · Our commitments"
        metaRight="Updated Nov 2026"
        title="Our Commitments"
        tag="Less waste, more reps"
        quote="Gear that lasts, packaging that doesn't stick around, and programs that never need a box."
        sub="What we do now, and what's next ↓"
        compact
      />

      {/* Commitments */}
      <section aria-labelledby="commit-title" className="flex flex-col gap-4 px-4 pb-20 pt-10 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-[3px] border-ink pb-2.5">
          <h2 id="commit-title" className="font-display text-5xl font-black uppercase">What we commit to</h2>
          <span className="flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
            {(Object.keys(statusStyle) as Status[]).map((s) => (
              <span key={s} className={`px-2 py-1 ${statusStyle[s]}`}>{s}</span>
            ))}
          </span>
        </div>
        <ol className="grid border-l-2 border-t-2 border-ink sm:grid-cols-2 lg:grid-cols-3">
          {commitments.map((c) => (
            <li key={c.n} className="flex flex-col gap-3 border-b-2 border-r-2 border-ink bg-paper p-5.5">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-ember">{c.n}</span>
                <span className={`px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${statusStyle[c.status]}`}>{c.status}</span>
              </div>
              <h3 className="font-display text-[2rem] font-black uppercase leading-[0.95]">{c.t}</h3>
              <p className="text-[15px] leading-relaxed">{c.d}</p>
            </li>
          ))}
          <li className="flex flex-col justify-between gap-4 border-b-2 border-r-2 border-ink bg-ink p-5.5 text-chalk">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">By the numbers</span>
            <dl className="grid grid-cols-2 gap-4">
              <div className="flex flex-col-reverse gap-1"><dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-ash">Packaging on programs</dt><dd className="font-display text-5xl font-black leading-none">0 g</dd></div>
              <div className="flex flex-col-reverse gap-1"><dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-ash">Recycled content, new boxes</dt><dd className="font-display text-5xl font-black leading-none text-accent">100%</dd></div>
              <div className="flex flex-col-reverse gap-1"><dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-ash">Free shipping from</dt><dd className="font-display text-5xl font-black leading-none">$75</dd></div>
              <div className="flex flex-col-reverse gap-1"><dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-ash">Plastic air pillows</dt><dd className="font-display text-5xl font-black leading-none">None</dd></div>
            </dl>
          </li>
        </ol>
      </section>

      {/* Vendors */}
      <section aria-labelledby="vendors-title" className="flex flex-col gap-4 px-4 pb-20 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-[3px] border-ink pb-2.5">
          <h2 id="vendors-title" className="font-display text-5xl font-black uppercase">Who we work with</h2>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em]">03 suppliers · researched and shortlisted</span>
        </div>
        <ul className="grid gap-4 lg:grid-cols-3">
          {vendors.map((v) => (
            <li key={v.name} className="product-card flex flex-col gap-3.5 border-2 border-ink bg-paper p-5.5">
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">{v.tag}</span>
                <span className="bg-ink px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-chalk">{v.chip}</span>
              </div>
              <h3 className="font-display text-[2.25rem] font-black uppercase leading-[0.9]">{v.name}</h3>
              <p className="text-[15px] leading-relaxed"><strong className="font-medium">Why it&apos;s sustainable.</strong> {v.why}</p>
              <p className="text-[15px] leading-relaxed"><strong className="font-medium">How we&apos;d use it.</strong> {v.use}</p>
              <a
                href={v.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-auto inline-flex items-center justify-between border-t border-ink pt-3 font-mono text-xs uppercase tracking-[0.12em] hover:text-ember"
              >
                {v.url.replace("https://", "").replace("www.", "")}
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">↗</span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="max-w-3xl text-[13px] text-stone">
          Rep Theory is a class-project brand, so these are the suppliers we&apos;ve researched and would order from
          for our first production run. We don&apos;t have a commercial relationship with them yet.
        </p>
      </section>

      {/* Honest note + CTA */}
      <section className="grid items-end gap-8 bg-ink px-4 py-[clamp(3rem,6vw,5rem)] text-chalk sm:px-8 lg:grid-cols-2 lg:px-12">
        <div className="flex flex-col gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">Still working on it</span>
          <h2 className="font-display text-[clamp(2.75rem,6vw,4.5rem)] font-black uppercase leading-[0.88]">
            The greenest strap is the one you don&apos;t replace.
          </h2>
        </div>
        <div className="flex flex-col gap-4 text-[17px] leading-relaxed">
          <p>
            We won&apos;t claim to be carbon neutral or &quot;100% green&quot;. Our lat bar is steel and our clips are
            plastic. What we can do is make them last, ship them without plastic filler, and keep everything
            else digital.
          </p>
          <div className="flex flex-wrap gap-3 font-mono text-xs uppercase tracking-[0.14em]">
            <Link href="/equipment" className="group bg-chalk px-5 py-3.5 text-ink transition-colors hover:bg-ember hover:text-[#f4f1ea]">
              Shop gear built to last <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
            </Link>
            <Link href="/contact" className="border-2 border-chalk px-4.5 py-3 transition-colors hover:bg-chalk hover:text-ink">
              Suggest a supplier
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
