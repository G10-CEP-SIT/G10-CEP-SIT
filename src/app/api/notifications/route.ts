import { NextResponse } from "next/server";
import {
  listOrdersAndNotifications,
  markAllNotificationsRead,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await listOrdersAndNotifications();
  const unreadCount = data.notifications.filter((n) => !n.read).length;
  return NextResponse.json({
    ok: true,
    notifications: data.notifications,
    unreadCount,
    orderCount: data.orders.length,
    storageMode: data.storageMode,
  });
}

export async function POST() {
  await markAllNotificationsRead();
  return NextResponse.json({ ok: true });
}
