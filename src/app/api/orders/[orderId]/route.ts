import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getOrderById, updateOrderStatus } from "@/lib/store";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  status: z.enum([
    "received",
    "collected",
    "packing",
    "dispatched",
    "delivered",
    "in_locker",
    "ready_pickup",
  ]),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await context.params;
  const order = await getOrderById(orderId);
  if (!order) {
    return NextResponse.json(
      { ok: false, message: "Order not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, order });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await context.params;
  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Invalid status value." },
        { status: 400 }
      );
    }

    const updated = await updateOrderStatus(orderId, parsed.data.status);
    if (!updated) {
      return NextResponse.json(
        { ok: false, message: "Order not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, ...updated });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message: err instanceof Error ? err.message : "Could not update order",
      },
      { status: 500 }
    );
  }
}
