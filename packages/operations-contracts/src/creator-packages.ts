import { z } from "zod";
import { placeKey } from "@framesetu/contracts/locations";
import { priceUnits, serviceReference as service, type CreatorOffer } from "./creator-services";

const price = z.string().regex(/^\d{0,9}$/);
const note = z.string().trim().max(500);
const entry = z.strictObject({
  id: z.union([z.literal(""), z.uuid()]),
  title: z.string().trim().max(100),
  service,
  additional: z.array(service).max(53),
  mode: z.enum(["fixed", "range"]),
  min: price,
  max: price,
  unit: z.enum(priceUnits),
  duration: note,
  includes: note,
  excludes: note,
  travel: note,
  extras: note,
  advance: note,
  cancellation: note,
  details: z.record(z.string().max(40), z.string().trim().max(150)).refine(value => Object.keys(value).length <= 12),
}).refine(item => new Set([item.service, ...item.additional]).size === item.additional.length + 1);

export const creatorPackages = z.array(entry).max(30)
  .refine(items => new Set(items.map(item => item.id)).size === items.length);
export const creatorPackagesSave = z.strictObject({
  action: z.literal("savePackages"),
  scope: z.string().regex(/^[a-f0-9]{64}$/),
  revision: z.int().min(0),
  items: creatorPackages,
});
export type CreatorPackage = z.infer<typeof entry>;
export type CreatorPackages = { items: CreatorPackage[]; revision: number; complete: boolean };

export function packageCoverage(item: CreatorPackage, offers: CreatorOffer[]) {
  const selected = [item.service, ...item.additional];
  const local = offers.filter(offer => selected.includes(offer.service) &&
    !(offer.delivery.length === 1 && offer.delivery[0] === "Remote"));
  return local[0]?.towns.filter(town => local.every(offer => offer.towns.some(area => placeKey(area) === placeKey(town))));
}

export function packageIssue(item: CreatorPackage, offers: CreatorOffer[]) {
  const services = [item.service, ...item.additional];
  if (services.some(id => !offers.some(offer => offer.service === id))) return "Choose services from your saved offers.";
  if (!item.title.trim()) return "Enter a package name.";
  if (Number(item.min) <= 0) return "Enter a positive price.";
  if (item.mode === "range" && Number(item.max) <= Number(item.min)) return "Enter a higher maximum price.";
  if (!item.includes.trim()) return "Describe what’s included.";
  if (item.additional.length && packageCoverage(item, offers)?.length === 0) return "Choose services with a shared town.";
  return "";
}
