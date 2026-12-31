import { z } from "zod";
import { catalogueServices, familyLabels, serviceIds, serviceKey } from "@framesetu/contracts/catalogue";
import { distinctPlaces, placeName } from "@framesetu/contracts/locations";
export { placeKey, placeName } from "@framesetu/contracts/locations";
export { serviceName } from "@framesetu/contracts/catalogue";
export const serviceAreas = z.array(placeName).max(30).transform(distinctPlaces);

export const priceUnits = ["per hour", "per day", "per event", "per project", "per person", "per look", "per session", "per course", "per hand", "per item"] as const;
export const deliveryMethods = ["At venue", "At studio", "At home", "Remote"] as const;
const price = z.string().regex(/^\d{0,9}$/);
export const serviceReference = z.string().refine(id => {
  if (serviceIds.includes(id)) return true;
  const [family, custom, key, extra] = id.split(".");
  return Object.hasOwn(familyLabels, family!) && custom === "custom" && extra === undefined && /^[0-9a-f]{32}$/.test(key ?? "");
});
export const customServiceName = z.string().trim().max(80)
  .regex(/^[\p{L}\p{M}\p{N} &’'().,+/-]+$/u)
  .refine(name => /\p{L}/u.test(name) && !catalogueServices.some(item => serviceKey(item.name) === serviceKey(name)));
const offer = z.strictObject({
  service: serviceReference,
  customName: customServiceName.optional(),
  speciality: z.string().trim().max(100),
  min: price,
  max: price,
  unit: z.enum(priceUnits),
  delivery: z.array(z.enum(deliveryMethods)).max(deliveryMethods.length),
  towns: serviceAreas,
  factors: z.string().trim().max(300),
  availability: z.string().trim().max(300),
}).refine(item => Boolean(item.customName) === item.service.includes(".custom."));

export const creatorOffers = z.array(offer).max(serviceIds.length + 10)
  .refine(offers => new Set(offers.map(item => item.service)).size === offers.length)
  .refine(offers => {
    const custom = offers.flatMap(item => item.customName ? [serviceKey(item.customName)] : []);
    return custom.length <= 10 && new Set(custom).size === custom.length;
  });
export const creatorServicesSave = z.strictObject({
  action: z.literal("saveServices"),
  scope: z.string().regex(/^[a-f0-9]{64}$/),
  revision: z.int().min(0),
  offers: creatorOffers,
});
export type CreatorOffer = z.infer<typeof offer>;
export type CreatorServices = { offers: CreatorOffer[]; revision: number; complete: boolean };

export function offerIssue(item: CreatorOffer) {
  if (!item.speciality.trim()) return "Describe your speciality.";
  if (Number(item.min) <= 0) return "Enter a starting price above zero.";
  if (item.max && Number(item.max) <= Number(item.min)) return "Enter a higher maximum or leave it blank.";
  if (!item.delivery.length) return "Choose a delivery method.";
  if (!item.towns.length && !(item.delivery.length === 1 && item.delivery[0] === "Remote")) return "Select a town for in-person work.";
  if (!item.factors.trim()) return "Explain what changes the price.";
  return "";
}

export function servicesComplete(offers: CreatorOffer[]) {
  return offers.length > 0 && offers.every(item => !offerIssue(item));
}
