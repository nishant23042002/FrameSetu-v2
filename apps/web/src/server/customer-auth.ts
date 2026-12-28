import "server-only";
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { request } from "node:https";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";
import type { CustomerOperation, CustomerResult } from "@framesetu/operations-contracts";
import { readEnvironment } from "./environment";
import { showcase } from "../showcase";

const environment = readEnvironment(process.env);
const local = environment.environment === "local";
const dev = !showcase && local && process.env.NODE_ENV === "development" && !process.env.VERCEL_ENV;
export const test = dev && process.env.FRAMESETU_OTP_MODE === "2factor-test";
export const dummy = dev && (process.env.FRAMESETU_OTP_MODE ?? "dummy") === "dummy";
export const enabled = !showcase && (dummy || test || (!local && process.env.FRAMESETU_OTP_MODE === "2factor"));
export const secure = !local;
const prefix = secure ? "__Host-fs" : test ? "fs-sms-test" : "fs-dev";
export const sessionName = prefix + "-customer";
export const challengeName = prefix + "-challenge";
export const deviceName = prefix + "-device";
export const cookie = { path: "/", httpOnly: true, secure, sameSite: "strict" as const };

export function allowedOrigin(origin: string | null) {
  if (!origin) return false;
  if (!local) return origin === environment.publicOrigin;
  if (!dev) return false;
  const allowed = ["http://localhost:3000", "http://127.0.0.1:3000"];
  if (test) allowed.push("http://localhost:3100");
  if ((dummy || test) && process.env.FRAMESETU_DEV_HOST) allowed.push(`http://${process.env.FRAMESETU_DEV_HOST}:3000`);
  return allowed.includes(origin);
}

export function localPassword() {
  return process.env.FRAMESETU_LOCAL_DB_PASSWORD ??
    parseEnv(readFileSync(resolve(process.cwd(), "../../.env"), "utf8")).FRAMESETU_LOCAL_DB_PASSWORD ?? "";
}

export const token = () => randomBytes(32).toString("base64url");
export const digest = (key: string) => createHash("sha256").update(key).digest("hex");

export function keyed(value: string) {
  const secret = process.env.FRAMESETU_AUTH_SECRET ?? (dummy ? localPassword() : "");
  if (!secret || (!dummy && secret.length < 32)) throw new Error("Missing auth secret");
  return createHmac("sha256", secret).update(value).digest("hex");
}

export async function operation(input: CustomerOperation): Promise<CustomerResult> {
  if (!enabled) throw new Error("Auth disabled");
  if (local) {
    const { customerOperation, localDatabase } = await import("@framesetu/functions");
    return customerOperation(localDatabase(localPassword()), input);
  }
  const { LambdaClient, InvokeCommand } = await import("@aws-sdk/client-lambda");
  const { awsCredentialsProvider } = await import("@vercel/oidc-aws-credentials-provider");
  const roleArn = process.env.FRAMESETU_AUTH_ROLE_ARN;
  const functionName = process.env.FRAMESETU_AUTH_FUNCTION;
  if (!roleArn || !functionName) throw new Error("Missing auth function");
  const client = new LambdaClient({ region: "ap-south-1", credentials: awsCredentialsProvider({ roleArn }), maxAttempts: 1 });
  try {
    const result = await client.send(new InvokeCommand({ FunctionName: functionName, Payload: Buffer.from(JSON.stringify(input)) }),
      { abortSignal: AbortSignal.timeout(8000) });
    if (result.FunctionError || !result.Payload) throw new Error("Auth function failed");
    return JSON.parse(Buffer.from(result.Payload).toString("utf8")) as CustomerResult;
  } finally {
    client.destroy();
  }
}

// The provider puts secrets in the URL. Keep it outside Next's fetch logging.
export function sendSms(key: string, mobile: string, code: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const fail = () => reject(new Error("SMS unavailable"));
    const req = request({
      hostname: "2factor.in",
      path: `/API/V1/${encodeURIComponent(key)}/SMS/${mobile}/${code}`,
      method: "POST",
      signal: AbortSignal.timeout(10000),
    }, (response) => {
      let body = "";
      response.setEncoding("utf8");
      response.on("data", (chunk: string) => {
        body += chunk;
        if (body.length > 4096) response.destroy();
      });
      response.on("error", fail);
      response.on("end", () => {
        try {
          if (response.statusCode === 200 && JSON.parse(body).Status === "Success") return resolve();
        } catch {
          // Never expose the provider response or the request path.
        }
        fail();
      });
    });
    req.on("error", fail);
    req.end();
  });
}

export async function start(mobile: string, client: string, challenge: string) {
  const phone = "+91" + mobile;
  if (test && phone !== process.env.FRAMESETU_TEST_PHONE) return { status: "blocked" };
  const key = process.env.TWO_FACTOR_API_KEY?.trim();
  if (!dummy && !key) throw new Error("Missing SMS key");
  const code = String(randomInt(100000, 1000000));
  const proof = keyed(challenge + code);
  const result = await operation({
    operation: "start", token: digest(challenge), phone: keyed(`customer:${dummy ? "dev" : "sms"}:${phone}`),
    // Local dummy requests share a server, so isolate their quota by test number.
    client: keyed(dummy ? "dummy-client:" + phone : "client:" + client), mode: dummy ? "dev" : "2factor",
    proof: dummy ? proof : "",
  });
  if (result.status !== "ok") return result;
  if (dummy) return { status: "ok", devCode: code };
  await sendSms(key!, mobile, code);
  return operation({ operation: "attach", token: digest(challenge), proof });
}

export function pairingCode(session: string) {
  return keyed("pair:" + session).slice(0, 16).toUpperCase();
}

export function browserLabel(agent: string) {
  const platform = /iPhone/.test(agent) ? "iPhone" : /iPad/.test(agent) ? "iPad" : /Android/.test(agent) ? "Android"
    : /Windows/.test(agent) ? "Windows" : /Macintosh/.test(agent) ? "Mac" : /Linux/.test(agent) ? "Linux" : "Device";
  const browser = /Edg/.test(agent) ? "Edge" : /Firefox/.test(agent) ? "Firefox" : /Chrome/.test(agent) ? "Chrome"
    : /Safari/.test(agent) ? "Safari" : "Browser";
  return browser + " on " + platform;
}

export function browserIdentity(agent: string, credential: string, session: string) {
  return { credential: digest(credential), label: browserLabel(agent), pairing: digest(pairingCode(session)) };
}

export async function verify(challenge: string, code: string, session: string, browser: ReturnType<typeof browserIdentity>) {
  const attempt = await operation({ operation: "attempt", token: digest(challenge) });
  if (attempt.status !== "ok" || !attempt.proof) return { status: "expired" };
  if (attempt.mode !== (dummy ? "dev" : "2factor")) return { status: "expired" };
  if (!timingSafeEqual(Buffer.from(attempt.proof), Buffer.from(keyed(challenge + code)))) return { status: "wrong" };
  return operation({ operation: "verified", token: digest(challenge), session: digest(session), ...browser });
}
