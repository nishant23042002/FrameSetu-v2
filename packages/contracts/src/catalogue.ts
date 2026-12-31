export const artistGroups = [
  { key: "art", label: "Art & Handmade Creations", services: [
    { id: "art.embroidery", name: "Hand Embroidery & Textile Art" },
    { id: "art.fabric", name: "Fabric Painting" },
    { id: "art.canvas", name: "Painting & Canvas Art" },
    { id: "art.sketch", name: "Sketching & Portrait Art" },
    { id: "art.portrait", name: "Custom Portrait Artists" },
    { id: "art.gifts", name: "Handmade Gifts & Personalised Art" },
    { id: "art.calligraphy", name: "Calligraphy & Custom Name Art" },
  ] },
  { key: "mehendi", label: "Mehendi Artists", services: [
    { id: "mehendi.bridal", name: "Bridal Mehendi" },
    { id: "mehendi.engagement", name: "Engagement Mehendi" },
    { id: "mehendi.traditional", name: "Traditional Mehendi" },
    { id: "mehendi.modern", name: "Minimal & Modern Mehendi" },
    { id: "mehendi.festival", name: "Festival Mehendi" },
  ] },
  { key: "eventart", label: "Additional Artist Services", services: [
    { id: "eventart.wedding", name: "Live Wedding Painters" },
    { id: "eventart.rangoli", name: "Rangoli Artists" },
  ] },
];

// Stable service IDs are shared by discovery, private offers and future package references.
export const serviceGroups = {
  Artist: artistGroups.flatMap(group => group.services),
  Photographer: [
    { id: "photo.wedding", name: "Wedding Photography" },
    { id: "photo.prewedding", name: "Pre-wedding Photography" },
    { id: "photo.engagement", name: "Engagement Photography" },
    { id: "photo.portrait", name: "Portrait Photography" },
    { id: "photo.fashion", name: "Fashion & Model Photography" },
    { id: "photo.product", name: "Product Photography" },
    { id: "photo.food", name: "Food Photography" },
    { id: "photo.maternity", name: "Maternity Photography" },
    { id: "photo.newborn", name: "Newborn & Baby Photography" },
    { id: "photo.family", name: "Kids & Family Photography" },
    { id: "photo.corporate", name: "Corporate Photography" },
    { id: "photo.event", name: "Event Photography" },
    { id: "photo.realestate", name: "Real Estate Photography" },
    { id: "photo.drone", name: "Drone Photography" },
  ],
  Filmmaker: [
    { id: "film.wedding", name: "Wedding Films" },
    { id: "film.prewedding", name: "Pre-wedding Films" },
    { id: "film.event", name: "Event Videography" },
    { id: "film.commercial", name: "Commercial Films" },
    { id: "film.corporate", name: "Corporate Videos" },
    { id: "film.drone", name: "Drone Videography" },
    { id: "film.reels", name: "Reels & Social Media Videos" },
  ],
  "Makeup artist": [
    { id: "makeup.bridal", name: "Bridal Makeup" },
    { id: "makeup.engagement", name: "Engagement Makeup" },
    { id: "makeup.reception", name: "Reception Makeup" },
    { id: "makeup.party", name: "Party & Guest Makeup" },
    { id: "makeup.groom", name: "Groom Makeup" },
    { id: "makeup.maternity", name: "Maternity Makeup" },
    { id: "makeup.hair", name: "Hairstyling" },
    { id: "makeup.draping", name: "Saree Draping" },
    { id: "makeup.training", name: "Makeup Training" },
  ],
};

export const catalogueServices = Object.values(serviceGroups).flat();
export const serviceIds = catalogueServices.map(service => service.id);
export const familyLabels = {
  photo: "Photography", film: "Films & Videography", makeup: "Beauty & Makeup",
  ...Object.fromEntries(artistGroups.map(group => [group.key, group.label])),
};

export function serviceName(id: string, offers: readonly { service: string; customName?: string }[] = []) {
  return catalogueServices.find(item => item.id === id)?.name ??
    offers.find(item => item.service === id)?.customName ?? "Service removed";
}

export function serviceKey(name: string) {
  return name.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
}
