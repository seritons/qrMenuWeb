export type MenuProductListing = {
  id: string;
  name: string;
  description: string;
  image_url: string | null;
  fallback_image_url: string | null;
  price: number;
  is_available: boolean;
  sort_order: number;
};

export type MenuCategoryListing = {
  id: string;
  name: string;
  sort_order: number;
  products: MenuProductListing[];
};

export type PublicMenuListingData = {
  business: {
    id: string;
    name: string;
    address: string;
    logo_url: string | null;
  };
  menu: {
    id: string;
    business_id: string;
    name: string;
  };
  categories: MenuCategoryListing[];
};