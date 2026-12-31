import { PinIcon } from "../../../features/header/icons";
import { ChartIcon, EyeIcon, FlagIcon, InboxIcon, LifebuoyIcon, WalletIcon } from "./icons";

/** The work areas in the order the console lists them. Both roles get the first two; the rest are the owner's and not built yet. */
export const reviewAreas = [
  ["Review queue", "Track submitted applications by waiting time, priority and escalation.", InboxIcon],
  ["Moderation & appeals", "Review assigned reports and appeals. Escalate conflicts to an independent reviewer.", FlagIcon],
] as const;

export const ownerAreas = [
  ["Creator oversight", "Assign reviews, oversee decisions and handle escalations.", EyeIcon],
  ["Support & privacy", "Resolve disputes, recovery requests and privacy cases.", LifebuoyIcon],
  ["Subscriptions & finance", "Manage trial eligibility, billing, refunds and listing visibility.", WalletIcon],
  ["Catalogue & locations", "Review new services and towns, and manage regional expansion.", PinIcon],
  ["Reports & history", "Review platform trends and trace sensitive actions.", ChartIcon],
] as const;
