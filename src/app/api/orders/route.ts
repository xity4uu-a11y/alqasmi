import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  ORDER_RECEIPT_COOKIE,
  createOrderReceiptToken,
  isAdminAuthenticated,
} from "@/lib/auth";
import { BRAND, getCityInfo } from "@/lib/constants";
import {
  getAllOrders,
  getDb,
  getDiscountByCode,
  getOrderByNumber,
  mapOrderRow,
  mapProductRow,
} from "@/lib/db";
import { sendNewOrderNotifications } from "@/lib/notifications";
import { syncOrderToCloudPostgres } from "@/lib/postgres";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  phonesMatchConstantTime,
  stripHtmlTags,
  toPublicOrder,
} from "@/lib/sanitize";
import type { OrderItem, Product } from "@/lib/types";

const ORDER_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateSecureOrderNumber(db: ReturnType<typeof getDb>): string {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 10; attempt++) {
    const bytes = crypto.randomBytes(6);
    let suffix = "";
    for (let i = 0; i < 6; i++) {
      suffix += ORDER_ALPHABET[bytes[i] % ORDER_ALPHABET.length];
    }
    const candidate = `PF-${year}-${suffix}`;
    const existing = db
      .prepare("SELECT 1 FROM orders WHERE order_number = ?")
      .get(candidate);
    if (!existing) return candidate;
  }
  return `PF-${year}-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
}

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(10).max(20),
  email: z.string().trim().email().max(120).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(60),
  address: z.string().trim().min(8).max(300),
  paymentMethod: z.enum(["cod", "jazzcash", "easypaisa", "bank_transfer"]),
  paymentReference: z.string().trim().max(80).optional().nullable(),
  discountCode: z.string().trim().max(32).optional().nullable(),
  notes: z.string().trim().max(300).optional().nullable(),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        size: z.string().trim().min(1).max(16),
        color: z.string().trim().min(1).max(40),
        qty: z.number().int().min(1).max(10),
      })
    )
    .min(1)
    .max(25),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const orderNumber = searchParams.get("orderNumber")?.trim() || "";
    const phone = searchParams.get("phone")?.trim() || "";

    // Public order tracking: requires BOTH orderNumber AND matching phone (anti-IDOR)
    if (orderNumber || phone) {
      const ip = getClientIp(req);
      const rl = checkRateLimit(`order-track:${ip}`, 15, 10 * 60 * 1000);
      if (!rl.allowed) {
        return NextResponse.json(
          { error: "Too many tracking requests. Please wait a few minutes." },
          {
            status: 429,
            headers: { "Retry-After": String(rl.retryAfterSec) },
          }
        );
      }

      if (!orderNumber || !phone) {
        return NextResponse.json(
          {
            error:
              "Please enter both your Order Number (PF-2026-XXXXXX) and the mobile number used at checkout.",
          },
          { status: 400 }
        );
      }

      const order = getOrderByNumber(orderNumber);
      if (!order || !phonesMatchConstantTime(order.phone, phone)) {
        return NextResponse.json(
          {
            error:
              "Order not found. Double-check both your order number and checkout mobile number.",
          },
          { status: 404 }
        );
      }

      return NextResponse.json({
        orders: [toPublicOrder(order, { includeFullDelivery: false })],
      });
    }

    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json({ orders: getAllOrders() });
  } catch (err) {
    console.error("GET /api/orders error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Unable to look up orders right now." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`order-create:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many checkout attempts. Please wait a few minutes and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }

  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required checkout fields accurately." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const phoneDigits = data.phone.replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      return NextResponse.json(
        { error: "Please enter a valid Pakistani mobile number (e.g. 03XX-XXXXXXX)." },
        { status: 400 }
      );
    }

    if (
      data.paymentMethod !== "cod" &&
      (!data.paymentReference || data.paymentReference.trim().length < 4)
    ) {
      return NextResponse.json(
        { error: "Please enter your JazzCash / EasyPaisa TID or Bank Transfer Reference." },
        { status: 400 }
      );
    }

    const db = getDb();
    const productCache = new Map<number, Product>();
    const requestedByProductSize = new Map<string, number>();

    // First pass: load products, validate sizes & colors, aggregate total qty per (productId, size)
    for (const item of data.items) {
      let product = productCache.get(item.productId);
      if (!product) {
        const row = db.prepare("SELECT * FROM products WHERE id = ?").get(item.productId);
        if (!row) {
          return NextResponse.json(
            { error: "One of the items in your bag is no longer available." },
            { status: 400 }
          );
        }
        product = mapProductRow(row);
        productCache.set(item.productId, product);
      }

      if (!product.sizes.includes(item.size)) {
        return NextResponse.json(
          { error: `Invalid size selected for ${product.name}.` },
          { status: 400 }
        );
      }

      const key = `${product.id}::${item.size}`;
      requestedByProductSize.set(key, (requestedByProductSize.get(key) ?? 0) + item.qty);
    }

    // Verify aggregated stock before creating order (prevents duplicate-line stock bypass)
    const updatedStocks = new Map<number, Record<string, number>>();
    for (const [key, totalQty] of requestedByProductSize.entries()) {
      const [idStr, size] = key.split("::");
      const productId = Number(idStr);
      const product = productCache.get(productId)!;
      const available = product.stock[size] ?? 0;
      if (available < totalQty) {
        return NextResponse.json(
          { error: `Only ${available} left in size ${size} for ${product.name}.` },
          { status: 400 }
        );
      }
      const nextStock = updatedStocks.get(productId) ?? { ...product.stock };
      nextStock[size] = Math.max(0, available - totalQty);
      updatedStocks.set(productId, nextStock);
    }

    // Server-authoritative pricing calculation strictly from DB rows
    const resolvedItems: OrderItem[] = [];
    let subtotalPkr = 0;
    let supplierCostPkr = 0;

    for (const item of data.items) {
      const product = productCache.get(item.productId)!;
      const matchedColor =
        product.colors.find((c) => c.name.toLowerCase() === item.color.toLowerCase())?.name ??
        product.colors[0]?.name ??
        "Default";

      resolvedItems.push({
        productId: product.id,
        sku: product.sku,
        slug: product.slug,
        name: product.name,
        image: product.images[0] || "/images/prod-graphic-tee.jpg",
        size: item.size,
        color: matchedColor,
        qty: item.qty,
        unitPricePkr: product.price_pkr,
        landedCostPkr: product.landed_cost_pkr,
        sourceUrl: product.source_url,
        dropshipSearchUrl: product.dropship_search_url,
        supplierName: product.supplier_name,
      });

      subtotalPkr += product.price_pkr * item.qty;
      supplierCostPkr += product.landed_cost_pkr * item.qty;
    }

    let appliedCode: string | null = null;
    let discountPkr = 0;
    if (data.discountCode && data.discountCode.trim()) {
      const discount = getDiscountByCode(data.discountCode);
      if (discount && subtotalPkr >= discount.min_order_pkr) {
        if (!(discount.code === "PREPAID200" && data.paymentMethod === "cod")) {
          appliedCode = discount.code;
          discountPkr =
            discount.type === "percent"
              ? Math.round((subtotalPkr * Math.min(50, Math.max(0, discount.value))) / 100)
              : Math.min(subtotalPkr, Math.max(0, discount.value));
        }
      }
    }

    const afterDiscount = Math.max(0, subtotalPkr - discountPkr);
    const shippingPkr =
      afterDiscount >= BRAND.freeShippingThreshold ? 0 : BRAND.standardShippingPkr;
    const totalPkr = afterDiscount + shippingPkr;
    const netProfitPkr = totalPkr - supplierCostPkr;

    const cityInfo = getCityInfo(data.city);
    const orderNumber = generateSecureOrderNumber(db);

    const safeName = stripHtmlTags(data.customerName);
    const safeAddress = stripHtmlTags(data.address);
    const safeCity = stripHtmlTags(data.city);
    const safeNotes = data.notes ? stripHtmlTags(data.notes) : null;
    const safeRef = data.paymentReference ? stripHtmlTags(data.paymentReference) : null;

    db.exec("BEGIN");
    try {
      for (const [productId, newStock] of updatedStocks.entries()) {
        db.prepare("UPDATE products SET stock_json = ? WHERE id = ?").run(
          JSON.stringify(newStock),
          productId
        );
      }

      if (appliedCode) {
        db.prepare("UPDATE discount_codes SET uses_count = uses_count + 1 WHERE code = ?").run(
          appliedCode
        );
      }

      const insertRes = db
        .prepare(
          `INSERT INTO orders (
            order_number, customer_name, phone, email, city, address,
            payment_method, payment_reference, subtotal_pkr, discount_code,
            discount_pkr, shipping_pkr, total_pkr, supplier_cost_pkr, net_profit_pkr,
            courier, china_order_id, tracking_code, status, items_json, notes
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, 'pending', ?, ?)`
        )
        .run(
          orderNumber,
          safeName,
          data.phone.trim(),
          (data.email || "").trim(),
          safeCity,
          safeAddress,
          data.paymentMethod,
          safeRef,
          subtotalPkr,
          appliedCode,
          discountPkr,
          shippingPkr,
          totalPkr,
          supplierCostPkr,
          netProfitPkr,
          cityInfo.courier,
          JSON.stringify(resolvedItems),
          safeNotes
        );

      db.exec("COMMIT");
      const created = db
        .prepare("SELECT * FROM orders WHERE id = ?")
        .get(Number(insertRes.lastInsertRowid));
      const orderObj = mapOrderRow(created!);
      void Promise.allSettled([
        syncOrderToCloudPostgres(orderObj),
        sendNewOrderNotifications(orderObj),
      ]);

      const res = NextResponse.json(
        { order: toPublicOrder(orderObj, { includeFullDelivery: true }) },
        { status: 201 }
      );
      const receiptToken = createOrderReceiptToken(orderObj.order_number);
      if (receiptToken) {
        res.cookies.set(ORDER_RECEIPT_COOKIE, receiptToken, {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: 60 * 60 * 2, // 2 hours
        });
      }
      return res;
    } catch (txErr) {
      db.exec("ROLLBACK");
      throw txErr;
    }
  } catch (err) {
    console.error("POST /api/orders error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Failed to place order. Please try again." }, { status: 500 });
  }
}
