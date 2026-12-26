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
      FRAMESETU_PUBLIC_ORIGIN: "https://example.test",
      FRAMESETU_STAFF_ORIGIN: "https://staff.example.test",
    };
    expect(readEnvironment(config).environment).toBe("production");
    expect(() => readEnvironment({ ...config, FRAMESETU_STAFF_ORIGIN: config.FRAMESETU_PUBLIC_ORIGIN })).toThrow();
    expect(() => readEnvironment({ ...config, FRAMESETU_STAFF_ORIGIN: "http://staff.example.test" })).toThrow();
    expect(() => readEnvironment({ FRAMESETU_ENV: "production" })).toThrow();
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
