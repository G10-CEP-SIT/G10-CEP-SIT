import assert from "node:assert/strict";
import { StrictLlmRateLimiter, LLM_LIMITS } from "../src/lib/llm-rate-limiter";
import { normalizeGemmaModelId, resolveModelChain } from "../src/lib/gemma";

async function runTests() {
  let fakeNow = Date.UTC(2026, 11, 14, 1, 0, 10); // 2026-12-14T01:00:10Z
  const clock = { now: () => fakeNow };

  // 1. Verify hard RPM = 30 ceiling
  {
    const limiter = new StrictLlmRateLimiter({ redis: null, clock });
    for (let i = 1; i <= LLM_LIMITS.MAX_RPM; i++) {
      const res = await limiter.checkAndReserve(50, 50); // 100 tokens each -> 3000 TPM total
      assert.equal(res.allowed, true, `Request #${i} should be allowed`);
      assert.equal(res.snapshot.rpm, i);
    }
    const blocked = await limiter.checkAndReserve(50, 50);
    assert.equal(blocked.allowed, false, "31st request must be blocked");
    assert.equal(blocked.reason, "RPM_EXCEEDED");
    assert.equal(blocked.snapshot.rpm, 30, "RPM counter must NOT exceed 30");
    console.log("PASS 1: Hard RPM cap (30/min) strictly enforced.");
  }

  // 2. Verify hard TPM = 16,000 ceiling + reconciliation refund
  {
    const limiter = new StrictLlmRateLimiter({ redis: null, clock });
    // 10 requests reserving 1,500 tokens each = 15,000 TPM
    let lastReservation: { minuteKey: string; dayKey: string; reservedTokens: number } | undefined;
    for (let i = 1; i <= 10; i++) {
      const res = await limiter.checkAndReserve(1050, 450);
      assert.equal(res.allowed, true, `TPM batch #${i} should fit`);
      lastReservation = res.reservation;
    }
    // Next request wants 1,500 tokens -> 15,000 + 1,500 = 16,500 > 16,000 -> MUST BLOCK
    const overTpm = await limiter.checkAndReserve(1050, 450);
    assert.equal(overTpm.allowed, false, "Request pushing TPM over 16K must block");
    assert.equal(overTpm.reason, "TPM_EXCEEDED");
    assert.equal(overTpm.snapshot.tpm, 15_000, "Blocked request must NOT inflate TPM");

    // Reconcile last reservation from 1,500 down to actual 900 -> frees 600 tokens -> TPM = 14,400
    assert.ok(lastReservation);
    await limiter.reconcile(lastReservation, 900);
    const fitsAfterRefund = await limiter.checkAndReserve(1050, 450);
    assert.equal(fitsAfterRefund.allowed, true, "Should fit after unused tokens refunded");
    assert.equal(fitsAfterRefund.snapshot.tpm, 15_900);
    console.log("PASS 2: Hard TPM cap (16K/min) + unused-token reconciliation verified.");
  }

  // 3. Verify minute rollover resets RPM & TPM while preserving RPD
  {
    const limiter = new StrictLlmRateLimiter({ redis: null, clock });
    await limiter.checkAndReserve(500, 450);
    fakeNow += 61_000; // Advance past minute boundary
    const snap = await limiter.getSnapshot();
    assert.equal(snap.rpm, 0, "RPM resets on new minute");
    assert.equal(snap.tpm, 0, "TPM resets on new minute");
    assert.equal(snap.rpd, 1, "RPD persists across minutes");
    console.log("PASS 3: Minute rollover resets RPM/TPM while keeping RPD.");
  }

  // 4. Verify hard RPD = 14,400 ceiling (simulated with fast minute advancement)
  {
    const limiter = new StrictLlmRateLimiter({
      redis: null,
      clock,
      maxRpm: 100_000,
      maxTpm: 10_000_000,
      maxRpd: LLM_LIMITS.MAX_RPD,
    });
    for (let i = 1; i <= LLM_LIMITS.MAX_RPD; i++) {
      const res = await limiter.checkAndReserve(10, 10);
      assert.equal(res.allowed, true);
    }
    const blockedDay = await limiter.checkAndReserve(10, 10);
    assert.equal(blockedDay.allowed, false, "14,401st request must be blocked");
    assert.equal(blockedDay.reason, "RPD_EXCEEDED");
    assert.equal(blockedDay.snapshot.rpd, 14_400, "RPD must NOT exceed 14,400");
    console.log("PASS 4: Hard RPD cap (14.4K/day) strictly enforced.");
  }

  // 5. Verify model normalization & distinct fallback chain
  {
    assert.equal(normalizeGemmaModelId("Gemma 4 31B", "fallback"), "gemma-4-31b-it");
    assert.equal(normalizeGemmaModelId("Gemma-4-31B", "fallback"), "gemma-4-31b-it");
    assert.equal(normalizeGemmaModelId("Gemma 4 26B", "fallback"), "gemma-4-26b-a4b-it");
    const chain = resolveModelChain();
    assert.notEqual(chain.primary, chain.secondary, "Fallback model must differ from primary");
    console.log("PASS 5: Gemma model ID normalization & fallback chain verified.");
  }

  console.log("\nALL STRICT LLM RATE-LIMITER TESTS PASSED (30 RPM / 16K TPM / 14.4K RPD).");
}

runTests().catch((err) => {
  console.error("RATE LIMITER TEST FAILED:", err);
  process.exit(1);
});
