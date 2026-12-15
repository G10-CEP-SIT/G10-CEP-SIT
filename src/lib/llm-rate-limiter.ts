import { Redis } from "@upstash/redis";

/**
 * Strict LLM Quota Guard
 * Hard ceilings (never exceeded):
 *   RPM: 30 requests / minute
 *   TPM: 16,000 tokens / minute (16K)
 *   RPD: 14,400 requests / day (14.4K)
 */
export const LLM_LIMITS = {
  MAX_RPM: 30,
  MAX_TPM: 16_000,
  MAX_RPD: 14_400,
  MAX_OUTPUT_TOKENS: 450,
  MAX_HISTORY_MESSAGES: 6,
  MAX_USER_MESSAGE_CHARS: 500,
} as const;

export interface QuotaSnapshot {
  rpm: number;
  maxRpm: number;
  tpm: number;
  maxTpm: number;
  rpd: number;
  maxRpd: number;
  minuteResetInSec: number;
  dayResetInSec: number;
  backend: "upstash" | "memory";
}

export type RateLimitBlockReason =
  | "RPM_EXCEEDED"
  | "TPM_EXCEEDED"
  | "RPD_EXCEEDED"
  | "REQUEST_TOO_LARGE";

export interface ReservationResult {
  allowed: boolean;
  reason?: RateLimitBlockReason;
  retryAfterSec?: number;
  reservation?: {
    minuteKey: string;
    dayKey: string;
    reservedTokens: number;
  };
  snapshot: QuotaSnapshot;
}

export interface Clock {
  now: () => number;
}

const defaultClock: Clock = { now: () => Date.now() };

/**
 * Bilingual-aware conservative token estimator (EN + JP).
 * Japanese kana/kanji can tokenize around ~1 token/char; ASCII is ~0.28–0.35 tokens/char.
 * We intentionally err slightly high so we NEVER slip over the 16K TPM ceiling.
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  let cjkCount = 0;
  let otherCount = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (
      (code >= 0x3000 && code <= 0x9fff) ||
      (code >= 0xf900 && code <= 0xfaff) ||
      (code >= 0xff00 && code <= 0xffef)
    ) {
      cjkCount++;
    } else {
      otherCount++;
    }
  }
  return Math.ceil(cjkCount * 1.15 + otherCount * 0.35) + 12;
}

function getBucketKeys(nowMs: number) {
  const d = new Date(nowMs);
  const minuteEpoch = Math.floor(nowMs / 60_000);
  const dayStr = d.toISOString().slice(0, 10); // UTC YYYY-MM-DD
  const minuteResetInSec = Math.max(1, 60 - Math.floor((nowMs % 60_000) / 1000));
  const nextMidnightUtc = Date.UTC(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate() + 1,
    0,
    0,
    0
  );
  const dayResetInSec = Math.max(1, Math.ceil((nextMidnightUtc - nowMs) / 1000));

  return {
    minuteKey: String(minuteEpoch),
    dayKey: dayStr,
    minuteResetInSec,
    dayResetInSec,
  };
}

// Atomic Lua script for Upstash Redis: checks all 3 limits BEFORE incrementing any counter.
const RESERVE_LUA = `
local rpmKey = KEYS[1]
local tpmKey = KEYS[2]
local rpdKey = KEYS[3]

local maxRpm = tonumber(ARGV[1])
local maxTpm = tonumber(ARGV[2])
local maxRpd = tonumber(ARGV[3])
local reserveTokens = tonumber(ARGV[4])
local minTtl = tonumber(ARGV[5])
local dayTtl = tonumber(ARGV[6])

local rpm = tonumber(redis.call("GET", rpmKey) or "0")
local tpm = tonumber(redis.call("GET", tpmKey) or "0")
local rpd = tonumber(redis.call("GET", rpdKey) or "0")

if rpm + 1 > maxRpm then
  return {0, "RPM_EXCEEDED", rpm, tpm, rpd}
end
if tpm + reserveTokens > maxTpm then
  return {0, "TPM_EXCEEDED", rpm, tpm, rpd}
end
if rpd + 1 > maxRpd then
  return {0, "RPD_EXCEEDED", rpm, tpm, rpd}
end

local newRpm = redis.call("INCRBY", rpmKey, 1)
if newRpm == 1 then redis.call("EXPIRE", rpmKey, minTtl) end

local newTpm = redis.call("INCRBY", tpmKey, reserveTokens)
if newTpm == reserveTokens then redis.call("EXPIRE", tpmKey, minTtl) end

local newRpd = redis.call("INCRBY", rpdKey, 1)
if newRpd == 1 then redis.call("EXPIRE", rpdKey, dayTtl) end

return {1, "OK", newRpm, newTpm, newRpd}
`;

const RECONCILE_LUA = `
local tpmKey = KEYS[1]
local delta = tonumber(ARGV[1])
local current = tonumber(redis.call("GET", tpmKey) or "0")
local nextVal = current + delta
if nextVal < 0 then nextVal = 0 end
local ttl = redis.call("TTL", tpmKey)
if ttl > 0 then
  redis.call("SET", tpmKey, nextVal, "EX", ttl)
end
return nextVal
`;

interface MemoryState {
  rpmByMinute: Map<string, number>;
  tpmByMinute: Map<string, number>;
  rpdByDay: Map<string, number>;
}

export class StrictLlmRateLimiter {
  private redis: Redis | null;
  private clock: Clock;
  private limits: { maxRpm: number; maxTpm: number; maxRpd: number };
  private memory: MemoryState = {
    rpmByMinute: new Map(),
    tpmByMinute: new Map(),
    rpdByDay: new Map(),
  };

  constructor(options?: {
    redis?: Redis | null;
    clock?: Clock;
    maxRpm?: number;
    maxTpm?: number;
    maxRpd?: number;
  }) {
    this.clock = options?.clock ?? defaultClock;
    this.limits = {
      maxRpm: options?.maxRpm ?? LLM_LIMITS.MAX_RPM,
      maxTpm: options?.maxTpm ?? LLM_LIMITS.MAX_TPM,
      maxRpd: options?.maxRpd ?? LLM_LIMITS.MAX_RPD,
    };

    if (options && "redis" in options) {
      this.redis = options.redis ?? null;
    } else if (
      process.env.UPSTASH_REDIS_REST_URL &&
      process.env.UPSTASH_REDIS_REST_TOKEN
    ) {
      this.redis = Redis.fromEnv();
    } else {
      this.redis = null;
    }
  }

  private pruneMemory(activeMinuteKey: string, activeDayKey: string) {
    for (const k of this.memory.rpmByMinute.keys()) {
      if (k !== activeMinuteKey) this.memory.rpmByMinute.delete(k);
    }
    for (const k of this.memory.tpmByMinute.keys()) {
      if (k !== activeMinuteKey) this.memory.tpmByMinute.delete(k);
    }
    for (const k of this.memory.rpdByDay.keys()) {
      if (k !== activeDayKey) this.memory.rpdByDay.delete(k);
    }
  }

  async getSnapshot(): Promise<QuotaSnapshot> {
    const now = this.clock.now();
    const { minuteKey, dayKey, minuteResetInSec, dayResetInSec } =
      getBucketKeys(now);

    if (this.redis) {
      try {
        const [rpmRaw, tpmRaw, rpdRaw] = await this.redis.mget<
          (number | string | null)[]
        >(
          `nasu:llm:rpm:${minuteKey}`,
          `nasu:llm:tpm:${minuteKey}`,
          `nasu:llm:rpd:${dayKey}`
        );
        return {
          rpm: Number(rpmRaw ?? 0),
          maxRpm: this.limits.maxRpm,
          tpm: Number(tpmRaw ?? 0),
          maxTpm: this.limits.maxTpm,
          rpd: Number(rpdRaw ?? 0),
          maxRpd: this.limits.maxRpd,
          minuteResetInSec,
          dayResetInSec,
          backend: "upstash",
        };
      } catch {
        // Fall through to memory snapshot if Redis transiently fails
      }
    }

    this.pruneMemory(minuteKey, dayKey);
    return {
      rpm: this.memory.rpmByMinute.get(minuteKey) ?? 0,
      maxRpm: this.limits.maxRpm,
      tpm: this.memory.tpmByMinute.get(minuteKey) ?? 0,
      maxTpm: this.limits.maxTpm,
      rpd: this.memory.rpdByDay.get(dayKey) ?? 0,
      maxRpd: this.limits.maxRpd,
      minuteResetInSec,
      dayResetInSec,
      backend: "memory",
    };
  }

  /**
   * Pessimistic admission control: reserves input + maxOutput tokens BEFORE calling the LLM.
   * Guarantees we NEVER exceed 30 RPM, 16K TPM, or 14.4K RPD.
   */
  async checkAndReserve(
    estimatedInputTokens: number,
    maxOutputTokens: number = LLM_LIMITS.MAX_OUTPUT_TOKENS
  ): Promise<ReservationResult> {
    const reservedTokens = Math.max(
      1,
      Math.ceil(estimatedInputTokens) + Math.ceil(maxOutputTokens)
    );
    const now = this.clock.now();
    const { minuteKey, dayKey, minuteResetInSec, dayResetInSec } =
      getBucketKeys(now);

    if (reservedTokens > this.limits.maxTpm) {
      const snapshot = await this.getSnapshot();
      return {
        allowed: false,
        reason: "REQUEST_TOO_LARGE",
        retryAfterSec: 0,
        snapshot,
      };
    }

    if (this.redis) {
      try {
        const res = (await this.redis.eval(
          RESERVE_LUA,
          [
            `nasu:llm:rpm:${minuteKey}`,
            `nasu:llm:tpm:${minuteKey}`,
            `nasu:llm:rpd:${dayKey}`,
          ],
          [
            this.limits.maxRpm,
            this.limits.maxTpm,
            this.limits.maxRpd,
            reservedTokens,
            minuteResetInSec + 10,
            dayResetInSec + 60,
          ]
        )) as [number, string, number, number, number];

        const [ok, code, rpm, tpm, rpd] = res;
        const snapshot: QuotaSnapshot = {
          rpm: Number(rpm),
          maxRpm: this.limits.maxRpm,
          tpm: Number(tpm),
          maxTpm: this.limits.maxTpm,
          rpd: Number(rpd),
          maxRpd: this.limits.maxRpd,
          minuteResetInSec,
          dayResetInSec,
          backend: "upstash",
        };

        if (Number(ok) !== 1) {
          const reason = code as RateLimitBlockReason;
          return {
            allowed: false,
            reason,
            retryAfterSec:
              reason === "RPD_EXCEEDED" ? dayResetInSec : minuteResetInSec,
            snapshot,
          };
        }

        return {
          allowed: true,
          reservation: { minuteKey, dayKey, reservedTokens },
          snapshot,
        };
      } catch {
        // Fall back to strict in-memory limiter if Redis is unavailable
      }
    }

    this.pruneMemory(minuteKey, dayKey);
    const rpm = this.memory.rpmByMinute.get(minuteKey) ?? 0;
    const tpm = this.memory.tpmByMinute.get(minuteKey) ?? 0;
    const rpd = this.memory.rpdByDay.get(dayKey) ?? 0;

    if (rpm + 1 > this.limits.maxRpm) {
      return {
        allowed: false,
        reason: "RPM_EXCEEDED",
        retryAfterSec: minuteResetInSec,
        snapshot: {
          rpm,
          maxRpm: this.limits.maxRpm,
          tpm,
          maxTpm: this.limits.maxTpm,
          rpd,
          maxRpd: this.limits.maxRpd,
          minuteResetInSec,
          dayResetInSec,
          backend: "memory",
        },
      };
    }

    if (tpm + reservedTokens > this.limits.maxTpm) {
      return {
        allowed: false,
        reason: "TPM_EXCEEDED",
        retryAfterSec: minuteResetInSec,
        snapshot: {
          rpm,
          maxRpm: this.limits.maxRpm,
          tpm,
          maxTpm: this.limits.maxTpm,
          rpd,
          maxRpd: this.limits.maxRpd,
          minuteResetInSec,
          dayResetInSec,
          backend: "memory",
        },
      };
    }

    if (rpd + 1 > this.limits.maxRpd) {
      return {
        allowed: false,
        reason: "RPD_EXCEEDED",
        retryAfterSec: dayResetInSec,
        snapshot: {
          rpm,
          maxRpm: this.limits.maxRpm,
          tpm,
          maxTpm: this.limits.maxTpm,
          rpd,
          maxRpd: this.limits.maxRpd,
          minuteResetInSec,
          dayResetInSec,
          backend: "memory",
        },
      };
    }

    const nextRpm = rpm + 1;
    const nextTpm = tpm + reservedTokens;
    const nextRpd = rpd + 1;
    this.memory.rpmByMinute.set(minuteKey, nextRpm);
    this.memory.tpmByMinute.set(minuteKey, nextTpm);
    this.memory.rpdByDay.set(dayKey, nextRpd);

    return {
      allowed: true,
      reservation: { minuteKey, dayKey, reservedTokens },
      snapshot: {
        rpm: nextRpm,
        maxRpm: this.limits.maxRpm,
        tpm: nextTpm,
        maxTpm: this.limits.maxTpm,
        rpd: nextRpd,
        maxRpd: this.limits.maxRpd,
        minuteResetInSec,
        dayResetInSec,
        backend: "memory",
      },
    };
  }

  /**
   * Adjusts reserved TPM after the LLM returns actual token usage.
   * Refunds unused output tokens back into the active minute bucket.
   */
  async reconcile(
    reservation: { minuteKey: string; dayKey: string; reservedTokens: number },
    actualTotalTokens: number
  ): Promise<void> {
    const safeActual = Math.max(0, Math.ceil(actualTotalTokens));
    const delta = safeActual - reservation.reservedTokens;
    if (delta === 0) return;

    if (this.redis) {
      try {
        await this.redis.eval(
          RECONCILE_LUA,
          [`nasu:llm:tpm:${reservation.minuteKey}`],
          [delta]
        );
        return;
      } catch {
        // Fall through to memory
      }
    }

    const current = this.memory.tpmByMinute.get(reservation.minuteKey);
    if (current !== undefined) {
      this.memory.tpmByMinute.set(
        reservation.minuteKey,
        Math.max(0, current + delta)
      );
    }
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __nasuLlmRateLimiter: StrictLlmRateLimiter | undefined;
}

export function getLlmRateLimiter(): StrictLlmRateLimiter {
  if (!globalThis.__nasuLlmRateLimiter) {
    globalThis.__nasuLlmRateLimiter = new StrictLlmRateLimiter();
  }
  return globalThis.__nasuLlmRateLimiter;
}
