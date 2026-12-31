import { z } from "zod";
import type { CreatorAccount, CreatorBusiness, CreatorServices, CreatorPackages, Portfolio, CreatorContact } from "./index";

export const trialVersion = "preview-v1";
const scope = z.string().regex(/^[a-f0-9]{64}$/);
export const creatorReviewAction = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("submitApplication"), scope, revision: scope, version: z.literal(trialVersion),
    authority: z.literal(true), accurate: z.literal(true), publication: z.literal(true), trial: z.literal(true),
  }),
  z.strictObject({ action: z.literal("withdrawApplication"), scope, revision: z.int().positive() }),
]);

export type CreatorReviewAction = z.infer<typeof creatorReviewAction>;
export type Submission = {
  revision: number;
  date: string;
  decision?: { outcome: "approved" | "changes" | "rejected"; reason: string; date: string };
};
export type SubmissionHistory = Submission & { withdrawnAt: string | null };
export type CreatorReview = {
  account: CreatorAccount;
  business: CreatorBusiness;
  services: CreatorServices;
  packages: CreatorPackages;
  portfolio: Portfolio;
  contact: CreatorContact;
  prepared: string[];
  revision: string;
  submitted?: Submission;
};
