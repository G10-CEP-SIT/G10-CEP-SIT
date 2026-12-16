import assert from "node:assert/strict";
import {
  calcFulfillmentFeeJpy,
  FULFILLMENT_MODES,
  getKitSuppliers,
  getOrderDestinationLabel,
  LOCKER_LOCATIONS,
  resolveFulfillmentType,
  SUPERMARKET_COUNTERS,
} from "../src/data/nasu-catalog";

async function runTests() {
  // Isolate from external Upstash / Vercel Blob during unit test execution
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  delete process.env.BLOB_READ_WRITE_TOKEN;

  const { createMealKitOrder, updateOrderStatus, getOrderById } = await import(
    "../src/lib/store"
  );

  // 1. Verify Step 3 fulfillment options exact order & fees
  assert.deepEqual(
    FULFILLMENT_MODES.map((m) => m.id),
    ["delivery", "locker", "takeaway"],
    "Step 3 modes must follow exact requested order: delivery, locker, takeaway"
  );
  assert.equal(calcFulfillmentFeeJpy("delivery"), 650);
  assert.equal(calcFulfillmentFeeJpy("locker"), 0);
  assert.equal(calcFulfillmentFeeJpy("takeaway"), 0);
  assert.equal(resolveFulfillmentType({}), "delivery");
  assert.equal(resolveFulfillmentType({ lockerId: "locker-central-north" }), "locker");
  assert.equal(resolveFulfillmentType({ supermarketId: "sm-green-mart" }), "takeaway");
  assert.match(
    getOrderDestinationLabel(
      { lockerId: LOCKER_LOCATIONS[0].id, address: "Fallback" },
      "ja"
    ),
    /中央駅/
  );
  console.log("PASS 1: Fulfillment resolution, order, fee & locale label verified.");

  // 2. Verify connected farmer + supermarket suppliers exist for kits
  const gratinSuppliers = getKitSuppliers("leek-milk-gratin");
  assert.ok(gratinSuppliers.some((s) => s.sourceType === "farmer_surplus"));
  assert.ok(gratinSuppliers.some((s) => s.sourceType === "supermarket"));
  console.log("PASS 2: Farmer + supermarket supplier metadata verified.");

  // 3. Delivery service order creates ¥650 fee and dispatched flow works
  const deliveryRes = await createMealKitOrder({
    kitIds: ["leek-milk-gratin"],
    customerName: "Delivery Tester",
    familyNote: "",
    deliveryDate: "2026-12-16",
    deliverySlot: "17:30–19:00",
    fulfillmentType: "delivery",
    address: "Setagaya, Tokyo",
  });
  assert.equal(deliveryRes.order.fulfillmentType, "delivery");
  assert.equal(deliveryRes.order.chilledFeeJpy, 650);
  assert.equal(deliveryRes.order.address, "Setagaya, Tokyo");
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
  assert.equal(lockerRes.order.lockerPin, undefined);

  await updateOrderStatus(lockerRes.order.id, "collected");
  await updateOrderStatus(lockerRes.order.id, "packing");
  const loadedLocker = await updateOrderStatus(lockerRes.order.id, "in_locker");
  assert.ok(loadedLocker);
  assert.match(loadedLocker.order.lockerBoxCode ?? "", /^B-\d{2}$/);
  assert.match(loadedLocker.order.lockerPin ?? "", /^\d{6}$/);
  console.log("PASS 3: Delivery & locker pickup lifecycle verified.");

  // 5. Supermarket take-away order generates ¥0 fee + C-XX counter code & 6-digit PIN
  const takeawayRes = await createMealKitOrder({
    kitIds: ["asparagus-pork-rolls"],
    customerName: "Supermarket Tester",
    familyNote: "",
    deliveryDate: "2026-12-16",
    deliverySlot: "20:30–22:00",
    fulfillmentType: "takeaway",
    supermarketId: SUPERMARKET_COUNTERS[1].id,
  });
  assert.equal(takeawayRes.order.fulfillmentType, "takeaway");
  assert.equal(takeawayRes.order.chilledFeeJpy, 0);
  assert.equal(takeawayRes.order.supermarketId, SUPERMARKET_COUNTERS[1].id);
  const readyCounter = await updateOrderStatus(takeawayRes.order.id, "in_locker");
  assert.ok(readyCounter);
  assert.match(readyCounter.order.lockerBoxCode ?? "", /^C-\d{2}$/);
  assert.match(readyCounter.order.lockerPin ?? "", /^\d{6}$/);
  const reloaded = await getOrderById(takeawayRes.order.id);
  assert.equal(reloaded?.lockerPin, readyCounter.order.lockerPin);
  console.log("PASS 4: Supermarket take-away counter lifecycle verified.");

  console.log("\nALL FULFILLMENT UNIT TESTS PASSED.");
}

runTests().catch((err) => {
  console.error("FULFILLMENT TEST FAILED:", err);
  process.exit(1);
});
