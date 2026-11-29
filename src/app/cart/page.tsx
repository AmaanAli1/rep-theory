import type { Metadata } from "next";
import PageIntro from "@/components/PageIntro";
import CartView from "@/components/CartView";
import Recommended from "@/components/Recommended";

export const metadata: Metadata = {
  title: "Cart",
  description: "Your Rep Theory cart: lifting gear and training programs, priced in CAD.",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <>
      <PageIntro
        metaLeft="Cart · Test mode"
        metaRight="Prices in CAD"
        title="Cart"
        tag="Your kit"
        quote="Everything you picked, in one place."
        sub="Saved in this browser ↓"
      />
      <CartView />
      <Recommended className="px-4 pb-24 pt-4 sm:px-8 lg:px-12" />
    </>
  );
}
