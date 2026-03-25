import { notFound } from "next/navigation";
import AppHeader from "@/components/shared/AppHeader";
import CartDock from "@/components/shared/CartDock";
import MenuClient from "@/components/menu/MenuClient";
import { getPublicMenuByBusinessId } from "@/lib/menu/public-menu";

export default async function MenuPage({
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
        mode="menu"
      />
      <MenuClient data={data} />
      <CartDock />
    </>
  );
}