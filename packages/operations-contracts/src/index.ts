import { z } from "zod";

// Internal deployment checks carry no user data or database instructions.
export const operationRequest = z.strictObject({
  operation: z.literal("health"),
  requestId: z.uuid(),
});
