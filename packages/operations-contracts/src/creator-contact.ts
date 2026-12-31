import { z } from "zod";

const mobile = z.string().regex(/^[6-9]\d{9}$/);
const common = { scope: z.string().regex(/^[a-f0-9]{64}$/), revision: z.int().min(0) };
export const contactFields = z.strictObject({
  notify: z.boolean(),
  secondary: z.union([z.literal(""), z.email().max(254)]),
  mobile: z.union([z.literal(""), mobile]),
  call: z.boolean(),
  whatsapp: z.boolean(),
}).refine(fields => fields.mobile || (!fields.call && !fields.whatsapp));

export const creatorContactAction = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("saveContact"), ...common, fields: contactFields }),
  z.strictObject({ action: z.literal("startContact"), ...common, mobile }),
  z.strictObject({ action: z.literal("verifyContact"), ...common, mobile, code: z.string().regex(/^\d{6}$/) }),
]);

export type ContactFields = z.infer<typeof contactFields>;
export type CreatorContactAction = z.infer<typeof creatorContactAction>;
export type CreatorContact = ContactFields & { revision: number; mobileSuffix: string | null };
