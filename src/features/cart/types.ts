export type CartItem = {
  id: string;
  variantId?: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
};

export type AddToCartPayload = {
  id: string;
  variantId?: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  quantity?: number;
  size?: string;
  color?: string;
};
