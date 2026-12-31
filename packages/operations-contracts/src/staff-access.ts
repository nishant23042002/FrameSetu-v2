import { z } from "zod";
import type { ReviewQueue } from "./review-queue";
import type { Verification } from "./verification";
import type { Moderation } from "./moderation";

export const staffEmail = z.email().max(254).transform(value => value.toLowerCase());
const label = z.string().trim().min(1).max(60);
const id = z.uuid();
export const staffOperationInput = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("login") }),
  z.strictObject({ type: z.literal("activate"), email: staffEmail, invitation: z.string().regex(/^[a-zA-Z0-9_-]{43}$/), label }),
  z.strictObject({ type: z.literal("add"), label }),
  z.strictObject({ type: z.literal("revoke"), id }),
  z.strictObject({ type: z.literal("invite"), email: staffEmail, name: z.string().trim().min(1).max(80) }),
  z.strictObject({ type: z.literal("assign"), id, previous: id.nullable() }),
  z.strictObject({ type: z.literal("remove"), id }),
  z.strictObject({ type: z.literal("recovery"), id }),
]);
export type StaffOperation = z.infer<typeof staffOperationInput>;
const encoded = z.string().min(1).max(24000).regex(/^[A-Za-z0-9_-]+$/);
const proof = z.strictObject({
  id: encoded, rawId: encoded, type: z.literal("public-key"), clientExtensionResults: z.unknown(),
  authenticatorAttachment: z.enum(["platform", "cross-platform"]).optional(),
  response: z.object({
    clientDataJSON: encoded, attestationObject: encoded.optional(), authenticatorData: encoded.optional(),
    signature: encoded.optional(), userHandle: encoded.optional(),
  }),
});
export const staffAction = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("begin"), operation: staffOperationInput }),
  z.strictObject({ action: z.literal("finish"), response: proof }),
  z.strictObject({ action: z.literal("recover"), email: staffEmail }),
  z.strictObject({ action: z.literal("activity") }),
  z.strictObject({ action: z.literal("logout") }),
  z.strictObject({ action: z.literal("everywhere") }),
]);
export type StaffAction = z.infer<typeof staffAction>;
export type StaffDevice = { id: string; label: string; created: string; used: string | null; current: boolean };
export type StaffMember = {
  id: string; name: string; email: string; role: "owner" | "reviewer"; assigned: boolean;
  lastSignIn: string | null; invitation: string | null; keys: number; recovery: string | null;
};
export type StaffState = { expiresAt?: string } & (
  | ReviewQueue | Verification | Moderation
  | { status: "guest" | "expired" | "invalid" | "unavailable" | "conflict" | "updated" | "requested" }
  | { status: "challenge"; registration: boolean; options: unknown }
  | { status: "invited"; invitation: string }
  | { status: "team"; members: StaffMember[]; name: string }
  | {
      status: "signedIn";
      name: string;
      role: string;
      email: string;
      verifiedAt: string;
      devices?: StaffDevice[];
      queueCount?: number;
      moderationCount?: number;
      activity?: { action: string; time: string }[];
    });
