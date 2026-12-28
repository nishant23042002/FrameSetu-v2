import { EventEmitter } from "node:events";
import { afterEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const execute = vi.fn();
const sms = vi.fn();
vi.mock("node:https", () => ({ request: sms }));
vi.mock("@framesetu/functions", () => ({ customerOperation: execute, localDatabase: () => ({}), issueCreatorCode: execute }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetModules();
  execute.mockReset();
  sms.mockReset();
});

it("restricts the SMS test to one number and verifies the delivered code server-side", async () => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("FRAMESETU_ENV", "local");
  vi.stubEnv("FRAMESETU_OTP_MODE", "2factor-test");
  vi.stubEnv("FRAMESETU_TEST_PHONE", "+919000000000");
  vi.stubEnv("FRAMESETU_LOCAL_DB_PASSWORD", "local-test");
  vi.stubEnv("FRAMESETU_AUTH_SECRET", "test".repeat(10));
  vi.stubEnv("TWO_FACTOR_API_KEY", "test-key");
  const response = Object.assign(new EventEmitter(), { statusCode: 200, setEncoding: vi.fn() });
  sms.mockImplementation((_options, callback) => {
    callback(response);
    return Object.assign(new EventEmitter(), { end: () => {
      response.emit("data", '{"Status":"Success"}');
      response.emit("end");
    } });
  });
  execute.mockResolvedValue({ status: "ok" });
  const auth = await import("./customer-auth");
  expect(await auth.start("9000000001", "local", "token")).toEqual({ status: "blocked" });
  expect(sms).not.toHaveBeenCalled();
  expect(await auth.start("9000000000", "local", "token")).toEqual({ status: "ok" });
  const path = sms.mock.calls[0]![0].path;
  expect(path).toMatch(/^\/API\/V1\/test-key\/SMS\/9000000000\/\d{6}$/);
  const proof = execute.mock.calls[1]![1].proof;
  expect(proof).toMatch(/^[a-f0-9]{64}$/);
  execute.mockResolvedValueOnce({ status: "ok", proof, mode: "2factor" })
    .mockResolvedValueOnce({ status: "ok", proof, mode: "2factor" })
    .mockResolvedValueOnce({ status: "register" });
  const browser = auth.browserIdentity("Chrome", "device", "session");
  expect(await auth.verify("token", "000000", "session", browser)).toEqual({ status: "wrong" });
  expect(await auth.verify("token", path.split("/").at(-1), "session", browser)).toEqual({ status: "register" });

  const { NextRequest } = await import("next/server");
  const creator = await import("../app/api/v1/creator/auth/route");
  const startCreator = (mobile: string) => creator.POST(new NextRequest("http://localhost:3100/api/v1/creator/auth", {
    method: "POST", headers: { origin: "http://localhost:3100", "content-type": "application/json" },
    body: JSON.stringify({ action: "start", mobile }),
  }));
  expect((await startCreator("9000000001")).status).toBe(403);
  expect(sms).toHaveBeenCalledTimes(1);
  execute.mockResolvedValueOnce({ status: "code" });
  const result = await startCreator("9000000000");
  expect(await result.json()).toEqual({ status: "code" });
  expect(result.cookies.get("fs-sms-test-creator-code")).toBeDefined();
  expect(sms).toHaveBeenCalledTimes(2);
});

it("never enables dummy OTP in a production build", async () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("FRAMESETU_ENV", "local");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("FRAMESETU_OTP_MODE", "dummy");
  const auth = await import("./customer-auth");
  expect(auth.enabled).toBe(false);
  expect(auth.dummy).toBe(false);
});
