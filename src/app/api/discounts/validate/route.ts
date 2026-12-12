import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDiscountByCode } from "@/lib/db";

const schema = z.object({
  code: z.string().min(2).max(32),
  subtotal: z.number().min(0),
  paymentMethod: z.enum(["cod", "jazzcash", "easypaisa", "bank_transfer"]).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid promo code." }, { status: 400 });
    }

    const { code, subtotal, paymentMethod } = parsed.data;
    const discount = getDiscountByCode(code);
    if (!discount) {
      return NextResponse.json({ error: "Promo code not found or expired." }, { status: 404 });
    }

    if (subtotal < discount.min_order_pkr) {
      return NextResponse.json(
        {
          error: `Minimum order of Rs ${discount.min_order_pkr.toLocaleString("en-PK")} required for ${discount.code}.`,
        },
        { status: 400 }
      );
    }

    if (discount.code === "PREPAID200" && paymentMethod === "cod") {
      return NextResponse.json(
        { error: "PREPAID200 applies to JazzCash, EasyPaisa, or Bank Transfer orders." },
        { status: 400 }
      );
    }

    const discountPkr =
      discount.type === "percent"
        ? Math.round((subtotal * discount.value) / 100)
        : Math.min(subtotal, discount.value);

    return NextResponse.json({
      valid: true,
      code: discount.code,
      discountPkr,
      description: discount.description,
    });
  } catch (err) {
    console.error("POST /api/discounts/validate error:", err);
    return NextResponse.json({ error: "Unable to validate code" }, { status: 500 });
  }
}
