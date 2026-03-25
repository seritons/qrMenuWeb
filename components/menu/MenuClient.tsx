"use client";

import { PublicMenuListingData } from "@/lib/menu/menu-types";
import CategorySection from "./CategorySection";

type MenuClientProps = {
  data: PublicMenuListingData;
};

export default function MenuClient({ data }: MenuClientProps) {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-4">
      <section className="sticky top-[118px] z-30 mb-6 pt-2">
        <div className="rounded-2xl bg-[#f7f7f5]/96 pb-3 backdrop-blur">
          <div className="overflow-x-auto rounded-2xl border border-black/8 bg-white p-2 shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
            <div className="flex gap-2">
              {data.categories.map((category) => (
                <a
                  key={category.id}
                  href={`#${category.id}`}
                  className="whitespace-nowrap rounded-full bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-200"
                >
                  {category.name}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-10">
        {data.categories.map((category) => (
          <CategorySection
            key={category.id}
            category={category}
            businessName={data.business.name}
          />
        ))}
      </section>
    </main>
  );
}