import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createMealKitOrder,
  listOrdersAndNotifications,
} from "@/lib/store";

export const dynamic = "force-dynamic";

const orderSchema = z.object({
  roomId: z.string().optional(),
  kitIds: z.array(z.string()).min(1).max(6),
  customerName: z.string().min(1).max(80),
  familyNote: z.string().max(240).optional().default(""),
  deliveryDate: z.string().min(4).max(32),
  deliverySlot: z.string().min(2).max(40),
  fulfillmentType: z.enum(["delivery", "locker", "takeaway"]).optional(),
  fulfillmentMethod: z.enum(["delivery", "locker", "takeaway"]).optional(),
  address: z.string().max(200).optional(),
  deliveryInstruction: z.string().max(120).optional(),
  lockerId: z.string().max(64).optional(),
  takeawayCounterId: z.string().max(64).optional(),
  supermarketId: z.string().max(64).optional(),
});

export async function GET() {
  const data = await listOrdersAndNotifications();
  return NextResponse.json({ ok: true, ...data });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Invalid order details." },
        { status: 400 }
      );
    }

    const result = await createMealKitOrder(parsed.data);
    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message: err instanceof Error ? err.message : "Could not save order",
      },
      { status: 500 }
    );
  }
}
