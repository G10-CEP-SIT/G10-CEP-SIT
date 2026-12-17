import assert from "node:assert/strict";
import {
  calcFulfillmentFeeJpy,
  FULFILLMENT_MODES,
  getKitSuppliers,
  getOrderDestinationLabel,
  LOCAL_DELIVERY_FEE_JPY,
  LOCKER_LOCATIONS,
  resolveFulfillmentType,
  TAKEAWAY_COUNTERS,
} from "../src/data/nasu-catalog";

async function runTests() {
  // Isolate from external Upstash / Vercel Blob during unit test execution
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  delete process.env.BLOB_READ_WRITE_TOKEN;

  const {
    createMealKitOrder,
    updateOrderStatus,
    getOrderById,
    getVoteRoom,
    castVote,
  } = await import("../src/lib/store");

  // 1. Verify Step 3 fulfillment options exact order, fees, and resolvers
  assert.deepEqual(
    FULFILLMENT_MODES.map((m) => m.id),
    ["delivery", "locker", "takeaway"],
    "Step 3 modes must follow exact requested order: delivery, locker, takeaway"
  );
  assert.equal(calcFulfillmentFeeJpy("delivery"), LOCAL_DELIVERY_FEE_JPY);
  assert.equal(calcFulfillmentFeeJpy("locker"), 0);
  assert.equal(calcFulfillmentFeeJpy("takeaway"), 0);
  assert.equal(resolveFulfillmentType({}), "delivery");
  assert.equal(resolveFulfillmentType({ lockerId: "locker-central-north" }), "locker");
  assert.equal(resolveFulfillmentType({ takeawayCounterId: "counter-seiyu-omiya" }), "takeaway");
  assert.match(
    getOrderDestinationLabel(
      { lockerId: LOCKER_LOCATIONS[0].id, address: "Fallback" },
      "ja"
    ),
    /東大宮/
  );
  console.log("PASS 1: Fulfillment resolution, order, fee & locale label verified.");

  // 2. Verify connected farmer + supermarket suppliers exist for kits
  const gratinSuppliers = getKitSuppliers("leek-milk-gratin");
  assert.ok(gratinSuppliers.some((s) => s.sourceType === "farmer_surplus"));
  assert.ok(gratinSuppliers.some((s) => s.sourceType === "supermarket"));
  console.log("PASS 2: Farmer + supermarket supplier metadata verified.");

  // 3. Delivery service order uses LOCAL_DELIVERY_FEE_JPY & blocks PIN generation
  const deliveryRes = await createMealKitOrder({
    kitIds: ["leek-milk-gratin"],
    customerName: "Delivery Tester",
    familyNote: "",
    deliveryDate: "2026-12-16",
    deliverySlot: "17:30–19:00",
    fulfillmentType: "delivery",
    address: "Minuma-ku, Saitama",
    deliveryInstruction: "Leave at door",
  });
  assert.equal(deliveryRes.order.fulfillmentType, "delivery");
  assert.equal(deliveryRes.order.chilledFeeJpy, LOCAL_DELIVERY_FEE_JPY);
  assert.equal(deliveryRes.order.address, "Minuma-ku, Saitama");
  const guardedPinAttempt = await updateOrderStatus(deliveryRes.order.id, "in_locker");
  assert.equal(guardedPinAttempt?.order.lockerPin, undefined);

  // 4. Locker pickup order generates ¥0 fee + B-XX box & 6-digit PIN when in_locker
  const lockerRes = await createMealKitOrder({
    kitIds: ["tomato-shiitake-curry"],
    customerName: "Locker Tester",
    familyNote: "",
    deliveryDate: "2026-12-16",
    deliverySlot: "19:00–20:30",
    fulfillmentType: "locker",
    lockerId: LOCKER_LOCATIONS[0].id,
  });
  assert.equal(lockerRes.order.fulfillmentType, "locker");
  assert.equal(lockerRes.order.chilledFeeJpy, 0);

  await updateOrderStatus(lockerRes.order.id, "collected");
  await updateOrderStatus(lockerRes.order.id, "packing");
  const loadedLocker = await updateOrderStatus(lockerRes.order.id, "in_locker");
  assert.ok(loadedLocker);
  assert.match(loadedLocker.order.lockerBoxCode ?? "", /^B-\d{2}$/);
  assert.match(loadedLocker.order.lockerPin ?? "", /^\d{6}$/);
  console.log("PASS 3: Delivery & locker pickup lifecycle verified.");

  // 5. Supermarket take-away order generates ¥0 fee + PK-XXX pickup code when ready_pickup
  const takeawayRes = await createMealKitOrder({
    kitIds: ["asparagus-pork-rolls"],
    customerName: "Supermarket Tester",
    familyNote: "",
    deliveryDate: "2026-12-16",
    deliverySlot: "16:30–18:00",
    fulfillmentType: "takeaway",
    takeawayCounterId: TAKEAWAY_COUNTERS[0].id,
  });
  assert.equal(takeawayRes.order.fulfillmentType, "takeaway");
  assert.equal(takeawayRes.order.chilledFeeJpy, 0);
  assert.equal(takeawayRes.order.takeawayCounterId, TAKEAWAY_COUNTERS[0].id);
  const readyCounter = await updateOrderStatus(takeawayRes.order.id, "ready_pickup");
  assert.ok(readyCounter);
  assert.match(readyCounter.order.pickupCode ?? "", /^PK-\d{3}$/);
  const reloaded = await getOrderById(takeawayRes.order.id);
  assert.equal(reloaded?.pickupCode, readyCounter.order.pickupCode);
  console.log("PASS 4: Supermarket take-away counter lifecycle verified.");

  // 6. Cold-start vote room recovery (serverless multi-instance / memory fallback)
  const recoveredRoom = await getVoteRoom("vote-cold999", {
    kitIds: ["leek-milk-gratin", "tomato-shiitake-curry"],
    title: "Cold Recovery Room",
  });
  assert.ok(recoveredRoom);
  assert.equal(recoveredRoom.title, "Cold Recovery Room");
  assert.deepEqual(recoveredRoom.kitIds, [
    "leek-milk-gratin",
    "tomato-shiitake-curry",
  ]);
  const votedCold = await castVote({
    roomId: "vote-cold888",
    kitId: "tomato-shiitake-curry",
    role: "Yuki",
    kitIds: ["leek-milk-gratin", "tomato-shiitake-curry"],
  });
  assert.ok(votedCold);
  assert.equal(votedCold.votes["tomato-shiitake-curry"][0].role, "Yuki");
  console.log("PASS 5: Cold-start vote room recovery verified.");

  console.log("\nALL FULFILLMENT UNIT TESTS PASSED.");
}

runTests().catch((err) => {
  console.error("FULFILLMENT TEST FAILED:", err);
  process.exit(1);
});
