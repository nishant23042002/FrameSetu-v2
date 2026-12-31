import { describe, expect, it } from "vitest";
import { readEnvironment } from "../../apps/web/src/server/environment";
import { operationRequest } from "../../packages/operations-contracts/src/index";
import { apiError, unavailableResponse } from "../../packages/contracts/src/index";

describe("deployment safety", () => {
  it("allows local development without production settings", () => {
    expect(readEnvironment({}).environment).toBe("local");
  });

  it("rejects preview builds with production configuration", () => {
    expect(() => readEnvironment({ VERCEL_ENV: "preview", FRAMESETU_ENV: "production" })).toThrow();
  });

  it("requires distinct secure hosts outside local development", () => {
    const config = {
      FRAMESETU_ENV: "production",
      FRAMESETU_PUBLIC_ORIGIN: "https://www.framesetu.in",
      FRAMESETU_STAFF_ORIGIN: "https://staff.example.test",
    };
    expect(readEnvironment(config).environment).toBe("production");
    expect(() => readEnvironment({ ...config, FRAMESETU_PUBLIC_ORIGIN: "https://framesetu.in" })).toThrow();
    expect(() => readEnvironment({ ...config, FRAMESETU_STAFF_ORIGIN: config.FRAMESETU_PUBLIC_ORIGIN })).toThrow();
    expect(() => readEnvironment({ ...config, FRAMESETU_STAFF_ORIGIN: "http://staff.example.test" })).toThrow();
    expect(() => readEnvironment({ FRAMESETU_ENV: "production" })).toThrow();
  });

  it("requires the canonical domain and explicit test settings for the hosted customer pilot", () => {
    const pilot = {
      FRAMESETU_ENV: "production", VERCEL_ENV: "production", FRAMESETU_PILOT: "1",
      FRAMESETU_PUBLIC_ORIGIN: "https://www.framesetu.in", FRAMESETU_STAFF_ORIGIN: "https://staff.example.test",
      FRAMESETU_OTP_MODE: "2factor", FRAMESETU_TEST_PHONE: "+919000000000", TWO_FACTOR_API_KEY: "fixture",
      FRAMESETU_AUTH_SECRET: "x".repeat(32), FRAMESETU_INDIA_RESIDENCY: "verified",
      DATABASE_URL: "postgresql://fs_customer:fixture@ep-test-pooler.ap-south-1.aws.neon.tech/fixture?sslmode=require",
      TWO_FACTOR_TEMPLATE: "test", TURNSTILE_SECRET_KEY: "fixture", NEXT_PUBLIC_TURNSTILE_SITE_KEY: "fixture",
    };
    expect(readEnvironment(pilot).pilot).toBe(true);
    expect(readEnvironment({ ...pilot, FRAMESETU_PILOT: undefined }).pilot).toBe(false);
    for (const change of [
      { FRAMESETU_ENV: "staging", VERCEL_ENV: "preview" }, { FRAMESETU_PUBLIC_ORIGIN: "https://framesetu.in" },
      { FRAMESETU_PUBLIC_ORIGIN: "https://example.test" }, { VERCEL_ENV: undefined },
      { FRAMESETU_OTP_MODE: "dummy" }, { FRAMESETU_TEST_PHONE: undefined }, { FRAMESETU_AUTH_SECRET: undefined },
      { FRAMESETU_OPERATIONAL: "1" }, { FRAMESETU_INDIA_RESIDENCY: undefined }, { FRAMESETU_LOCAL_AUTH: "1" },
      { FRAMESETU_SHOWCASE: "1" }, { DATABASE_URL: undefined }, { FRAMESETU_E2E: "1" },
    ]) expect(() => readEnvironment({ ...pilot, ...change })).toThrow();
  });

  it("rejects arbitrary operations and extra fields in internal contracts", () => {
    const requestId = crypto.randomUUID();
    expect(operationRequest.safeParse({ requestId, operation: "health" }).success).toBe(true);
    expect(operationRequest.safeParse({ requestId, operation: "unknown" }).success).toBe(false);
    expect(operationRequest.safeParse({ requestId, operation: "health", actorId: "other" }).success).toBe(false);
  });

  it("keeps private attributes out of public failure responses", () => {
    expect(unavailableResponse.safeParse({ ...apiError, internal: "private" }).success).toBe(false);
  });
});
