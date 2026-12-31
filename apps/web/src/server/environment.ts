import { runtimeConnections } from "@framesetu/functions/connection";
import { z } from "zod";

const origin = z.url().refine((value) => {
  const url = new URL(value);
  return url.origin === value && ["https:", "http:"].includes(url.protocol);
}, "Expected a canonical HTTP origin");

const schema = z.strictObject({
  environment: z.enum(["local", "staging", "production"]),
  publicOrigin: origin,
  staffOrigin: origin,
}).superRefine((config, ctx) => {
  const urls = [config.publicOrigin, config.staffOrigin].map((entry) => new URL(entry));
  if (urls[0]?.hostname === urls[1]?.hostname) {
    ctx.addIssue({ code: "custom", message: "Staff and public hosts must differ" });
  }
  if (config.environment === "local" && (urls[1]?.hostname !== "staff.localhost" || urls[0]?.hostname === "staff.localhost")) {
    ctx.addIssue({ code: "custom", message: "Local staff requires staff.localhost" });
  }
  for (const url of urls) {
    const local = ["127.0.0.1", "localhost", "staff.localhost"].includes(url.hostname);
    if (config.environment === "local" ? !local : local || url.protocol !== "https:") {
      ctx.addIssue({ code: "custom", message: "Origin does not match the environment" });
    }
  }
});

export function readEnvironment(env: Record<string, string | undefined>) {
  const environment = env.FRAMESETU_ENV ?? "local";
  if (env.VERCEL_ENV && !((env.VERCEL_ENV === "production" && environment === "production") ||
    (env.VERCEL_ENV === "preview" && environment === "staging"))) {
    throw new Error("Deployment environment mismatch");
  }
  const local = environment === "local";
  const config = schema.parse({
    environment,
    publicOrigin: env.FRAMESETU_PUBLIC_ORIGIN ?? (local ? "http://localhost:3000" : undefined),
    staffOrigin: env.FRAMESETU_STAFF_ORIGIN ?? (local ? "http://staff.localhost:3000" : undefined),
  });
  const pilot = env.FRAMESETU_PILOT === "1";
  const operational = env.FRAMESETU_OPERATIONAL === "1";
  const showcase = env.FRAMESETU_SHOWCASE === "1" || (!local && !pilot && !operational);
  const reject = () => { throw new Error("Invalid FrameSetu deployment configuration"); };
  for (const flag of [env.FRAMESETU_PILOT, env.FRAMESETU_OPERATIONAL, env.FRAMESETU_SHOWCASE]) {
    if (flag !== undefined && flag !== "0" && flag !== "1") reject();
  }
  if ((pilot && operational) || (showcase && (pilot || operational)) || (local && operational)) reject();
  if (environment === "production" && config.publicOrigin !== "https://www.framesetu.in") reject();
  if (local) {
    if (pilot && !(env.NODE_ENV === "development" && env.FRAMESETU_E2E === "1" &&
      env.FRAMESETU_LOCAL_AUTH === "1" && !env.VERCEL_ENV)) reject();
    if (env.FRAMESETU_OTP_MODE && !["dummy", "2factor-test"].includes(env.FRAMESETU_OTP_MODE)) reject();
    return { ...config, pilot, showcase, operational };
  }
  if (env.FRAMESETU_E2E || env.FRAMESETU_LOCAL_AUTH || env.FRAMESETU_TEST_DB_PORT ||
    env.FRAMESETU_LOCAL_DB_PASSWORD || env.FRAMESETU_TEST_INVITATION || env.FRAMESETU_DEV_HOST ||
    env.DIRECT_DATABASE_URL || env.BACKUP_DATABASE_URL || env.BACKUP_KEY ||
    (env.FRAMESETU_OTP_MODE && env.FRAMESETU_OTP_MODE !== "2factor")) reject();
  if (pilot || operational) {
    if (env.NODE_ENV === "development" || env.NODE_TLS_REJECT_UNAUTHORIZED === "0") reject();
    if (env.VERCEL_ENV !== (environment === "production" ? "production" : "preview") ||
      env.FRAMESETU_INDIA_RESIDENCY !== "verified" || env.FRAMESETU_OTP_MODE !== "2factor" ||
      (pilot && (environment !== "production" || !/^\+91[6-9]\d{9}$/.test(env.FRAMESETU_TEST_PHONE ?? ""))) ||
      (operational && env.FRAMESETU_TEST_PHONE)) reject();
    runtimeConnections(env, pilot);
    const required = ["TWO_FACTOR_API_KEY", "TWO_FACTOR_TEMPLATE", "TURNSTILE_SECRET_KEY",
      "NEXT_PUBLIC_TURNSTILE_SITE_KEY", "FRAMESETU_AUTH_SECRET"];
    if (operational) required.push("STAFF_ACCESS_TEAM", "STAFF_ACCESS_AUDIENCE", "CRON_SECRET", "EMAIL_JOB_SECRET",
      "SES_ACCESS_KEY_ID", "SES_SECRET_ACCESS_KEY", "SES_FROM", "R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID",
      "R2_SECRET_ACCESS_KEY", "R2_PRIVATE_BUCKET", "R2_MEDIA_BUCKET", "MEDIA_KEY", "MEDIA_GATEWAY_SECRET",
      "MEDIA_ORIGIN", "RAZORPAY_ACCOUNT_ID", "RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "RAZORPAY_WEBHOOK_SECRET");
    if (!/^[a-zA-Z0-9_-]{1,80}$/.test(env.TWO_FACTOR_TEMPLATE ?? "")) reject();
    if (required.some(key => !env[key]?.trim() || env[key] !== env[key]?.trim()) ||
      (env.FRAMESETU_AUTH_SECRET?.length ?? 0) < 32) reject();
    if (operational && (env.FRAMESETU_RECOVERY_READY !== "verified" ||
      !/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(env.STAFF_ACCESS_TEAM ?? "") ||
      !/^[a-f0-9]{32}$/.test(env.R2_ACCOUNT_ID ?? "") ||
      ![env.R2_PRIVATE_BUCKET, env.R2_MEDIA_BUCKET].every(name => /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(name ?? "")) ||
      new Set([env.CRON_SECRET, env.EMAIL_JOB_SECRET, env.MEDIA_GATEWAY_SECRET, env.RAZORPAY_WEBHOOK_SECRET,
        env.FRAMESETU_AUTH_SECRET, env.MEDIA_KEY]).size !== 6 || env.R2_MEDIA_BUCKET === env.R2_PRIVATE_BUCKET ||
      !/^[a-f0-9]{64}$/.test(env.MEDIA_KEY ?? "") || !origin.safeParse(env.MEDIA_ORIGIN).success ||
      !env.MEDIA_ORIGIN?.startsWith("https://") || !z.email().safeParse(env.SES_FROM).success ||
      !["CRON_SECRET", "MEDIA_GATEWAY_SECRET", "RAZORPAY_WEBHOOK_SECRET", "EMAIL_JOB_SECRET"].every(key => env[key]!.length >= 32) ||
      !/^acc_[a-zA-Z0-9]+$/.test(env.RAZORPAY_ACCOUNT_ID ?? "") ||
      !env.RAZORPAY_KEY_ID?.startsWith(environment === "production" ? "rzp_live_" : "rzp_test_"))) reject();
  }
  return { ...config, pilot, showcase, operational };
}
