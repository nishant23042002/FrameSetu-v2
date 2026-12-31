import { serviceGroups } from "@framesetu/contracts/catalogue";
import type { Craft } from "./creators";

export const catalogue: Record<Craft, readonly string[]> = {
  Photographer: serviceGroups.Photographer.map(service => service.name),
  Filmmaker: serviceGroups.Filmmaker.map(service => service.name),
  "Makeup artist": serviceGroups["Makeup artist"].map(service => service.name),
  Artist: serviceGroups.Artist.map(service => service.name),
};
