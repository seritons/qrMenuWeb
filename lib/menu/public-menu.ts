import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PublicMenuListingData } from "./menu-types";

export async function getPublicMenuByBusinessId(
  businessId: string
): Promise<PublicMenuListingData | null> {
  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase.rpc(
    "get_public_menu_listing_by_business",
    {
      p_business_id: businessId,
    }
  );

  if (error) {
    console.error("[getPublicMenuByBusinessId] error:", error.message);
    return null;
  }

  return data as PublicMenuListingData;
}