import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSupplyItems, setSupplyStock } from "@/lib/store";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  itemId: z.string().min(1).max(64),
  stock: z.enum(["in_stock", "low", "sold_out"]),
});

export async function GET() {
  const items = await getSupplyItems();
  const activeItems = items.filter((item) => item.stock !== "sold_out");
  return NextResponse.json({ ok: true, items, activeItems });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Invalid supply stock update." },
        { status: 400 }
      );
    }

    const items = await setSupplyStock(parsed.data.itemId, parsed.data.stock);
    if (!items) {
      return NextResponse.json(
        { ok: false, message: "Supply item not found." },
        { status: 404 }
      );
    }

    const activeItems = items.filter((item) => item.stock !== "sold_out");
    return NextResponse.json({ ok: true, items, activeItems });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message: err instanceof Error ? err.message : "Could not update supply",
      },
      { status: 500 }
    );
  }
}
