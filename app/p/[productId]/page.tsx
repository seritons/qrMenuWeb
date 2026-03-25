import { notFound } from "next/navigation";
import AppHeader from "@/components/shared/AppHeader";
import ProductClient from "@/components/product/ProductClient";
import { getPublicProductDetail } from "@/lib/menu/public-product";
import CartDock from "@/components/shared/CartDock";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;

  const data = await getPublicProductDetail(productId);

  if (!data) {
    return notFound();
  }

  return (
    <>
      <AppHeader
        title={data.product.business_name ?? "Ürün"}
        subtitle={data.product.category_name ?? "Ürün Detayı"}
        businessId={data.product.business_id}
        businessLogoUrl={data.product.business_logo_url}
        mode="product"
      />
      <ProductClient data={data} />
    </>
  );
}