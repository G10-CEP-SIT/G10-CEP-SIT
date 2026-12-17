import crypto from "node:crypto";
import { Redis } from "@upstash/redis";
import { get as blobGet, put as blobPut } from "@vercel/blob";
import {
  calcFulfillmentFeeJpy,
  DEFAULT_FAMILY_PROFILE,
  DEFAULT_SUPPLY_ITEMS,
  getKitSupplyMeta,
  getLockerById,
  getTakeawayCounterById,
  LOCKER_LOCATIONS,
  NASU_MEAL_KITS,
  resolveFulfillmentType,
  TAKEAWAY_COUNTERS,
  type FamilyProfile,
  type FulfillmentType,
  type Locale,
  type MealFeedback,
  type SupplyItem,
  type SupplyStockLevel,
  type TasteFeedbackTag,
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
  | "delivered"
  | "in_locker"
  | "ready_pickup";

export interface MealKitOrder {
  id: string;
  orderCode: string;
  roomId?: string;
  kitIds: string[];
  customerName: string;
  familyNote: string;
  deliveryDate: string;
  deliverySlot: string;
  fulfillmentType?: FulfillmentType;
  fulfillmentMethod?: FulfillmentType;
  address: string;
  deliveryInstruction?: string;
  lockerId?: string;
  lockerName?: string;
  takeawayCounterId?: string;
  takeawayCounterName?: string;
  supermarketId?: string;
  supermarketName?: string;
  lockerBoxCode?: string;
  lockerPin?: string;
  pickupCode?: string;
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
  families: Record<string, FamilyProfile>;
  supply: SupplyItem[];
  rooms: Record<string, VoteRoom>;
  orders: MealKitOrder[];
  notifications: SystemNotification[];
  feedbacks: MealFeedback[];
  orderSeq: number;
}

const STATE_KEY = "nasu:app:state:v1";
const BLOB_PATH = "nasu-state/app-state.json";

function createInitialState(): AppState {
  const now = new Date().toISOString();
  const demoRoomId = "nasu-demo";
  const defaultFam = structuredClone(DEFAULT_FAMILY_PROFILE);
  return {
    family: defaultFam,
    families: { [defaultFam.id]: defaultFam },
    supply: structuredClone(DEFAULT_SUPPLY_ITEMS),
    rooms: {
      [demoRoomId]: {
        id: demoRoomId,
        title: "This Week's Omiya Family Table / 今週の大宮ファミリー献立",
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
    feedbacks: [],
    orderSeq: 41,
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __nasuMemoryStore: AppState | undefined;
}

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
}

function getStorageMode(): "upstash" | "blob" | "memory" {
  if (getRedisConfig()) {
    return "upstash";
  }
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    return "blob";
  }
  return "memory";
}

function getRedis(): Redis {
  const cfg = getRedisConfig();
  if (!cfg) throw new Error("Redis env not configured");
  return new Redis({ url: cfg.url, token: cfg.token });
}

function ensureStateDefaults(state: AppState): AppState {
  if (!state.family) state.family = structuredClone(DEFAULT_FAMILY_PROFILE);
  if (!state.families) {
    state.families = { [state.family.id]: state.family };
  }
  if (!state.supply) state.supply = structuredClone(DEFAULT_SUPPLY_ITEMS);
  if (!state.feedbacks) state.feedbacks = [];
  return state;
}

// shortcut: single-document JSON state; move to normalized Redis hashes/SQL rows when concurrent orders scale beyond prototype demo load.
async function loadState(): Promise<AppState> {
  const mode = getStorageMode();

  if (mode === "upstash") {
    try {
      const saved = await getRedis().get<AppState>(STATE_KEY);
      if (saved && saved.rooms) return ensureStateDefaults(saved);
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
          globalThis.__nasuMemoryStore = ensureStateDefaults(parsed);
          return globalThis.__nasuMemoryStore;
        }
      }
    } catch {
      // First boot or private/public fallback
    }
  }

  if (!globalThis.__nasuMemoryStore) {
    globalThis.__nasuMemoryStore = createInitialState();
  }
  return ensureStateDefaults(globalThis.__nasuMemoryStore);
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

function normalizeRoomKitIds(kitIds?: string[]): string[] {
  const validIds = new Set(NASU_MEAL_KITS.map((k) => k.id));
  const filtered = Array.from(
    new Set((kitIds ?? []).filter((id) => validIds.has(id)))
  );
  return filtered.length >= 2
    ? filtered.slice(0, 6)
    : [
        "leek-milk-gratin",
        "asparagus-pork-rolls",
        "tomato-shiitake-curry",
        "leek-teriyaki-bowl",
      ];
}

function buildVoteRoomObject(
  id: string,
  input: { title?: string; locale?: Locale; kitIds?: string[] }
): VoteRoom {
  const finalKitIds = normalizeRoomKitIds(input.kitIds);
  const votes: Record<string, VoteEntry[]> = {};
  for (const kid of finalKitIds) votes[kid] = [];
  const locale = input.locale ?? "en";

  return {
    id,
    title:
      input.title?.trim() ||
      (locale === "ja"
        ? "今週の那須ファミリー投票"
        : "Weekly Family Dinner Vote"),
    locale,
    kitIds: finalKitIds,
    votes,
    createdAt: new Date().toISOString(),
  };
}

export async function createVoteRoom(input: {
  title?: string;
  locale: Locale;
  kitIds: string[];
}): Promise<VoteRoom> {
  const state = await loadState();
  const id = randomShortId("vote");
  const room = buildVoteRoomObject(id, input);

  state.rooms[id] = room;
  await saveState(state);
  return room;
}

export async function getVoteRoom(
  roomId: string,
  recovery?: { kitIds?: string[]; title?: string }
): Promise<VoteRoom | null> {
  const state = await loadState();
  if (state.rooms[roomId]) return state.rooms[roomId];

  // Auto-recover dynamically created vote rooms on cold serverless instances
  if (roomId.startsWith("vote-") || (recovery?.kitIds && recovery.kitIds.length > 0)) {
    const recovered = buildVoteRoomObject(roomId, {
      kitIds: recovery?.kitIds,
      title: recovery?.title,
    });
    state.rooms[roomId] = recovered;
    await saveState(state);
    return recovered;
  }

  return null;
}

export async function castVote(params: {
  roomId: string;
  kitId: string;
  role: string;
  kitIds?: string[];
  title?: string;
}): Promise<VoteRoom | null> {
  const state = await loadState();
  let room = state.rooms[params.roomId];
  if (!room && params.roomId.startsWith("vote-")) {
    room = buildVoteRoomObject(params.roomId, {
      kitIds: params.kitIds,
      title: params.title,
    });
    state.rooms[params.roomId] = room;
  }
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

function buildInviteCode(familyName: string): string {
  const prefix =
    familyName
      .replace(/[^A-Za-z]/g, "")
      .toUpperCase()
      .slice(0, 6) || "NASU";
  const num = crypto.randomInt(10, 99);
  return `${prefix}-${num}`;
}

function findFamily(state: AppState, familyIdOrCode?: string): FamilyProfile {
  if (!familyIdOrCode) return state.family;
  const q = familyIdOrCode.trim();
  if (state.families[q]) return state.families[q];
  const byCode = Object.values(state.families).find(
    (f) => f.inviteCode.toUpperCase() === q.toUpperCase()
  );
  return byCode ?? state.family;
}

export async function getFamilyProfile(
  familyIdOrCode?: string
): Promise<FamilyProfile> {
  const state = await loadState();
  return findFamily(state, familyIdOrCode);
}

export async function createFamilyGroup(input: {
  familyName: string;
  budgetJpy: number;
  founder: Omit<FamilyProfile["members"][number], "id">;
}): Promise<{ family: FamilyProfile; memberId: string }> {
  const state = await loadState();
  const id = randomShortId("fam");
  const memberId = randomShortId("mem");
  const cleanName = input.familyName.trim() || "My Nasu Family";

  const family: FamilyProfile = {
    id,
    inviteCode: buildInviteCode(cleanName),
    familyName: cleanName,
    budgetJpy: Math.max(800, Math.min(20_000, Math.round(input.budgetJpy))),
    members: [{ id: memberId, ...input.founder }],
    updatedAt: new Date().toISOString(),
  };

  state.families[id] = family;
  state.family = family;
  await saveState(state);
  return { family, memberId };
}

export async function joinFamilyGroup(input: {
  inviteCode: string;
  member: Omit<FamilyProfile["members"][number], "id">;
}): Promise<{ family: FamilyProfile; memberId: string } | null> {
  const state = await loadState();
  const code = input.inviteCode.trim().toUpperCase();
  const target = Object.values(state.families).find(
    (f) => f.inviteCode.toUpperCase() === code || f.id === input.inviteCode.trim()
  );
  if (!target) return null;

  const existing = target.members.find(
    (m) => m.name.toLowerCase() === input.member.name.trim().toLowerCase()
  );
  const memberId = existing ? existing.id : randomShortId("mem");
  const nextMember = { id: memberId, ...input.member };

  if (existing) {
    target.members = target.members.map((m) =>
      m.id === memberId ? nextMember : m
    );
  } else {
    target.members = [...target.members, nextMember].slice(0, 8);
  }

  target.updatedAt = new Date().toISOString();
  state.families[target.id] = target;
  state.family = target;
  await saveState(state);
  return { family: target, memberId };
}

export async function upsertFamilyMember(
  familyId: string,
  member: Omit<FamilyProfile["members"][number], "id"> & { id?: string }
): Promise<FamilyProfile> {
  const state = await loadState();
  const target = findFamily(state, familyId);
  const memberId = member.id || randomShortId("mem");
  const nextMember = { ...member, id: memberId };

  const exists = target.members.some((m) => m.id === memberId);
  target.members = exists
    ? target.members.map((m) => (m.id === memberId ? nextMember : m))
    : [...target.members, nextMember].slice(0, 8);
  target.updatedAt = new Date().toISOString();

  state.families[target.id] = target;
  if (state.family.id === target.id) state.family = target;
  await saveState(state);
  return target;
}

export async function removeFamilyMember(
  familyId: string,
  memberId: string
): Promise<FamilyProfile> {
  const state = await loadState();
  const target = findFamily(state, familyId);
  if (target.members.length > 1) {
    target.members = target.members.filter((m) => m.id !== memberId);
    target.updatedAt = new Date().toISOString();
    state.families[target.id] = target;
    if (state.family.id === target.id) state.family = target;
    await saveState(state);
  }
  return target;
}

export async function updateFamilyBudget(
  familyId: string,
  budgetJpy: number
): Promise<FamilyProfile> {
  const state = await loadState();
  const target = findFamily(state, familyId);
  target.budgetJpy = Math.max(800, Math.min(20_000, Math.round(budgetJpy)));
  target.updatedAt = new Date().toISOString();
  state.families[target.id] = target;
  if (state.family.id === target.id) state.family = target;
  await saveState(state);
  return target;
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
  fulfillmentType?: FulfillmentType;
  fulfillmentMethod?: FulfillmentType;
  address?: string;
  deliveryInstruction?: string;
  lockerId?: string;
  takeawayCounterId?: string;
  supermarketId?: string;
}): Promise<{ order: MealKitOrder; notification: SystemNotification }> {
  const state = await loadState();
  const kits = input.kitIds
    .map((id) => NASU_MEAL_KITS.find((k) => k.id === id))
    .filter((k): k is (typeof NASU_MEAL_KITS)[number] => Boolean(k));

  const chosenKits = kits.length > 0 ? kits : [NASU_MEAL_KITS[0]];
  const subtotalJpy = chosenKits.reduce((sum, k) => sum + k.priceJpy, 0);
  const fulfillmentType = resolveFulfillmentType(input);
  const locker =
    fulfillmentType === "locker"
      ? getLockerById(input.lockerId || LOCKER_LOCATIONS[0].id) ?? LOCKER_LOCATIONS[0]
      : undefined;
  const counterId = input.takeawayCounterId ?? input.supermarketId;
  const counter =
    fulfillmentType === "takeaway"
      ? getTakeawayCounterById(counterId || TAKEAWAY_COUNTERS[0].id) ??
      TAKEAWAY_COUNTERS[0]
      : undefined;
  const chilledFeeJpy = calcFulfillmentFeeJpy(fulfillmentType);
  const totalJpy = subtotalJpy + chilledFeeJpy;
  const wasteSavedG = chosenKits.reduce(
    (sum, k) => sum + getKitSupplyMeta(k.id).wasteSavedG,
    0
  );

  state.orderSeq += 1;
  const orderCode = `OMY-${String(state.orderSeq).padStart(4, "0")}`;
  const now = new Date().toISOString();

  const destinationEn = locker
    ? locker.name.en
    : counter
      ? counter.name.en
      : input.address?.trim() || "Fukasaku 307, Minuma-ku, Saitama";
  const destinationJa = locker
    ? locker.name.ja
    : counter
      ? counter.name.ja
      : input.address?.trim() || "さいたま市見沼区深作307";

  const order: MealKitOrder = {
    id: randomShortId("ord"),
    orderCode,
    roomId: input.roomId,
    kitIds: chosenKits.map((k) => k.id),
    customerName: input.customerName.trim() || state.family.familyName,
    familyNote: input.familyNote.trim(),
    deliveryDate: input.deliveryDate,
    deliverySlot: input.deliverySlot,
    fulfillmentType,
    fulfillmentMethod: fulfillmentType,
    address: destinationEn,
    deliveryInstruction:
      fulfillmentType === "delivery"
        ? input.deliveryInstruction?.trim() || undefined
        : undefined,
    lockerId: locker?.id,
    lockerName: locker?.name.en,
    takeawayCounterId: counter?.id,
    takeawayCounterName: counter?.name.en,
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

  const modeEn =
    fulfillmentType === "locker"
      ? `Locker pickup · ${destinationEn}`
      : fulfillmentType === "takeaway"
        ? `Supermarket take-away · ${destinationEn}`
        : `Delivery · ${destinationEn}`;
  const modeJa =
    fulfillmentType === "locker"
      ? `冷蔵ロッカー受取・${destinationJa}`
      : fulfillmentType === "takeaway"
        ? `スーパー店頭受取・${destinationJa}`
        : `宅配サービス・${destinationJa}`;

  const notification: SystemNotification = {
    id: randomShortId("ntf"),
    type: "order_new",
    orderId: order.id,
    orderCode: order.orderCode,
    titleEn: `New chilled kit order ${orderCode}`,
    titleJa: `新規チルド注文 ${orderCode}`,
    bodyEn: `${order.customerName} ordered ${dishListEn} (¥${totalJpy.toLocaleString()}) · ${modeEn} · ${order.deliveryDate} ${order.deliverySlot}`,
    bodyJa: `${order.customerName}様より注文：${dishListJa}（¥${totalJpy.toLocaleString()}）・${modeJa}・${order.deliveryDate} ${order.deliverySlot}`,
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

  const mode = resolveFulfillmentType(order);

  // Auto-generate a 6-digit pickup PIN & locker/counter code once ready for self-pickup
  if (status === "in_locker" && mode !== "delivery" && !order.lockerPin) {
    order.lockerPin = String(crypto.randomInt(100000, 999999));
    order.lockerBoxCode =
      mode === "takeaway"
        ? `C-${String(crypto.randomInt(1, 12)).padStart(2, "0")}`
        : `B-${String(crypto.randomInt(1, 24)).padStart(2, "0")}`;
  }

  // Auto-generate a short claim code when ready at supplier / prep hub counter (non-delivery only)
  if (status === "ready_pickup" && mode !== "delivery" && !order.pickupCode) {
    order.pickupCode = `PK-${crypto.randomInt(100, 999)}`;
  }

  const labelMap: Record<OrderStatus, { en: string; ja: string }> = {
    received: { en: "Order received", ja: "注文受付" },
    collected: {
      en: "Ingredients collected from farmers & supermarkets",
      ja: "農家・スーパーから食材回収済",
    },
    packing: {
      en: "Same-day ready-to-cook prep & packing",
      ja: "当日大宮拠点で半調理パック化中",
    },
    dispatched: { en: "Out for chilled home delivery", ja: "冷蔵宅配で配達中" },
    delivered: { en: "Delivered to doorstep", ja: "ご自宅へ配達完了" },
    in_locker:
      mode === "takeaway"
        ? {
          en: `Ready at supermarket counter ${order.lockerBoxCode ?? ""} (Code ${order.lockerPin ?? ""})`,
          ja: `スーパー店頭 ${order.lockerBoxCode ?? ""} 受取準備完了（番号 ${order.lockerPin ?? ""}）`,
        }
        : {
          en: `Ready in refrigerated locker ${order.lockerBoxCode ?? ""} (PIN ${order.lockerPin ?? ""})`,
          ja: `冷蔵ロッカー ${order.lockerBoxCode ?? ""} へ配達完了（暗証番号 ${order.lockerPin ?? ""}）`,
        },
    ready_pickup: {
      en: `Ready at supplier counter (Code ${order.pickupCode ?? ""})`,
      ja: `提携カウンター受取準備完了（受取番号 ${order.pickupCode ?? ""}）`,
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
    bodyEn: `${order.customerName}'s Omiya meal kit moved to: ${statusLabelEn}.`,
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

export async function listMealFeedbacks(
  familyId?: string
): Promise<MealFeedback[]> {
  const state = await loadState();
  if (!familyId) return state.feedbacks;
  return state.feedbacks.filter((f) => f.familyId === familyId);
}

export async function addMealFeedback(input: {
  familyId: string;
  memberName: string;
  kitId: string;
  orderId?: string;
  tags: TasteFeedbackTag[];
  cookAgain: boolean;
  note: string;
}): Promise<MealFeedback> {
  const state = await loadState();
  const entry: MealFeedback = {
    id: randomShortId("fb"),
    familyId: input.familyId,
    memberName: input.memberName.trim() || "Family Member",
    kitId: input.kitId,
    orderId: input.orderId,
    tags: input.tags,
    cookAgain: input.cookAgain,
    note: input.note.trim(),
    createdAt: new Date().toISOString(),
  };
  state.feedbacks = [entry, ...state.feedbacks].slice(0, 60);
  await saveState(state);
  return entry;
}
