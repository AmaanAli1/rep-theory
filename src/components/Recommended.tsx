"use client";

import { useEffect } from "react";
import ProductCard from "@/components/ProductCard";
import { ProgramMiniCard } from "@/components/DetailParts";
import { getProduct, type Product } from "@/data/catalog";
import { useCart } from "@/lib/cart";
import { clearViewed, recordView, useViewed } from "@/lib/history";
import { track } from "@/lib/track";
import { pickRecommendations } from "@/lib/recommend";

export { TEAM_PICKS } from "@/lib/recommend";

/** Records a product page view for recommendations (renders nothing) */
export function TrackView({ slug }: { slug: string }) {
  useEffect(() => {
    recordView(slug);
    const p = getProduct(slug)?.product;
    if (p) track("view_item", { currency: "CAD", value: p.price, items: [{ item_id: p.slug, item_name: p.name, price: p.price }], item_id: p.slug });
  }, [slug]);
  return null;
}

export default function Recommended({
  current,
  count = 3,
  className = "px-4 pb-20 sm:px-8 lg:px-12",
}: {
  current?: string; // slug of the page we're on
  count?: number;
  className?: string;
}) {
  const viewed = useViewed();
  const cart = useCart();

  const { items, personal } = pickRecommendations({ viewed, cartSlugs: cart.map((l) => l.slug), current, count });
  if (items.length === 0) return null;
  const because = personal ? items[0].because : undefined;

  return (
    <section aria-labelledby="recommended-title" className={`flex flex-col gap-5 ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b-[3px] border-ink pb-2.5">
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ember">
            {personal ? `Because you viewed ${because}` : "Team picks · start here"}
          </span>
          <h2 id="recommended-title" className="font-display text-[clamp(2rem,11vw,2.5rem)] font-black uppercase leading-none">
            {personal ? "Recommended for you" : "Most popular with our team"}
          </h2>
        </div>
        {personal && (
          <button
            type="button"
            onClick={clearViewed}
            className="font-mono text-[11px] uppercase tracking-[0.12em] text-stone underline underline-offset-[3px] transition-colors hover:text-ember"
          >
            Clear my history
          </button>
        )}
      </div>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18.75rem),1fr))] gap-3">
        {items.map(({ product }: { product: Product }) => (
          <li key={product.slug} className="rec-in">
            {product.drawing ? <ProductCard product={product} /> : <ProgramMiniCard product={product} />}
          </li>
        ))}
      </ul>
      <p className="text-[13px] text-stone">
        {personal
          ? "Based on pages you've viewed on this device. Stored only in your browser, never sent to us."
          : "Browse a few products and this section adapts to you."}
      </p>
    </section>
  );
}
