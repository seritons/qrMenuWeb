"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import PriceText from "@/components/shared/PriceText";
import { getCartEstimatedTotal, initCartStore, useCart } from "@/lib/cart/cart-store";

export default function CartDock() {
  const cart = useCart();

  useEffect(() => {
    initCartStore();
  }, []);

  const itemCount = useMemo(() => {
    return cart.items.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart.items]);

  const estimatedTotal = useMemo(() => {
    return getCartEstimatedTotal();
  }, [cart]);

  if (cart.items.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40">
      <div className="mx-auto max-w-3xl px-4 pb-4">
        <div className="rounded-[24px] border border-black/8 bg-white/95 px-4 py-3 shadow-[0_10px_24px_rgba(0,0,0,0.08)] backdrop-blur">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs text-neutral-400">
                Sepette {itemCount} ürün
              </p>
              <div className="mt-1">
                <PriceText value={estimatedTotal} size="lg" />
              </div>
            </div>

            <Link
              href="/cart"
              className="shrink-0 rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              Sepeti Gör
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}