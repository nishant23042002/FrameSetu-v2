import type { Craft } from "./creators";

// The V2 service catalogue includes services before the first creator lists an offer.
export const catalogue: Record<Craft, readonly string[]> = {
  Photographer: [
    "Wedding Photography",
    "Pre-wedding Photography",
    "Engagement Photography",
    "Portrait Photography",
    "Fashion & Model Photography",
    "Product Photography",
    "Food Photography",
    "Maternity Photography",
    "Newborn & Baby Photography",
    "Kids & Family Photography",
    "Corporate Photography",
    "Event Photography",
    "Real Estate Photography",
    "Drone Photography",
  ],
  Filmmaker: [
    "Wedding Films",
    "Pre-wedding Films",
    "Event Videography",
    "Commercial Films",
    "Corporate Videos",
    "Drone Videography",
    "Reels & Social Media Videos",
  ],
  "Makeup artist": [
    "Bridal Makeup",
    "Engagement Makeup",
    "Reception Makeup",
    "Party & Guest Makeup",
    "Groom Makeup",
    "Maternity Makeup",
    "Hairstyling",
    "Saree Draping",
    "Makeup Training",
  ],
};
