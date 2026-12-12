import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/auth";
import { BRAND, getCityInfo } from "@/lib/constants";
import {
  getAllOrders,
  getDb,
  getDiscountByCode,
  getOrderByNumber,
  getOrdersByPhone,
  mapOrderRow,
  mapProductRow,
} from "@/lib/db";
import { sendNewOrderNotifications } from "@/lib/notifications";
import { syncOrderToCloudPostgres } from "@/lib/postgres";
import type { OrderItem } from "@/lib/types";

const createOrderSchema = z.object({
  customerName: z.string().min(2).max(100),
  phone: z.string().min(10).max(20),
  email: z.string().email().optional().or(z.literal("")),
  city: z.string().min(2).max(60),
  address: z.string().min(8).max(300),
  paymentMethod: z.enum(["cod", "jazzcash", "easypaisa", "bank_transfer"]),
  paymentReference: z.string().max(80).optional().nullable(),
  discountCode: z.string().max(32).optional().nullable(),
  notes: z.string().max(300).optional().nullable(),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        size: z.string().min(1).max(12),
        color: z.string().min(1).max(40),
        qty: z.number().int().min(1).max(20),
      })
    )
    .min(1),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const orderNumber = searchParams.get("orderNumber");
    const phone = searchParams.get("phone");

    if (orderNumber) {
      const order = getOrderByNumber(orderNumber);
      if (!order) {
        return NextResponse.json(
          { error: "Order not found. Double-check your ALQ order number." },
          { status: 404 }
        );
      }
      return NextResponse.json({ orders: [order] });
    }

    if (phone) {
      const orders = getOrdersByPhone(phone);
      if (orders.length === 0) {
        return NextResponse.json(
          { error: "No orders found for this mobile number." },
          { status: 404 }
        );
      }
      return NextResponse.json({ orders });
    }

    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Founder authentication required" }, { status: 401 });
    }

    return NextResponse.json({ orders: getAllOrders() });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required checkout fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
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
    const resolvedItems: OrderItem[] = [];
    let subtotalPkr = 0;
    let supplierCostPkr = 0;

    const stockUpdates: { productId: number; newStock: Record<string, number> }[] = [];
    for (const item of data.items) {
      const row = db.prepare("SELECT * FROM products WHERE id = ?").get(item.productId);
      if (!row) {
        return NextResponse.json(
          { error: "One of the items in your bag is no longer available." },
          { status: 400 }
        );
      }
      const product = mapProductRow(row);
      const available = product.stock[item.size] ?? 0;
      if (available < item.qty) {
        return NextResponse.json(
          { error: `Only ${available} left in size ${item.size} for ${product.name}.` },
          { status: 400 }
        );
      }

      resolvedItems.push({
        productId: product.id,
        sku: product.sku,
        slug: product.slug,
        name: product.name,
        image: product.images[0] || "/images/prod-graphic-tee.jpg",
        size: item.size,
        color: item.color,
        qty: item.qty,
        unitPricePkr: product.price_pkr,
        landedCostPkr: product.landed_cost_pkr,
        sourceUrl: product.source_url,
        dropshipSearchUrl: product.dropship_search_url,
        supplierName: product.supplier_name,
      });

      subtotalPkr += product.price_pkr * item.qty;
      supplierCostPkr += product.landed_cost_pkr * item.qty;
      stockUpdates.push({
        productId: product.id,
        newStock: { ...product.stock, [item.size]: Math.max(0, available - item.qty) },
      });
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
              ? Math.round((subtotalPkr * discount.value) / 100)
              : Math.min(subtotalPkr, discount.value);
        }
      }
    }

    const afterDiscount = Math.max(0, subtotalPkr - discountPkr);
    const shippingPkr =
      afterDiscount >= BRAND.freeShippingThreshold ? 0 : BRAND.standardShippingPkr;
    const totalPkr = afterDiscount + shippingPkr;
    const netProfitPkr = totalPkr - supplierCostPkr;

    const cityInfo = getCityInfo(data.city);
    const orderCountRow = db.prepare("SELECT COUNT(*) as c FROM orders").get();
    const nextSeq = 1001 + Number(orderCountRow?.c ?? 0);
    const orderNumber = `ALQ-2026-${nextSeq}`;

    db.exec("BEGIN");
    try {
      for (const upd of stockUpdates) {
        db.prepare("UPDATE products SET stock_json = ? WHERE id = ?").run(
          JSON.stringify(upd.newStock),
          upd.productId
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
          data.customerName.trim(),
          data.phone.trim(),
          (data.email || "").trim(),
          data.city.trim(),
          data.address.trim(),
          data.paymentMethod,
          data.paymentReference ? data.paymentReference.trim() : null,
          subtotalPkr,
          appliedCode,
          discountPkr,
          shippingPkr,
          totalPkr,
          supplierCostPkr,
          netProfitPkr,
          cityInfo.courier,
          JSON.stringify(resolvedItems),
          data.notes ? data.notes.trim() : null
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
      return NextResponse.json({ order: orderObj }, { status: 201 });
    } catch (txErr) {
      db.exec("ROLLBACK");
      throw txErr;
    }
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json({ error: "Failed to place order. Please try again." }, { status: 500 });
  }
}
