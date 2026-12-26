// Each set contains work from one creator. The cover is the first photograph.
export const portfolios = [
  {
    name: "Bharat Thakre",
    specialty: "Weddings & couples",
    photos: [
      {
        src: "/media/creators/bharat-thakre-couple.webp",
        width: 998,
        height: 1500,
        alt: "A couple in blue and white smiling at each other outdoors",
        position: "50% 36%",
      },
      {
        src: "/media/creators/bharat-thakre-garland.webp",
        width: 1200,
        height: 798,
        alt: "Hands placing a flower garland during a wedding ceremony",
        position: "50% 50%",
      },
      {
        src: "/media/creators/bharat-thakre-walk.webp",
        width: 1031,
        height: 1500,
        alt: "A couple walking beneath trees in white and magenta",
        position: "50% 34%",
      },
    ],
  },
  {
    name: "Jay Satve",
    specialty: "Portraits & live events",
    photos: [
      {
        src: "/media/creators/jay-satve-bridal.webp",
        width: 853,
        height: 1280,
        alt: "A bride in a red blouse and cream sari looking down at her jewellery",
        position: "50% 44%",
      },
      {
        src: "/media/creators/jay-satve-concert.webp",
        width: 854,
        height: 1281,
        alt: "A singer performing on stage under spotlights",
        position: "50% 42%",
      },
      {
        src: "/media/creators/jay-satve-couple.webp",
        width: 832,
        height: 1040,
        alt: "A couple lying on the grass with their hands reaching towards the camera",
        position: "50% 54%",
      },
    ],
  },
] as const;

export type Portfolio = (typeof portfolios)[number];
