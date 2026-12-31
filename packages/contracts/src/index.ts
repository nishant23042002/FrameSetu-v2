import { z } from "zod";

export const unavailableResponse = z.strictObject({
  error: z.strictObject({
    code: z.literal("NOT_IMPLEMENTED"),
    message: z.string().min(1),
  }),
});

export const apiError = unavailableResponse.parse({
  error: { code: "NOT_IMPLEMENTED", message: "This operation is not available yet." },
});

export const healthResponse = z.strictObject({ status: z.literal("ok") });

export const pilotRecipients = z.array(z.strictObject({
  profile: z.string().max(100).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  service: z.string().min(1).max(100),
})).min(1).max(3).refine(items => new Set(items.map(item => item.profile)).size === items.length);
export type PilotEnquiry = { id: string; recipients: z.infer<typeof pilotRecipients>; created: string };
