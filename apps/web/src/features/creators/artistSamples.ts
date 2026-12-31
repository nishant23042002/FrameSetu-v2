import type { Creator, Photo } from "./creators";

function stock(id: number, width: number, height: number, alt: string, position = "50% 50%"): Photo {
  return { src: "/media/samples/artists/" + id + ".webp", width, height, alt, position };
}

export const artistSamples: Creator[] = [
  {
    slug: "indigo-and-paper",
    name: "Indigo & Paper",
    craft: "Artist",
    base: "Alibag",
    covers: ["Pen", "Roha", "Murud"],
    services: [
      { name: "Custom Portrait Artists", short: "Portraits", price: [1800, 6500], unit: "per item",
        photo: stock(4752047, 987, 1350, "A charcoal portrait in progress") },
      { name: "Sketching & Portrait Art", short: "Sketches", price: [900, 2500], unit: "per item",
        photo: stock(12453225, 1080, 810, "A pencil portrait on a drawing board") },
      { name: "Painting & Canvas Art", short: "Canvas", price: [3500, 16000], unit: "per project",
        photo: stock(6607786, 900, 1350, "A still life on an easel in a studio") },
    ],
    samplePackage: {
      title: "Two portraits, one frame", price: 4800,
      description: "Two A5 charcoal portraits, one proof revision and a shared frame. Allow two weeks for delivery.",
    },
  },
  {
    slug: "mogra-mehendi",
    name: "Mogra Mehendi",
    craft: "Artist",
    base: "Roha",
    covers: ["Alibag", "Mangaon", "Pali", "Pen"],
    services: [
      { name: "Bridal Mehendi", short: "Bridal", price: [3500, 12000], unit: "per event",
        photo: stock(11733344, 1080, 720, "Intricate bridal mehendi on both palms") },
      { name: "Engagement Mehendi", short: "Engagement", price: [700, 1800], unit: "per hand",
        photo: stock(29311978, 900, 1350, "Henna motifs with bangles and embroidered fabric", "50% 36%") },
      { name: "Traditional Mehendi", short: "Traditional", price: [450, 1200], unit: "per hand",
        photo: stock(6011748, 900, 1350, "A mehendi artist applying a design to a hand") },
    ],
    samplePackage: {
      title: "Bridal mehendi at home", price: 8500,
      description: "Both hands to the elbows, feet to the ankles and a design consultation. Home service in Roha. Travel quoted separately.",
    },
  },
  {
    slug: "aangan-colour-studio",
    name: "Aangan Colour Studio",
    craft: "Artist",
    base: "Panvel",
    covers: ["Kharghar", "Karjat", "Mumbai", "Alibag"],
    services: [
      { name: "Rangoli Artists", short: "Rangoli", price: [2500, 9500], unit: "per event",
        photo: stock(36778018, 1012, 1350, "A circular rangoli bordered by oil lamps") },
      { name: "Live Wedding Painters", short: "Live art", price: [18000, 45000], unit: "per event",
        photo: stock(8973274, 900, 1350, "An artist painting on a canvas at an easel") },
      { name: "Painting & Canvas Art", short: "Canvas", price: [4500, 18000], unit: "per project",
        photo: stock(8382317, 1080, 721, "Blue paint brushed across a canvas") },
    ],
    samplePackage: {
      title: "Welcome rangoli", price: 6500,
      description: "A six-foot entrance design, colour planning, materials and two hours of setup at the venue. Travel outside Panvel is extra.",
    },
  },
];
