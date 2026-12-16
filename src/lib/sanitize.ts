import crypto from "crypto";
import type { Order, OrderItem, OrderStatus, PaymentMethod, Product, ProductColor, Category, GarmentType } from "./types";

/**
 * Customer-facing product DTO.
 * Strictly omits internal wholesale costs, China supplier URLs, MOQ notes,
 * factory origin cities, and competitor benchmark fields.
 */
export interface PublicProduct {
  id: number;
  slug: string;
  sku: string;
  name: string;
  category: Category;
  item_type: GarmentType;
  price_pkr: number;
  delivery_window: string;
  model_info: string;
  description: string;
  fabric_spec: string;
  fit_notes: string;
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

export interface PublicOrderItem {
  productId: number;
  sku?: string;
  slug: string;
  name: string;
  image: string;
  size: string;
  color: string;
  qty: number;
  unitPricePkr: number;
}

export interface PublicOrder {
  id: number;
  order_number: string;
  customer_name: string;
  phone: string;
  city: string;
  address?: string;
  payment_method: PaymentMethod;
  payment_reference: string | null;
  subtotal_pkr: number;
  discount_code: string | null;
  discount_pkr: number;
  shipping_pkr: number;
  total_pkr: number;
  courier: string;
  tracking_code: string | null;
  status: OrderStatus;
  items: PublicOrderItem[];
  created_at: string;
}

export function toPublicProduct(p: Product): PublicProduct {
  return {
    id: p.id,
    slug: p.slug,
    sku: p.sku,
    name: p.name,
    category: p.category,
    item_type: p.item_type,
    price_pkr: p.price_pkr,
    delivery_window: p.delivery_window,
    model_info: p.model_info,
    description: p.description,
    fabric_spec: p.fabric_spec,
    fit_notes: p.fit_notes,
    colors: p.colors,
    sizes: p.sizes,
    images: p.images,
    stock: p.stock,
    rating: p.rating,
    review_count: p.review_count,
    badge: p.badge,
    featured: p.featured,
    created_at: p.created_at,
  };
}

function toPublicOrderItem(item: OrderItem): PublicOrderItem {
  return {
    productId: item.productId,
    sku: item.sku,
    slug: item.slug,
    name: item.name,
    image: item.image,
    size: item.size,
    color: item.color,
    qty: item.qty,
    unitPricePkr: item.unitPricePkr,
  };
}

function maskCustomerName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Customer";
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return "****";
  return `••••-••${digits.slice(-4)}`;
}

/**
 * Strips all internal supplier costs, profit margins, China IDs, and
 * optionally masks PII (for public tracking endpoints).
 */
export function toPublicOrder(
  order: Order,
  opts: { includeFullDelivery?: boolean } = {}
): PublicOrder {
  const includeFull = Boolean(opts.includeFullDelivery);
  return {
    id: order.id,
    order_number: order.order_number,
    customer_name: includeFull
      ? order.customer_name
      : maskCustomerName(order.customer_name),
    phone: includeFull ? order.phone : maskPhone(order.phone),
    city: order.city,
    ...(includeFull ? { address: order.address } : {}),
    payment_method: order.payment_method,
    payment_reference: includeFull ? order.payment_reference : null,
    subtotal_pkr: order.subtotal_pkr,
    discount_code: order.discount_code,
    discount_pkr: order.discount_pkr,
    shipping_pkr: order.shipping_pkr,
    total_pkr: order.total_pkr,
    courier: order.courier,
    tracking_code: order.tracking_code,
    status: order.status,
    items: order.items.map(toPublicOrderItem),
    created_at: order.created_at,
  };
}

export function normalizePhoneLast10(phone: string): string {
  return phone.replace(/\D/g, "").slice(-10);
}

export function phonesMatchConstantTime(a: string, b: string): boolean {
  const normA = normalizePhoneLast10(a);
  const normB = normalizePhoneLast10(b);
  if (normA.length < 10 || normB.length < 10) return false;
  const bufA = Buffer.from(normA, "utf8");
  const bufB = Buffer.from(normB, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function stripHtmlTags(input: string): string {
  return input.replace(/<[^>]*>/g, "").trim();
}
