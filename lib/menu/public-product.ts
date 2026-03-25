import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getPublicProductDetail(productId: string) {
  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase.rpc("get_public_product_detail", {
    p_product_id: productId,
  });

  if (error) {
    console.error("[getPublicProductDetail] error:", error.message);
    return null;
  }

  return data;
}