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
