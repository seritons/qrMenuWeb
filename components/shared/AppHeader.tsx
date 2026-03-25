"use client";

import Link from "next/link";

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  businessId?: string;
  businessLogoUrl?: string | null;
  mode?: "menu" | "business" | "product" | "cart";
};

export default function AppHeader({
  title,
  subtitle,
  businessId,
  businessLogoUrl,
  mode = "menu",
}: AppHeaderProps) {
  const menuHref = businessId ? `/menu/${businessId}` : "#";
  const businessHref = businessId ? `/business/${businessId}` : "#";

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-neutral-950 text-white">
      <div className="mx-auto max-w-3xl px-4 pb-4 pt-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            {businessId ? (
              <Link
                href={menuHref}
                className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/5"
              >
                {businessLogoUrl ? (
                  <img
                    src={businessLogoUrl}
                    alt={`${title} logo`}
                    className="h-full w-full object-contain p-1.5"
                  />
                ) : (
                  <div className="text-xs font-semibold text-white/60">QR</div>
                )}
              </Link>
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                <div className="text-xs font-semibold text-white/60">QR</div>
              </div>
            )}

            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/45">
                QR MENU
              </p>

              {businessId && mode !== "business" ? (
                <Link href={businessHref} className="block">
                  <h1 className="mt-1 truncate text-[28px] font-semibold leading-none tracking-tight text-white transition hover:text-white/85">
                    {title}
                  </h1>
                </Link>
              ) : (
                <h1 className="mt-1 truncate text-[28px] font-semibold leading-none tracking-tight text-white">
                  {title}
                </h1>
              )}

              {subtitle ? (
                <p className="mt-2 truncate text-sm text-white/70">{subtitle}</p>
              ) : null}
            </div>
          </div>

          {businessId ? (
            <div className="flex shrink-0 items-center gap-2">
              {mode !== "menu" ? (
                <Link
                  href={menuHref}
                  className="rounded-full border border-white/10 bg-white/8 px-3 py-1.5 text-[11px] font-medium text-white/85 transition hover:bg-white/12"
                >
                  Menü
                </Link>
              ) : null}

              {mode !== "business" ? (
                <Link
                  href={businessHref}
                  className="rounded-full border border-white/10 bg-white/8 px-3 py-1.5 text-[11px] font-medium text-white/85 transition hover:bg-white/12"
                >
                  İşletme
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}