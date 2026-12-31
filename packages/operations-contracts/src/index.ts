import { z } from "zod";
import { pilotRecipients, type PilotEnquiry } from "@framesetu/contracts";
export type { PilotEnquiry } from "@framesetu/contracts";
import { placeName, serviceAreas } from "./creator-services";
export * from "./creator-services";
export * from "./creator-packages";
export * from "./creator-portfolio";
export * from "./creator-contact";
export * from "./creator-review";
export * from "./staff-access";
export * from "./review-queue";
export * from "./verification";
export * from "./moderation";

// Internal deployment checks carry no user data or database instructions.
export const operationRequest = z.strictObject({
  operation: z.literal("health"),
  requestId: z.uuid(),
});

const digest = z.string().regex(/^[a-f0-9]{64}$/);
export const creatorPolicyVersion = "preview-v1";
export const creatorAccountFields = z.strictObject({
  name: z.string().trim().max(80).regex(/^[\p{L}\p{M} .’'-]*$/u),
  email: z.union([z.literal(""), z.email().max(254)]),
  recovery: z.string().trim().max(254).optional(),
  language: z.enum(["en", "mr"]),
  terms: z.boolean(),
  privacy: z.boolean(),
});
export const creatorAccountSave = z.strictObject({
  action: z.literal("saveAccount"),
  scope: digest,
  revision: z.int().min(0),
  version: z.literal(creatorPolicyVersion),
  fields: creatorAccountFields,
});
export type CreatorAccountFields = z.infer<typeof creatorAccountFields>;
export type CreatorAccount = CreatorAccountFields & { revision: number; mobileSuffix: string | null; complete: boolean };

export const businessImageLimit = 3 * 1024 * 1024;
const businessImage = z.union([z.literal(""), z.string().max(businessImageLimit * 4 / 3 + 32)
  .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/)]);
export const creatorBusinessFields = z.strictObject({
  name: z.string().trim().max(90),
  contact: z.string().trim().max(80).regex(/^[\p{L}\p{M} .’'-]*$/u),
  kind: z.enum(["individual", "studio"]),
  base: z.union([z.literal(""), placeName]),
  secondaryBases: serviceAreas.optional(),
  coverage: serviceAreas,
  introduction: z.string().trim().max(500),
  portrait: businessImage,
  cover: businessImage,
});
export const creatorBusinessSave = z.strictObject({
  action: z.literal("saveBusiness"),
  scope: digest,
  revision: z.int().min(0),
  fields: creatorBusinessFields,
});
export type CreatorBusinessFields = z.infer<typeof creatorBusinessFields>;
export type CreatorBusiness = CreatorBusinessFields & { revision: number; complete: boolean };

export function businessComplete(fields: CreatorBusinessFields) {
  return Boolean(fields.name && /\p{L}/u.test(fields.contact) && fields.base && fields.coverage.length &&
    fields.introduction && fields.portrait && fields.cover);
}
const token = z.object({ token: digest });
const profile = z.string().max(100).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
export const pilotEnquiryRequest = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("list") }),
  z.strictObject({ action: z.literal("save"), id: z.uuid(), recipients: pilotRecipients, scope: digest }),
  z.strictObject({ action: z.literal("remove"), id: z.uuid(), scope: digest }),
]);
export const savedRequest = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("list") }),
  z.strictObject({ action: z.literal("save"), profiles: z.array(profile).min(1).max(100), scope: digest }),
  z.strictObject({ action: z.literal("remove"), profile, scope: digest }),
]);
export const preference = z.enum(["reminders", "reviews", "areaAlerts", "news"]);
export const settingsRequest = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("read") }),
  z.strictObject({ action: z.literal("name"), name: z.string().trim().max(80), scope: digest }),
  z.strictObject({ action: z.literal("preference"), key: preference, value: z.boolean(), scope: digest }),
]);
export type Settings = { name: string } & Record<z.infer<typeof preference>, boolean>;
export const deviceRequest = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("list") }),
  z.strictObject({ action: z.literal("approve"), pairing: digest }),
  z.strictObject({ action: z.literal("finish"), session: digest, credential: digest }),
  z.strictObject({ action: z.literal("remove"), id: z.uuid() }),
  z.strictObject({ action: z.literal("everywhere") }),
]);
export type Device = { id: string; label: string; current: boolean; active: boolean; lastUsed: string; expires: string };
const browser = { credential: digest, label: z.string().max(60), pairing: digest };
export const customerOperationRequest = z.discriminatedUnion("operation", [
  token.extend({ operation: z.literal("devices"), request: deviceRequest }),
  token.extend({ operation: z.literal("settings"), request: settingsRequest }),
  token.extend({ operation: z.literal("pilotEnquiries"), request: pilotEnquiryRequest }),
  token.extend({ operation: z.literal("saved"), request: savedRequest }),
  token.extend({ operation: z.literal("start"), phone: digest, client: digest, mode: z.enum(["dev", "2factor"]), proof: z.union([digest, z.literal("")]) }),
  token.extend({ operation: z.literal("attach"), proof: digest }),
  token.extend({ operation: z.literal("attempt") }),
  token.extend({ operation: z.literal("verified"), session: digest, ...browser }),
  token.extend({ operation: z.literal("register"), session: digest, name: z.string().max(80), terms: z.literal(true), ...browser }),
  token.extend({ operation: z.literal("status") }),
  token.extend({ operation: z.literal("logout") }),
]);
export type CustomerOperation = z.infer<typeof customerOperationRequest>;
export type CustomerResult = {
  status: "ok" | "expired" | "limited" | "register" | "signedIn" | "guest" | "pending" | "approved";
  devices?: Device[];
  proof?: string;
  mode?: string;
  saved?: string[];
  enquiries?: PilotEnquiry[];
  settings?: Settings;
  retryAfter?: number;
};
