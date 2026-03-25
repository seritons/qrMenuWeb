"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import PriceText from "@/components/shared/PriceText";
import { addItemToCart } from "@/lib/cart/cart-store";

export type PublicProductDetailData = {
  product: {
    id: string;
    name: string;
    description: string;
    image_url: string | null;
    fallback_image_url: string | null;
    price: number;
    is_available: boolean;
    sort_order: number;
    meta: Record<string, unknown>;
    category_id: string;
    category_name: string;
    menu_id: string;
    business_id: string;
    business_name: string;
    business_address: string;
    business_logo_url: string | null;
  };
  ingredients: Array<{
    id: string;
    name: string;
    note: string | null;
    unit: string;
    amount: number;
    sort_order: number;
  }>;
  option_groups: Array<{
    id: string;
    title: string;
    select_type: "single" | "multi";
    min_select: number;
    max_select: number;
    sort_order: number;
    items: Array<{
      id: string;
      name: string;
      price_delta: number;
      sort_order: number;
    }>;
  }>;
};

type ProductClientProps = {
  data: PublicProductDetailData;
};

export default function ProductClient({ data }: ProductClientProps) {
  const router = useRouter();
  const { product, ingredients, option_groups } = data;

  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [addedMessage, setAddedMessage] = useState<string | null>(null);

  const displayImageUrl =
    product.image_url ?? product.fallback_image_url ?? product.business_logo_url;

  const isFallbackLogo = !product.image_url && !!displayImageUrl;

  const estimatedTotal = useMemo(() => {
    let optionTotal = 0;

    for (const group of option_groups) {
      const selectedIds = selectedOptions[group.id] ?? [];
      for (const item of group.items) {
        if (selectedIds.includes(item.id)) {
          optionTotal += item.price_delta;
        }
      }
    }

    return (product.price + optionTotal) * quantity;
  }, [option_groups, product.price, quantity, selectedOptions]);

  function toggleOption(
    groupId: string,
    itemId: string,
    selectType: "single" | "multi",
    maxSelect: number
  ) {
    setSelectedOptions((prev) => {
      const current = prev[groupId] ?? [];

      if (selectType === "single") {
        if (current.includes(itemId)) {
          return {
            ...prev,
            [groupId]: [],
          };
        }

        return {
          ...prev,
          [groupId]: [itemId],
        };
      }

      if (current.includes(itemId)) {
        return {
          ...prev,
          [groupId]: current.filter((id) => id !== itemId),
        };
      }

      if (current.length >= maxSelect) {
        return prev;
      }

      return {
        ...prev,
        [groupId]: [...current, itemId],
      };
    });
  }

  function validateSelections() {
    for (const group of option_groups) {
      const selectedIds = selectedOptions[group.id] ?? [];

      if (selectedIds.length < group.min_select) {
        return `"${group.title}" için en az ${group.min_select} seçim gerekli.`;
      }

      if (selectedIds.length > group.max_select) {
        return `"${group.title}" için en fazla ${group.max_select} seçim yapılabilir.`;
      }
    }

    return null;
  }

  function handleAddToCart() {
    if (!product.is_available) return;

    const validationError = validateSelections();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);

    addItemToCart({
      business_id: product.business_id,
      menu_id: product.menu_id,
      item: {
        product_id: product.id,
        product_name: product.name,
        product_image_url: displayImageUrl,
        base_price: product.price,
        quantity,
        note: note.trim(),
        selected_options: option_groups.map((group) => ({
          group_id: group.id,
          item_ids: selectedOptions[group.id] ?? [],
        })),
      },
    });

    setAddedMessage("Ürün sepete eklendi");

    setTimeout(() => {
      router.push(`/menu/${product.business_id}`);
    }, 450);
  }

  return (
    <main className="mx-auto max-w-3xl px-4 pb-32 pt-5">
      <section className="rounded-[28px] border border-black/8 bg-white p-5 shadow-[0_6px_18px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col gap-5 md:flex-row">
          <div className="overflow-hidden rounded-3xl border border-black/6 bg-neutral-100 md:w-64 md:shrink-0">
            {displayImageUrl ? (
              <img
                src={displayImageUrl}
                alt={product.name}
                className={`h-56 w-full ${
                  isFallbackLogo ? "object-contain p-4" : "object-cover"
                }`}
              />
            ) : (
              <div className="flex h-56 w-full items-center justify-center text-sm font-medium text-neutral-400">
                Ürün Görseli
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            {product.category_name ? (
              <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">
                {product.category_name}
              </p>
            ) : null}

            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-950">
              {product.name}
            </h1>

            <p className="mt-3 text-sm leading-7 text-neutral-500">
              {product.description || "Bu ürün için açıklama girilmemiş."}
            </p>

            <div className="mt-5 flex items-center gap-3">
              <PriceText value={product.price} size="lg" />

              {!product.is_available ? (
                <span className="rounded-full border border-black/8 bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-500">
                  Tükendi
                </span>
              ) : (
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                  Siparişe Uygun
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {ingredients.length > 0 ? (
        <section className="mt-6 rounded-[28px] border border-black/8 bg-white p-5 shadow-[0_4px_14px_rgba(0,0,0,0.04)]">
          <h2 className="text-lg font-semibold tracking-tight text-neutral-950">
            İçerikler
          </h2>

          <div className="mt-4 flex flex-wrap gap-2">
            {ingredients.map((item) => (
              <div
                key={item.id}
                className="rounded-full border border-black/8 bg-neutral-50 px-3 py-2 text-sm text-neutral-700"
              >
                {item.name}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {option_groups.length > 0 ? (
        <section className="mt-6 rounded-[28px] border border-black/8 bg-white p-5 shadow-[0_4px_14px_rgba(0,0,0,0.04)]">
          <h2 className="text-lg font-semibold tracking-tight text-neutral-950">
            Seçenekler
          </h2>

          <div className="mt-4 space-y-4">
            {option_groups.map((group) => {
              const selectedIds = selectedOptions[group.id] ?? [];

              return (
                <div
                  key={group.id}
                  className="rounded-2xl border border-black/8 bg-neutral-50 p-4"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-950">
                      {group.title}
                    </h3>
                    <p className="mt-1 text-xs text-neutral-500">
                      {group.select_type === "single" ? "Tek seçim" : "Çoklu seçim"} • Min{" "}
                      {group.min_select} / Max {group.max_select}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {group.items.map((item) => {
                      const selected = selectedIds.includes(item.id);

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            toggleOption(
                                group.id,
                                item.id,
                                group.select_type,
                                group.max_select
                            )
                           }
                          className={`rounded-full border px-3 py-2 text-sm transition ${
                            selected
                              ? "border-neutral-950 bg-neutral-950 text-white"
                              : "border-black/8 bg-white text-neutral-700"
                          }`}
                        >
                          {item.name}
                          {item.price_delta > 0
                            ? ` (+₺${item.price_delta.toFixed(2).replace(".", ",")})`
                            : ""}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="mt-6 rounded-[28px] border border-black/8 bg-white p-5 shadow-[0_4px_14px_rgba(0,0,0,0.04)]">
        <h2 className="text-lg font-semibold tracking-tight text-neutral-950">
          Sipariş Notu
        </h2>

        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Örn: Az şekerli, soğansız..."
          className="mt-4 min-h-28 w-full rounded-2xl border border-black/8 bg-neutral-50 px-4 py-3 text-sm text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-black/15"
        />

        <div className="mt-5 flex items-center gap-3">
          <span className="text-sm font-medium text-neutral-700">Adet</span>

          <div className="flex items-center rounded-full border border-black/8 bg-neutral-50">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-4 py-2 text-sm font-medium text-neutral-700"
            >
              −
            </button>
            <span className="min-w-9 text-center text-sm font-semibold text-neutral-900">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="px-4 py-2 text-sm font-medium text-neutral-700"
            >
              +
            </button>
          </div>
        </div>

        {error ? (
          <p className="mt-4 text-sm font-medium text-red-600">{error}</p>
        ) : null}

        {addedMessage ? (
          <p className="mt-4 text-sm font-medium text-emerald-700">{addedMessage}</p>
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
            disabled={!product.is_available}
            onClick={handleAddToCart}
            className="rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
          >
            {product.is_available ? "Sepete Ekle" : "Şu an Uygun Değil"}
          </button>
        </div>
      </div>
    </main>
  );
}