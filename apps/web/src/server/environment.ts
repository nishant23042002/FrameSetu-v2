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
  for (const url of urls) {
    const local = ["127.0.0.1", "localhost"].includes(url.hostname);
    if (config.environment === "local" ? !local : local || url.protocol !== "https:") {
      ctx.addIssue({ code: "custom", message: "Origin does not match the environment" });
    }
  }
});

export function readEnvironment(env: Record<string, string | undefined>) {
  const environment = env.FRAMESETU_ENV ?? "local";
  if (env.VERCEL_ENV && (env.VERCEL_ENV === "production" ? environment !== "production" : environment !== "staging")) {
    throw new Error("Deployment environment mismatch");
  }
  const local = environment === "local";
  return schema.parse({
    environment,
    publicOrigin: env.FRAMESETU_PUBLIC_ORIGIN ?? (local ? "http://localhost:3000" : undefined),
    staffOrigin: env.FRAMESETU_STAFF_ORIGIN ?? (local ? "http://127.0.0.1:3000" : undefined),
  });
}
