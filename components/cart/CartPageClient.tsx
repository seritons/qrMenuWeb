"use client";

import { useEffect, useMemo, useState } from "react";
import PriceText from "@/components/shared/PriceText";
import {
  buildCreateOrderPayload,
  clearCart,
  getCartEstimatedTotal,
  initCartStore,
  removeCartLine,
  setCartItemQuantity,
  setCustomerDraft,
  setFulfillmentDraft,
  useCart,
} from "@/lib/cart/cart-store";

export default function CartPageClient() {
  const cart = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successOrderId, setSuccessOrderId] = useState<string | null>(null);

  useEffect(() => {
    initCartStore();
  }, []);

  const estimatedTotal = useMemo(() => getCartEstimatedTotal(), [cart]);

  async function handleSubmitOrder() {
    setSubmitError(null);

    if (!cart.items.length) {
      setSubmitError("Sepet boş.");
      return;
    }

    if (!cart.customer.full_name.trim()) {
      setSubmitError("Ad soyad gerekli.");
      return;
    }

    if (!cart.customer.phone.trim()) {
      setSubmitError("Telefon numarası gerekli.");
      return;
    }

    if (!cart.fulfillment.table_code.trim()) {
      setSubmitError("Masa kodu gerekli.");
      return;
    }

    try {
      setIsSubmitting(true);

      const payload = buildCreateOrderPayload();

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const text = await res.text();

      let json: any = null;
      try {
        json = JSON.parse(text);
      } catch {
        throw new Error(`API JSON dönmedi. Gelen cevap: ${text.slice(0, 120)}`);
      }

      if (!res.ok) {
        throw new Error(json?.error ?? "Sipariş oluşturulamadı.");
      }

      setSuccessOrderId(json?.order_id ?? null);
      clearCart();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Sipariş gönderilemedi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (successOrderId) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <section className="rounded-[28px] border border-black/8 bg-white p-6 shadow-[0_6px_18px_rgba(0,0,0,0.04)]">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
            Sipariş Alındı
          </h1>
          <p className="mt-3 text-sm text-neutral-500">
            Siparişiniz başarıyla oluşturuldu.
          </p>
          <p className="mt-3 text-sm font-medium text-neutral-800">
            Order ID: {successOrderId}
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 pb-32 pt-5">
      <section className="rounded-[28px] border border-black/8 bg-white p-5 shadow-[0_6px_18px_rgba(0,0,0,0.04)]">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
          Sepetim
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Siparişi göndermeden önce ürünlerini ve bilgilerini kontrol et.
        </p>
      </section>

      <section className="mt-6 space-y-3">
        {cart.items.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-black/10 bg-white p-6 text-sm text-neutral-500">
            Sepetiniz boş.
          </div>
        ) : (
          cart.items.map((item) => (
            <div
              key={item.line_id}
              className="rounded-[28px] border border-black/8 bg-white p-4 shadow-[0_4px_14px_rgba(0,0,0,0.04)]"
            >
              <div className="flex items-start gap-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-black/6 bg-neutral-100">
                  {item.product_image_url ? (
                    <img
                      src={item.product_image_url}
                      alt={item.product_name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[11px] text-neutral-400">
                      Görsel
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-neutral-950">
                        {item.product_name}
                      </h2>
                      {item.note ? (
                        <p className="mt-1 text-sm text-neutral-500">{item.note}</p>
                      ) : null}
                      {item.selected_options.some((g) => g.item_ids.length > 0) ? (
                        <p className="mt-1 text-xs text-neutral-400">
                          {item.selected_options.flatMap((g) => g.item_ids).length} seçenek seçildi
                        </p>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeCartLine(item.line_id)}
                      className="text-sm font-medium text-red-600"
                    >
                      Sil
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <PriceText value={item.base_price * item.quantity} />

                    <div className="flex items-center rounded-full border border-black/8 bg-neutral-50">
                      <button
                        type="button"
                        onClick={() => setCartItemQuantity(item.line_id, item.quantity - 1)}
                        className="px-4 py-2 text-sm font-medium text-neutral-700"
                      >
                        −
                      </button>
                      <span className="min-w-[36px] text-center text-sm font-semibold text-neutral-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCartItemQuantity(item.line_id, item.quantity + 1)}
                        className="px-4 py-2 text-sm font-medium text-neutral-700"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </section>

      <section className="mt-6 rounded-[28px] border border-black/8 bg-white p-5 shadow-[0_4px_14px_rgba(0,0,0,0.04)]">
        <h2 className="text-lg font-semibold tracking-tight text-neutral-950">
          Müşteri Bilgileri
        </h2>

        <div className="mt-4 grid gap-4">
          <input
            value={cart.customer.full_name}
            onChange={(e) => setCustomerDraft({ full_name: e.target.value })}
            placeholder="Ad Soyad"
            className="w-full rounded-2xl border border-black/8 bg-neutral-50 px-4 py-3 text-sm outline-none placeholder:text-neutral-400"
          />

          <input
            value={cart.customer.phone}
            onChange={(e) => setCustomerDraft({ phone: e.target.value })}
            placeholder="+905551112233"
            className="w-full rounded-2xl border border-black/8 bg-neutral-50 px-4 py-3 text-sm outline-none placeholder:text-neutral-400"
          />

          <input
            value={cart.fulfillment.table_code}
            onChange={(e) => setFulfillmentDraft({ table_code: e.target.value })}
            placeholder="Masa Kodu (örn: DIS-04)"
            className="w-full rounded-2xl border border-black/8 bg-neutral-50 px-4 py-3 text-sm outline-none placeholder:text-neutral-400"
          />
        </div>

        {submitError ? (
          <p className="mt-4 text-sm font-medium text-red-600">{submitError}</p>
        ) : null}
      </section>

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-black/8 bg-[#f7f7f5]/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-xs text-neutral-400">Tahmini toplam</p>
            <div className="mt-1">
              <PriceText value={estimatedTotal} size="lg" />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSubmitOrder}
            disabled={isSubmitting || !cart.items.length}
            className="rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
          >
            {isSubmitting ? "Gönderiliyor..." : "Siparişi Gönder"}
          </button>
        </div>
      </div>
    </main>
  );
}