import { z } from "zod";

export function tidyPlace(value: string) {
  return value.normalize("NFC").trim().replace(/\s+/g, " ").replace(/\s*,\s*/g, ", ");
}

export function placeKey(value: string) {
  return tidyPlace(value).toLowerCase();
}

export function distinctPlaces(values: readonly string[]) {
  const seen = new Set<string>();
  return values.filter(value => {
    const key = placeKey(value);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export const eventPinPattern = "[1-9][0-9]{5}";

export const placeName = z.string().transform(tidyPlace).pipe(z.string().max(70)
  .regex(/^[\p{L}\p{M}\p{N} .’'()&-]+(?:, [\p{L}\p{M} .’'()-]+)?$/u)
  .refine(value => /\p{L}/u.test(value.split(",")[0]!)));
