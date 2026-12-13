export type Category = "men" | "women" | "unisex";

export type GarmentType =
  | "T-Shirt"
  | "Trousers"
  | "Polo"
  | "Shirt"
  | "Hoodie"
  | "Overshirt"
  | "Knitwear"
  | "Outerwear"
  | "Accessories"
  | "Tailoring"
  | "Dress"
  | "Shacket"
  | "Footwear"
  | "Leather Slides"
  | "Fine Jewelry"
  | "Cashmere Cap"
  | "Leather Goods"
  | "Bag"
  | "Cap"
  | "Denim Jacket"
  | "Graphic Tee"
  | "Oversize Tee"
  | "Cargo Pants";

export type PaymentMethod = "cod" | "jazzcash" | "easypaisa" | "bank_transfer";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "ordered_china"
  | "shipped_china"
  | "packed"
  | "dispatched"
  | "delivered"
  | "returned";

export type SupplierStatus =
  | "not_contacted"
  | "contacted"
  | "sample_ordered"
  | "approved";

export type TaskStatus = "pending" | "in_progress" | "done";

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: number;
  slug: string;
  sku: string;
  name: string;
  category: Category;
  item_type: GarmentType;
  price_pkr: number;
  lama_benchmark_pkr: number;
  unit_cost_cny: number;
  unit_cost_usd: number;
  china_shipping_pkr: number;
  landed_cost_pkr: number;
  source_platform: string;
  source_url: string;
  dropship_search_url: string;
  moq_note: string;
  lama_style_match: string;
  delivery_window: string;
  model_info: string;
  description: string;
  fabric_spec: string;
  fit_notes: string;
  origin_city: string;
  supplier_name: string;
  colors: ProductColor[];
  sizes: string[];
  images: string[];
  stock: Record<string, number>;
  rating: number;
  review_count: number;
  badge: string | null;
  featured: boolean;
  created_at: string;
}

export interface Review {
  id: number;
  product_id: number;
  customer_name: string;
  city: string;
  rating: number;
  verified_size: string;
  comment: string;
  created_at: string;
}

export interface OrderItem {
  productId: number;
  sku?: string;
  slug: string;
  name: string;
  image: string;
  size: string;
  color: string;
  qty: number;
  unitPricePkr: number;
  landedCostPkr?: number;
  sourceUrl?: string;
  dropshipSearchUrl?: string;
  supplierName?: string;
}

export interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  payment_method: PaymentMethod;
  payment_reference: string | null;
  subtotal_pkr: number;
  discount_code: string | null;
  discount_pkr: number;
  shipping_pkr: number;
  total_pkr: number;
  supplier_cost_pkr: number;
  net_profit_pkr: number;
  courier: string;
  china_order_id: string | null;
  tracking_code: string | null;
  status: OrderStatus;
  items: OrderItem[];
  notes: string | null;
  created_at: string;
}

export interface Supplier {
  id: number;
  name: string;
  city: string;
  specialty: string;
  platform: "Alibaba" | "1688" | "Made-in-China" | "CJdropshipping";
  moq_pcs: number;
  unit_cost_cny_min: number;
  unit_cost_cny_max: number;
  lead_time_days: number;
  sample_status: SupplierStatus;
  contact_handle: string;
  rating: number;
  notes: string;
}

export interface RoadmapTask {
  id: number;
  phase: string;
  week_label: string;
  title: string;
  description: string;
  category: string;
  status: TaskStatus;
  due_day: number;
  owner_note: string | null;
}

export interface BudgetItem {
  id: number;
  category: string;
  item_name: string;
  planned_pkr: number;
  lean_pkr: number;
  actual_pkr: number;
  status: "planned" | "committed" | "paid";
  notes: string;
}

export interface DiscountCode {
  code: string;
  type: "percent" | "fixed";
  value: number;
  min_order_pkr: number;
  student_only: boolean;
  active: boolean;
  uses_count: number;
  description: string;
}

export interface LandedCostScenario {
  id: number;
  name: string;
  product_name: string;
  qty: number;
  unit_price_cny: number;
  exchange_rate: number;
  shipping_mode: "air" | "sea" | "road";
  freight_pkr: number;
  customs_pct: number;
  packaging_pkr: number;
  selling_price_pkr: number;
  lama_price_pkr: number;
  created_at: string;
}

export interface CityInfo {
  name: string;
  demandIndex: number;
  courier: string;
  etaDays: string;
  sameDayEligible: boolean;
  codAvailable: boolean;
}
