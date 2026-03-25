import Link from "next/link";
import { MenuProductListing } from "@/lib/menu/menu-types";
import PriceText from "@/components/shared/PriceText";

type ProductCardProps = {
  product: MenuProductListing;
  businessName: string;
};

export default function ProductCard({
  product,
  businessName,
}: ProductCardProps) {
  const hasRealProductImage = !!product.image_url;
  const fallbackLogo = product.fallback_image_url;

  return (
    <Link
      href={`/p/${product.id}?b=${encodeURIComponent(businessName)}`}
      className="group block rounded-[28px] border border-black/8 bg-neutral-100 p-4 shadow-[0_4px_14px_rgba(0,0,0,0.04)] transition duration-200 hover:-translate-y-px hover:border-black/12 hover:bg-neutral-50"
    >
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-[20px] font-semibold tracking-tight text-neutral-950">
                {product.name}
              </h3>
            </div>

            {!product.is_available ? (
              <span className="shrink-0 rounded-full border border-black/8 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-500">
                Tükendi
              </span>
            ) : null}
          </div>

          <p className="mt-2 line-clamp-2 text-[15px] leading-6 text-neutral-500">
            {product.description || "Ürün açıklaması yakında eklenecek."}
          </p>

          <div className="mt-4 flex items-center justify-between">
            <PriceText value={product.price} />

            <span className="rounded-full border border-black/8 bg-white px-3 py-1 text-[11px] font-medium text-neutral-500 transition group-hover:bg-neutral-100">
              Detayı Gör
            </span>
          </div>
        </div>

        <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border border-black/6 bg-white">
          {hasRealProductImage ? (
            <img
              src={product.image_url!}
              alt={product.name}
              className="h-full w-full rounded-2xl object-cover"
            />
          ) : fallbackLogo ? (
            <div className="flex h-full w-full items-center justify-center p-3">
              <img
                src={fallbackLogo}
                alt={`${businessName} logo`}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[11px] font-medium text-neutral-400">
              Görsel
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}