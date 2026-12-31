// Creator and licensed photographs are credited directly. Stock previews link to their Pexels sources.
// Replace with approved, credited projects when the public catalogue is available.
export const frames = [
  {
    style: "Candid",
    craft: "Photography",
    src: "/media/hero/bharat-thakre-candid.webp",
    alt: "A father lifts his smiling daughter into the air in a park",
    credit: "Bharat Thakre",
    position: "50% 0%",
  },
  {
    style: "Cinematic",
    craft: "Films",
    src: "/media/hero/31559059.webp",
    alt: "A couple walking along the shore at sunset",
    credit: "Seljan Salimova",
    source: "https://www.pexels.com/photo/romantic-couple-walking-on-sunset-beach-31559059/",
    position: "50% 63%",
  },
  {
    style: "HD Bridal",
    craft: "Makeup",
    src: "/media/hero/15789321.webp",
    alt: "A bridal portrait with red fabric and gold jewellery",
    credit: "Ajay Gill",
    source: "https://www.pexels.com/photo/bridal-wedding-portrait-15789321/",
    position: "50% 32%",
  },
  {
    style: "Editorial",
    craft: "Photography",
    src: "/media/hero/jay-satve-editorial.webp",
    alt: "A woman in a red sari and gold jewellery poses in warm light",
    credit: "Jay Satve",
    position: "50% 40%",
  },
  {
    style: "Wedding films",
    craft: "Films",
    src: "/media/hero/vivek-rathore-haldi.webp",
    alt: "A couple laughing with their foreheads together as family shower them with marigold petals",
    credit: "Vivek Rathore",
    position: "50% 60%",
  },
  {
    style: "Natural Makeup",
    craft: "Makeup",
    src: "/media/hero/32427370.webp",
    alt: "A makeup artist applying a finishing touch beside a window",
    credit: "Alexander Mass",
    source: "https://www.pexels.com/photo/bridal-makeup-preparation-in-soft-lighting-32427370/",
    position: "50% 40%",
  },
  {
    style: "Traditional",
    craft: "Photography",
    src: "/media/hero/bharat-thakre-traditional.webp",
    alt: "A couple in traditional wedding attire embrace under warm lights",
    credit: "Bharat Thakre",
    position: "50% 58%",
  },
  {
    style: "Behind the scenes",
    craft: "Films",
    src: "/media/hero/5652622.webp",
    alt: "A videographer holding a camera on a stabiliser",
    credit: "Nur Andi Ravsanjani Gusma",
    source: "https://www.pexels.com/photo/side-view-of-a-videographer-holding-a-camera-5652622/",
    position: "60% 50%",
  },
  {
    style: "Glam Makeup",
    craft: "Makeup",
    src: "/media/hero/30495792.webp",
    alt: "A bride in a red and gold ensemble with dramatic eye makeup",
    credit: "AMA International Academy",
    source: "https://www.pexels.com/photo/elegant-indian-bridal-portrait-in-traditional-attire-30495792/",
    position: "50% 30%",
  },
  {
    style: "Bridal Mehendi",
    craft: "Artists",
    src: "/media/samples/artists/11733344.webp",
    alt: "Intricate bridal mehendi across both palms",
    credit: "Rezoana Amin Rayna",
    source: "https://www.pexels.com/photo/henna-art-on-hands-of-a-bride-11733344/",
    position: "50% 50%",
  },
  {
    style: "Portrait Art",
    craft: "Artists",
    src: "/media/samples/artists/4752047.webp",
    alt: "An artist drawing a charcoal portrait by hand",
    credit: "igovar igovar",
    source: "https://www.pexels.com/photo/artist-drawing-portrait-with-pencil-on-paper-4752047/",
    position: "50% 45%",
  },
  {
    style: "Rangoli",
    craft: "Artists",
    src: "/media/samples/artists/36778018.webp",
    alt: "A colourful circular rangoli surrounded by oil lamps",
    credit: "Kunwar Singh",
    source: "https://www.pexels.com/photo/vibrant-diwali-rangoli-with-oil-lamps-36778018/",
    position: "50% 50%",
  },
] as const;

export type Frame = (typeof frames)[number];
export type Craft = Frame["craft"];

/** Draw every frame once per round. Keep the last two out of the next round's first two slots. */
export function shuffledRound(previous: readonly Frame[] = []): Frame[] {
  const pool: Frame[] = [...frames];
  const result: Frame[] = [];
  while (pool.length) {
    const recent = result.length < 2 ? previous.slice(-2) : [];
    // Frames passed from the server can be distinct objects for the same photo.
    const candidates = pool.filter((frame) => !recent.some((item) => item.src === frame.src));
    const pick = candidates[Math.floor(Math.random() * candidates.length)]!;
    result.push(pick);
    pool.splice(pool.indexOf(pick), 1);
  }
  return result;
}
