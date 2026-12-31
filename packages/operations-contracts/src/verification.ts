import { z } from "zod";
import type { CreatorReview } from "./creator-review";

export const verificationChecks = [
  "Identity and business authority",
  "Contact ownership and permissions",
  "Service areas and availability",
  "Pricing and package terms",
  "Portfolio ownership and consent",
  "Duplicate businesses and evidence",
] as const;
const subject = { account: z.uuid(), revision: z.int().positive() };
export const verificationRequest = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("verification"), ...subject }),
  z.strictObject({
    action: z.literal("decide"), ...subject, version: z.int().nonnegative(),
    decision: z.enum(["recommend", "approved", "changes", "rejected"]),
    independent: z.literal(true), founder: z.boolean(),
    checks: z.array(z.enum(verificationChecks)).max(verificationChecks.length)
      .refine(checks => new Set(checks).size === checks.length),
    reason: z.string().trim().min(10).max(600),
  }),
]);
export type VerificationRequest = z.infer<typeof verificationRequest>;
export type Verification = {
  status: "verification";
  role: "owner" | "reviewer";
  name: string;
  account: string;
  revision: number;
  version: number;
  submitted: string;
  review: Pick<CreatorReview, "business" | "services" | "packages" | "portfolio">;
  applicant: string;
  mobileSuffix: string | null;
  channels: string[];
  policy: string;
  trial: string;
  founder: boolean;
  rehearsal: string | null;
  duplicateCount: number;
  escalation: string | null;
  recommendation?: { name: string; reason: string; date: string };
  decision?: { name: string; reason: string; date: string; outcome: "approved" | "changes" | "rejected" };
  blocked?: string;
};
