import { z } from "zod";

export const targets = ["Profile", "Asset", "Review", "Complaint"] as const;
export const categories = ["Safety", "Privacy", "Image used without permission", "Impersonation",
  "Misleading price or quote", "Unwanted messages", "Abuse", "Something else"] as const;
const reason = z.string().trim().min(10).max(600);
const change = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("assign"), to: z.enum(["owner", "reviewer", "unassigned"]) }),
  z.strictObject({ type: z.literal("investigate") }),
  z.strictObject({ type: z.literal("restrict"), reason }),
  z.strictObject({ type: z.literal("dismiss"), reason, independent: z.literal(true) }),
  z.strictObject({ type: z.literal("uphold"), reason, independent: z.literal(true) }),
  z.strictObject({ type: z.literal("appeal"), reason }),
  z.strictObject({ type: z.literal("reverse"), reason, independent: z.literal(true) }),
]);
export const moderationRequest = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("moderation") }),
  z.strictObject({
    action: z.literal("intake"), id: z.uuid(), target: z.enum(targets), category: z.enum(categories),
    subject: z.string().trim().min(2).max(100), evidence: z.string().trim().min(2).max(100), summary: reason,
  }),
  z.strictObject({ action: z.literal("moderate"), id: z.uuid(), version: z.int().positive(), change }),
]);
export type ModerationRequest = z.infer<typeof moderationRequest>;
export type ModerationChange = z.infer<typeof change>;
export type ModerationCase = {
  id: string; subject: string; target: string; category: string; evidence: string; summary: string;
  urgent: boolean; restricted: boolean; sample: boolean; version: number; received: string;
  stage: "received" | "investigating" | "decided" | "appeal" | "resolved";
  assigned: "owner" | "reviewer" | "unassigned";
  canDecide: boolean;
  events: { action: string; reason: string; name: string; time: string }[];
};
export type Moderation = {
  status: "moderation";
  role: "owner" | "reviewer";
  name: string;
  reviewer: string | null;
  cases: ModerationCase[];
};
