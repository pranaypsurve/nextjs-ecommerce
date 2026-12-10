export type CartLineItem = {
  id: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  priceCents: number;
  quantity: number;
  variantId: string;
  size: string;
  color: string;
};

export type CartState = {
  items: CartLineItem[];
};