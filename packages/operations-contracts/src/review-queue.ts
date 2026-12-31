import { z } from "zod";

export const queueRequest = z.union([
  z.strictObject({ action: z.literal("queue") }),
  z.strictObject({
    action: z.literal("updateQueue"),
    account: z.uuid(),
    revision: z.int().positive(),
    version: z.int().nonnegative(),
    change: z.discriminatedUnion("type", [
      z.strictObject({ type: z.literal("assign"), target: z.enum(["owner", "reviewer", "unassigned"]) }),
      z.strictObject({ type: z.literal("priority"), urgent: z.boolean() }),
      z.strictObject({ type: z.literal("escalate"), reason: z.string().trim().min(1).max(300) }),
      z.strictObject({ type: z.literal("resolve") }),
    ]),
  }),
]);
export type QueueRequest = z.infer<typeof queueRequest>;
export type QueueItem = {
  account: string;
  revision: number;
  version: number;
  submitted: string;
  name: string;
  base: string;
  services: string[];
  assignee: "owner" | "reviewer" | "unassigned";
  urgent: boolean;
  recommended: boolean;
  rehearsal: string | null;
  escalation: string | null;
};
export type ReviewQueue = {
  status: "queue";
  role: "owner" | "reviewer";
  name: string;
  reviewer: string | null;
  items: QueueItem[];
  updated: string;
  conflict: boolean;
  rehearsalStatus?: { account: string; revision: number; outcome: "approved" | "changes" | "rejected"; reason: string };
};
