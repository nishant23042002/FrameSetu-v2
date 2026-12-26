import type { Creator, Photo } from "./creators";

const photo = (src: string, width: number, height: number, alt: string, position: string): Photo =>
  ({ src: `/media/${src}.webp`, width, height, alt, position });

// Licensed stock, standing in until real creators join. Never credited to the sample studios below.
const photos = {
  marathiCouple: photo("hero/20738717", 1120, 1680, "A Marathi couple in purple and white holding hands on a tree-lined road", "50% 52%"),
  sunset: photo("hero/31559059", 1120, 1680, "A couple walking along the shore at sunset", "50% 72%"),
  redBride: photo("hero/15789321", 1118, 1680, "A bride looking down, in a red veil and gold jewellery", "42% 34%"),
  gardenCouple: photo("hero/18593312", 1120, 1680, "A couple in ivory and pink laughing together in a garden", "50% 46%"),
  yellowSmoke: photo("hero/30891939", 1344, 1680, "A couple in yellow celebrating under yellow smoke", "46% 46%"),
  emeraldBride: photo("hero/30495792", 1120, 1680, "A bride in red and gold with dramatic eye makeup", "46% 24%"),
  cameraman: photo("hero/5652622", 1440, 810, "A videographer holding a camera on a stabiliser", "62% 50%"),
  windowMakeup: photo("hero/32427370", 1120, 1680, "A makeup artist applying a finishing touch beside a window", "42% 30%"),
  petalShower: photo("samples/petal-shower", 1080, 1350, "Family in yellow showering a seated couple with rose petals", "46% 62%"),
  brideInPetals: photo("samples/bride-in-petals", 1080, 1350, "A smiling bride in pink as rose petals fall", "56% 32%"),
  coupleInPetals: photo("samples/couple-in-petals", 1080, 1350, "A couple leaning together as rose petals fall", "46% 66%"),
  haldiRoses: photo("samples/haldi-roses", 1080, 1350, "A couple laughing at their haldi, surrounded by roses", "48% 44%"),
  weddingGuest: photo("samples/wedding-guest", 1080, 1350, "A laughing woman in blush pink and a pearl necklace", "52% 32%"),
  confetti: photo("samples/confetti", 1080, 1350, "Wedding guests in sunglasses dancing under confetti", "44% 70%"),
  guestsClapping: photo("samples/guests-clapping", 1080, 1126, "Women in bright saris clapping under confetti", "56% 40%"),
  raigadFort: photo("locations/raigad-fort", 1440, 960, "Raigad Fort seen from the air", "56% 50%"),
};

/** Placeholder studios for the preview. Replace each one with a published creator profile. */
export const samples: readonly Creator[] = [
  {
    slug: "tamarind-lane-studio",
    name: "Tamarind Lane Studio",
    craft: "Photographer",
    base: "Alibag",
    covers: ["Pen", "Roha", "Murud"],
    services: [
      { name: "Wedding Photography", short: "Wedding", price: [20000, 55000], unit: "per event", photo: photos.marathiCouple },
      { name: "Engagement Photography", short: "Engagement", price: [10000, 24000], unit: "per event", photo: photos.coupleInPetals },
      { name: "Event Photography", short: "Event", price: [12000, 30000], unit: "per event", photo: photos.confetti },
    ],
  },
  {
    slug: "blue-jetty-pictures",
    name: "Blue Jetty Pictures",
    craft: "Photographer",
    base: "Murud",
    covers: ["Alibag", "Roha"],
    services: [
      { name: "Pre-wedding Photography", short: "Pre-wedding", price: [9000, 20000], unit: "per session", photo: photos.gardenCouple },
      { name: "Wedding Photography", short: "Wedding", price: [22000, 50000], unit: "per event", photo: photos.haldiRoses },
      { name: "Event Photography", short: "Event", price: [10000, 25000], unit: "per event", photo: photos.petalShower },
    ],
  },
  {
    slug: "marigold-hour",
    name: "Marigold Hour",
    craft: "Photographer",
    base: "Mangaon",
    covers: ["Roha", "Pali", "Murud"],
    services: [
      { name: "Wedding Photography", short: "Wedding", price: [18000, 45000], unit: "per event", photo: photos.yellowSmoke },
      { name: "Event Photography", short: "Event", price: [9000, 22000], unit: "per event", photo: photos.guestsClapping },
      { name: "Pre-wedding Photography", short: "Pre-wedding", price: [7000, 16000], unit: "per session", photo: photos.coupleInPetals },
    ],
  },
  {
    slug: "monsoon-reel",
    name: "Monsoon Reel",
    craft: "Filmmaker",
    base: "Panvel",
    covers: ["Pen", "Karjat", "Alibag", "Mumbai"],
    services: [
      { name: "Pre-wedding Films", short: "Pre-wedding", price: [15000, 35000], unit: "per project", photo: photos.sunset },
      { name: "Wedding Films", short: "Wedding", price: [40000, 95000], unit: "per event", photo: photos.petalShower },
      { name: "Event Videography", short: "Event", price: [16000, 38000], unit: "per event", photo: photos.confetti },
    ],
  },
  {
    slug: "long-take-films",
    name: "Long Take Films",
    craft: "Filmmaker",
    base: "Kharghar",
    covers: ["Panvel", "Karjat", "Mumbai"],
    services: [
      { name: "Event Videography", short: "Event", price: [18000, 45000], unit: "per event", photo: photos.cameraman },
      { name: "Wedding Films", short: "Wedding", price: [45000, 98000], unit: "per event", photo: photos.haldiRoses },
      { name: "Drone Videography", short: "Drone", price: [8000, 20000], unit: "per day", photo: photos.raigadFort },
    ],
  },
  {
    slug: "kesar-and-kohl",
    name: "Kesar & Kohl",
    craft: "Makeup artist",
    base: "Pen",
    covers: ["Alibag", "Roha", "Panvel"],
    services: [
      { name: "Bridal Makeup", short: "Bridal", price: [12000, 30000], unit: "per look", photo: photos.redBride },
      { name: "Engagement Makeup", short: "Engagement", price: [6000, 15000], unit: "per look", photo: photos.brideInPetals },
      { name: "Party & Guest Makeup", short: "Party", price: [2500, 6000], unit: "per person", photo: photos.weddingGuest },
    ],
  },
  {
    slug: "vermilion-room",
    name: "Vermilion Room",
    craft: "Makeup artist",
    base: "Alibag",
    covers: ["Murud", "Pen", "Roha"],
    services: [
      { name: "Bridal Makeup", short: "Bridal", price: [15000, 38000], unit: "per look", photo: photos.emeraldBride },
      { name: "Hairstyling", short: "Hair", price: [2000, 5000], unit: "per person", photo: photos.weddingGuest },
      { name: "Saree Draping", short: "Draping", price: [1000, 3000], unit: "per person", photo: photos.marathiCouple },
    ],
  },
  {
    slug: "window-light-beauty",
    name: "Window Light Beauty",
    craft: "Makeup artist",
    base: "Roha",
    covers: ["Pali", "Mangaon", "Pen"],
    services: [
      { name: "Bridal Makeup", short: "Bridal", price: [10000, 24000], unit: "per look", photo: photos.windowMakeup },
      { name: "Engagement Makeup", short: "Engagement", price: [5000, 12000], unit: "per look", photo: photos.brideInPetals },
      { name: "Party & Guest Makeup", short: "Party", price: [2000, 5000], unit: "per person", photo: photos.weddingGuest },
    ],
  },
];
