import { MenuCategoryListing } from "@/lib/menu/menu-types";
import ProductCard from "./ProductCard";

type CategorySectionProps = {
  category: MenuCategoryListing;
  businessName: string;
};

export default function CategorySection({
  category,
  businessName,
}: CategorySectionProps) {
  return (
    <section id={category.id} className="scroll-mt-36">
      <div className="mb-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-[24px] font-semibold tracking-tight text-neutral-950">
              {category.name}
            </h2>
            <p className="mt-1 text-sm text-neutral-400">
              {category.products.length} ürün
            </p>
          </div>
        </div>

        <div className="mt-3 h-px w-full bg-black/8" />
      </div>

      {category.products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-black/10 bg-white px-4 py-5 text-sm text-neutral-500">
          Bu kategoride ürün bulunmuyor.
        </div>
      ) : (
        <div className="space-y-3">
          {category.products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              businessName={businessName}
            />
          ))}
        </div>
      )}
    </section>
  );
}