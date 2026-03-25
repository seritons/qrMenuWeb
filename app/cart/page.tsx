import AppHeader from "@/components/shared/AppHeader";
import CartPageClient from "@/components/cart/CartPageClient";

export default function CartPage() {
  return (
    <>
      <AppHeader title="Sepetim" subtitle="Siparişini kontrol et ve gönder" />
      <CartPageClient />
    </>
  );
}