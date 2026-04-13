export type ProductImage = {
  id: string;
  product_id: string;
  image_path: string;
  sort_order: number;
  is_cover: boolean;
};

export type ProductVariant = {
  id: string;
  product_id: string;
  size: string;
  color: string;
  sku: string | null;
  stock_qty: number;
  is_active: boolean;
};

export type Product = {
  id: string;
  slug: string;
  name_ar: string;
  description_ar: string | null;
  category: string | null;
  material: string | null;
  price_egp: number;
  sale_price_egp: number | null;
  is_published: boolean;
  is_featured: boolean;
  images?: ProductImage[];
  variants?: ProductVariant[];
};

export type ShippingGovernorate = {
  id: string;
  governorate: string;
  shipping_egp: number;
  is_active: boolean;
};

export type OrderStatus = "pending" | "shipped" | "completed" | "cancelled";

export type OrderInsert = {
  order_number: string;
  customer_name: string;
  whatsapp_number: string;
  address_line: string;
  governorate: string;
  notes?: string | null;
  subtotal_egp: number;
  shipping_egp: number;
  total_egp: number;
  status: OrderStatus;
};

export type OrderItemInsert = {
  order_id: string;
  product_id?: string;
  product_variant_id?: string;
  product_name: string;
  unit_price_egp: number;
  quantity: number;
  line_total_egp: number;
  size?: string;
  color?: string;
};

export type AdminOrder = {
  id: string;
  order_number: string;
  customer_name: string;
  whatsapp_number: string;
  address_line: string;
  governorate: string;
  total_egp: number;
  status: OrderStatus;
  created_at: string;
};

export type AdminOrderItem = {
  id: string;
  order_id: string;
  product_name: string;
  unit_price_egp: number;
  quantity: number;
  line_total_egp: number;
  size: string | null;
  color: string | null;
};

export type AdminOrderDetails = AdminOrder & {
  shipping_egp: number;
  subtotal_egp: number;
  notes: string | null;
  items: AdminOrderItem[];
};
