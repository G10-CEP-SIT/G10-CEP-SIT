import crypto from "node:crypto";
import { Redis } from "@upstash/redis";
import { get as blobGet, put as blobPut } from "@vercel/blob";
import {
  DEFAULT_FAMILY_PROFILE,
  DEFAULT_SUPPLY_ITEMS,
  getKitSupplyMeta,
  getLockerById,
  NASU_MEAL_KITS,
  type FamilyProfile,
  type Locale,
  type SupplyItem,
  type SupplyStockLevel,
} from "@/data/nasu-catalog";

export interface VoteEntry {
  role: string;
  at: string;
}

export interface VoteRoom {
  id: string;
  title: string;
  locale: Locale;
  kitIds: string[];
  votes: Record<string, VoteEntry[]>;
  createdAt: string;
}

export type OrderStatus =
  | "received"
  | "collected"
  | "packing"
  | "dispatched"
  | "in_locker";

export interface MealKitOrder {
  id: string;
  orderCode: string;
  roomId?: string;
  kitIds: string[];
  customerName: string;
  familyNote: string;
  deliveryDate: string;
  deliverySlot: string;
  address: string;
  lockerId?: string;
  lockerName?: string;
  lockerBoxCode?: string;
  lockerPin?: string;
  wasteSavedG?: number;
  subtotalJpy: number;
  chilledFeeJpy: number;
  totalJpy: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SystemNotification {
  id: string;
  type: "order_new" | "order_status" | "vote_created";
  orderId?: string;
  orderCode?: string;
  titleEn: string;
  titleJa: string;
  bodyEn: string;
  bodyJa: string;
  farms: string[];
  read: boolean;
  createdAt: string;
}

interface AppState {
  family: FamilyProfile;
  supply: SupplyItem[];
  rooms: Record<string, VoteRoom>;
  orders: MealKitOrder[];
  notifications: SystemNotification[];
  orderSeq: number;
}

const STATE_KEY = "nasu:app:state:v1";
const BLOB_PATH = "nasu-state/app-state.json";

function createInitialState(): AppState {
  const now = new Date().toISOString();
  const demoRoomId = "nasu-demo";
  return {
    family: structuredClone(DEFAULT_FAMILY_PROFILE),
    supply: structuredClone(DEFAULT_SUPPLY_ITEMS),
    rooms: {
      [demoRoomId]: {
        id: demoRoomId,
        title: "This Week's Nasu Family Table / 今週の那須ファミリー献立",
        locale: "en",
        kitIds: [
          "leek-milk-gratin",
          "asparagus-pork-rolls",
          "tomato-shiitake-curry",
          "leek-teriyaki-bowl",
        ],
        votes: {
          "leek-milk-gratin": [{ role: "Mom", at: now }],
          "asparagus-pork-rolls": [{ role: "Kid 1", at: now }],
          "tomato-shiitake-curry": [],
          "leek-teriyaki-bowl": [],
        },
        createdAt: now,
      },
    },
    orders: [],
    notifications: [],
    orderSeq: 41,
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __nasuMemoryStore: AppState | undefined;
}

function getStorageMode(): "upstash" | "blob" | "memory" {
  if (
    process.env.UPSTASH_REDIS_REST_URL &&
    process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    return "upstash";
  }
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    return "blob";
  }
  return "memory";
}

function getRedis(): Redis {
  return Redis.fromEnv();
}

// shortcut: single-document JSON state; move to normalized Redis hashes/SQL rows when concurrent orders scale beyond prototype demo load.
async function loadState(): Promise<AppState> {
  const mode = getStorageMode();

  if (mode === "upstash") {
    try {
      const saved = await getRedis().get<AppState>(STATE_KEY);
      if (saved && saved.rooms) {
        if (!saved.family) saved.family = structuredClone(DEFAULT_FAMILY_PROFILE);
        if (!saved.supply) saved.supply = structuredClone(DEFAULT_SUPPLY_ITEMS);
        return saved;
      }
      const fresh = createInitialState();
      await getRedis().set(STATE_KEY, fresh);
      return fresh;
    } catch {
      // Fallback to memory below
    }
  }

  if (mode === "blob") {
    try {
      const res = await blobGet(BLOB_PATH, {
        access: "private",
        useCache: false,
      });
      if (res && res.statusCode === 200 && res.stream) {
        const text = await new Response(res.stream).text();
        const parsed = JSON.parse(text) as AppState;
        if (parsed && parsed.rooms) {
          if (!parsed.family) parsed.family = structuredClone(DEFAULT_FAMILY_PROFILE);
          if (!parsed.supply) parsed.supply = structuredClone(DEFAULT_SUPPLY_ITEMS);
          globalThis.__nasuMemoryStore = parsed;
          return parsed;
        }
      }
    } catch {
      // First boot or private/public fallback
    }
  }

  if (!globalThis.__nasuMemoryStore) {
    globalThis.__nasuMemoryStore = createInitialState();
  }
  return globalThis.__nasuMemoryStore;
}

async function saveState(state: AppState): Promise<void> {
  globalThis.__nasuMemoryStore = state;
  const mode = getStorageMode();

  if (mode === "upstash") {
    try {
      await getRedis().set(STATE_KEY, state);
      return;
    } catch {
      return;
    }
  }

  if (mode === "blob") {
    try {
      await blobPut(BLOB_PATH, JSON.stringify(state), {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json",
      });
    } catch {
      // Keep memory copy if blob transiently errors
    }
  }
}

function randomShortId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().replace(/-/g, "").slice(0, 6)}`;
}

export async function createVoteRoom(input: {
  title?: string;
  locale: Locale;
  kitIds: string[];
}): Promise<VoteRoom> {
  const state = await loadState();
  const validIds = new Set(NASU_MEAL_KITS.map((k) => k.id));
  const filtered = Array.from(new Set(input.kitIds.filter((id) => validIds.has(id))));
  const finalKitIds =
    filtered.length >= 2
      ? filtered.slice(0, 6)
      : [
          "leek-milk-gratin",
          "asparagus-pork-rolls",
          "tomato-shiitake-curry",
          "leek-teriyaki-bowl",
        ];

  const id = randomShortId("vote");
  const votes: Record<string, VoteEntry[]> = {};
  for (const kid of finalKitIds) votes[kid] = [];

  const room: VoteRoom = {
    id,
    title:
      input.title?.trim() ||
      (input.locale === "ja"
        ? "今週の那須ファミリー投票"
        : "Weekly Nasu Family Vote"),
    locale: input.locale,
    kitIds: finalKitIds,
    votes,
    createdAt: new Date().toISOString(),
  };

  state.rooms[id] = room;
  await saveState(state);
  return room;
}

export async function getVoteRoom(roomId: string): Promise<VoteRoom | null> {
  const state = await loadState();
  return state.rooms[roomId] ?? null;
}

export async function castVote(params: {
  roomId: string;
  kitId: string;
  role: string;
}): Promise<VoteRoom | null> {
  const state = await loadState();
  const room = state.rooms[params.roomId];
  if (!room || !room.kitIds.includes(params.kitId)) return null;

  const cleanRole = params.role.trim().slice(0, 20) || "Guest";
  const bucket = room.votes[params.kitId] ?? [];

  // Toggle vote for the same role on the same dish so users can tap cleanly
  const existingIdx = bucket.findIndex((v) => v.role === cleanRole);
  if (existingIdx >= 0) {
    bucket.splice(existingIdx, 1);
  } else {
    bucket.push({ role: cleanRole, at: new Date().toISOString() });
  }

  room.votes[params.kitId] = bucket;
  state.rooms[params.roomId] = room;
  await saveState(state);
  return room;
}

export async function getFamilyProfile(): Promise<FamilyProfile> {
  const state = await loadState();
  return state.family;
}

export async function saveFamilyProfile(
  profile: Omit<FamilyProfile, "updatedAt">
): Promise<FamilyProfile> {
  const state = await loadState();
  const next: FamilyProfile = {
    familyName: profile.familyName.trim() || DEFAULT_FAMILY_PROFILE.familyName,
    budgetJpy: Math.max(800, Math.min(20_000, Math.round(profile.budgetJpy))),
    members: profile.members.slice(0, 8),
    updatedAt: new Date().toISOString(),
  };
  state.family = next;
  await saveState(state);
  return next;
}

export async function getSupplyItems(): Promise<SupplyItem[]> {
  const state = await loadState();
  return state.supply;
}

export async function setSupplyStock(
  itemId: string,
  stock: SupplyStockLevel
): Promise<SupplyItem[] | null> {
  const state = await loadState();
  const target = state.supply.find((s) => s.id === itemId);
  if (!target) return null;
  target.stock = stock;
  await saveState(state);
  return state.supply;
}

export async function createMealKitOrder(input: {
  roomId?: string;
  kitIds: string[];
  customerName: string;
  familyNote: string;
  deliveryDate: string;
  deliverySlot: string;
  address?: string;
  lockerId?: string;
}): Promise<{ order: MealKitOrder; notification: SystemNotification }> {
  const state = await loadState();
  const kits = input.kitIds
    .map((id) => NASU_MEAL_KITS.find((k) => k.id === id))
    .filter((k): k is (typeof NASU_MEAL_KITS)[number] => Boolean(k));

  const chosenKits = kits.length > 0 ? kits : [NASU_MEAL_KITS[0]];
  const subtotalJpy = chosenKits.reduce((sum, k) => sum + k.priceJpy, 0);
  const locker = input.lockerId ? getLockerById(input.lockerId) : undefined;
  const chilledFeeJpy = locker ? 0 : 650;
  const totalJpy = subtotalJpy + chilledFeeJpy;
  const wasteSavedG = chosenKits.reduce(
    (sum, k) => sum + getKitSupplyMeta(k.id).wasteSavedG,
    0
  );

  state.orderSeq += 1;
  const orderCode = `NASU-${String(state.orderSeq).padStart(4, "0")}`;
  const now = new Date().toISOString();

  const order: MealKitOrder = {
    id: randomShortId("ord"),
    orderCode,
    roomId: input.roomId,
    kitIds: chosenKits.map((k) => k.id),
    customerName: input.customerName.trim() || state.family.familyName,
    familyNote: input.familyNote.trim(),
    deliveryDate: input.deliveryDate,
    deliverySlot: input.deliverySlot,
    address: locker ? locker.name.en : input.address?.trim() || "Tokyo, Japan",
    lockerId: locker?.id,
    lockerName: locker?.name.en,
    wasteSavedG,
    subtotalJpy,
    chilledFeeJpy,
    totalJpy,
    status: "received",
    createdAt: now,
    updatedAt: now,
  };

  const farmSet = new Set<string>();
  chosenKits.forEach((k) => k.farmIds.forEach((f) => farmSet.add(f)));

  const dishListEn = chosenKits.map((k) => k.name.en).join(" + ");
  const dishListJa = chosenKits.map((k) => k.name.ja).join("・");

  const notification: SystemNotification = {
    id: randomShortId("ntf"),
    type: "order_new",
    orderId: order.id,
    orderCode: order.orderCode,
    titleEn: `New chilled kit order ${orderCode}`,
    titleJa: `新規チルド注文 ${orderCode}`,
    bodyEn: `${order.customerName} ordered ${dishListEn} (¥${totalJpy.toLocaleString()}) · Delivery ${order.deliveryDate} ${order.deliverySlot}`,
    bodyJa: `${order.customerName}様より注文：${dishListJa}（¥${totalJpy.toLocaleString()}）・配送 ${order.deliveryDate} ${order.deliverySlot}`,
    farms: Array.from(farmSet),
    read: false,
    createdAt: now,
  };

  state.orders = [order, ...state.orders].slice(0, 40);
  state.notifications = [notification, ...state.notifications].slice(0, 50);
  await saveState(state);

  return { order, notification };
}

export async function getOrderById(orderId: string): Promise<MealKitOrder | null> {
  const state = await loadState();
  return state.orders.find((o) => o.id === orderId) ?? null;
}

export async function listOrdersAndNotifications(): Promise<{
  orders: MealKitOrder[];
  notifications: SystemNotification[];
  storageMode: "upstash" | "blob" | "memory";
}> {
  const state = await loadState();
  return {
    orders: state.orders,
    notifications: state.notifications,
    storageMode: getStorageMode(),
  };
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<{ order: MealKitOrder; notification: SystemNotification } | null> {
  const state = await loadState();
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return null;

  const now = new Date().toISOString();
  order.status = status;
  order.updatedAt = now;

  // Auto-generate a 6-digit pickup PIN & locker box code once loaded into a refrigerated locker
  if (status === "in_locker" && !order.lockerPin) {
    order.lockerPin = String(crypto.randomInt(100000, 999999));
    order.lockerBoxCode = `B-${String(crypto.randomInt(1, 24)).padStart(2, "0")}`;
  }

  const labelMap: Record<OrderStatus, { en: string; ja: string }> = {
    received: { en: "Order received", ja: "注文受付" },
    collected: {
      en: "Ingredients collected from farmers & supermarkets",
      ja: "農家・スーパーから食材回収済",
    },
    packing: { en: "Same-day factory prep & packing", ja: "当日工場で小分け調理準備中" },
    dispatched: { en: "Chilled courier dispatched", ja: "冷蔵便で配送中" },
    in_locker: {
      en: `Ready in refrigerated locker ${order.lockerBoxCode ?? ""} (PIN ${order.lockerPin ?? ""})`,
      ja: `冷蔵ロッカー ${order.lockerBoxCode ?? ""} へ配達完了（暗証番号 ${order.lockerPin ?? ""}）`,
    },
  };

  const statusLabelEn = labelMap[status].en;
  const statusLabelJa = labelMap[status].ja;

  const notification: SystemNotification = {
    id: randomShortId("ntf"),
    type: "order_status",
    orderId: order.id,
    orderCode: order.orderCode,
    titleEn: `${order.orderCode} · ${statusLabelEn}`,
    titleJa: `${order.orderCode}・${statusLabelJa}`,
    bodyEn: `${order.customerName}'s Nasu meal kit moved to: ${statusLabelEn}.`,
    bodyJa: `${order.customerName}様のキットが「${statusLabelJa}」に更新されました。`,
    farms: [],
    read: false,
    createdAt: now,
  };

  state.notifications = [notification, ...state.notifications].slice(0, 50);
  await saveState(state);
  return { order, notification };
}

export async function markAllNotificationsRead(): Promise<void> {
  const state = await loadState();
  state.notifications = state.notifications.map((n) => ({ ...n, read: true }));
  await saveState(state);
}
