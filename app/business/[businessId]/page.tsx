import { notFound } from "next/navigation";
import AppHeader from "@/components/shared/AppHeader";
import { getPublicMenuByBusinessId } from "@/lib/menu/public-menu";
import CartDock from "@/components/shared/CartDock";

export default async function BusinessPage({
  params,
}: {
  params: Promise<{ businessId: string }>;
}) {
  const { businessId } = await params;

  const data = await getPublicMenuByBusinessId(businessId);

  if (!data) {
    return notFound();
  }

  return (
    <>
      <AppHeader
        title={data.business.name}
        subtitle={data.business.address}
        businessId={data.business.id}
        businessLogoUrl={data.business.logo_url}
        mode="business"
      />

      <main className="mx-auto max-w-3xl px-4 py-5">
        <section className="rounded-[28px] border border-black/8 bg-white p-6 shadow-[0_6px_18px_rgba(0,0,0,0.04)]">
          <div className="flex flex-col gap-5 md:flex-row md:items-center">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl border border-black/8 bg-neutral-100">
              {data.business.logo_url ? (
                <img
                  src={data.business.logo_url}
                  alt={data.business.name}
                  className="h-full w-full object-contain p-2"
                />
              ) : (
                <div className="text-sm font-medium text-neutral-400">Logo</div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">
                İşletme
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-950">
                {data.business.name}
              </h1>
              <p className="mt-2 text-sm leading-7 text-neutral-500">
                {data.business.address}
              </p>
            </div>

            <a
              href={`/menu/${data.business.id}`}
              className="rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              Menüyü Aç
            </a>
          </div>
        </section>

        <section className="mt-6 rounded-[28px] border border-black/8 bg-white p-6 shadow-[0_4px_14px_rgba(0,0,0,0.04)]">
          <h2 className="text-lg font-semibold tracking-tight text-neutral-950">
            Hakkında
          </h2>
          <p className="mt-3 text-sm leading-7 text-neutral-500">
            Bu sayfa işletmenin özet alanı olarak kullanılacak. İleride burada:
            çalışma saatleri, puan, açıklama, kampanyalar, iletişim ve mekan
            detayları gösterilebilir.
          </p>
        </section>
      </main>
      <CartDock />
    </>
  );
}