// Local preview collection. Published projects can supply the same fields later.
export const works = [
  {
    src: "/media/inspiration/jay-satve-golden-hour.webp",
    width: 832,
    height: 1040,
    title: "Golden hour",
    creator: "Jay Satve",
    style: "Editorial",
    alt: "A couple looking at each other with sunlight between their faces",
  },
  {
    src: "/media/inspiration/bharat-thakre-wedding-details.webp",
    width: 1440,
    height: 958,
    title: "Wedding details",
    creator: "Bharat Thakre",
    style: "Traditional",
    alt: "A gold pendant resting on a green leaf held between two hands",
  },
  {
    src: "/media/inspiration/jay-satve-bridal-portrait.webp",
    width: 853,
    height: 1280,
    title: "Bridal portrait",
    creator: "Jay Satve",
    style: "Editorial",
    alt: "A bride in a red sari and gold jewellery against a warm brown backdrop",
  },
  {
    src: "/media/inspiration/bharat-thakre-garden-twirl.webp",
    width: 1085,
    height: 1620,
    title: "Garden twirl",
    creator: "Bharat Thakre",
    style: "Candid",
    alt: "A couple dancing beneath trees, their hands raised for a twirl",
  },
  {
    src: "/media/inspiration/jay-satve-on-stage.webp",
    width: 854,
    height: 1281,
    title: "On stage",
    creator: "Jay Satve",
    style: "Candid",
    alt: "A singer lifting one hand towards the crowd under purple stage lights",
  },
  {
    src: "/media/inspiration/bharat-thakre-evening-portrait.webp",
    width: 1078,
    height: 1620,
    title: "Evening portrait",
    creator: "Bharat Thakre",
    style: "Traditional",
    alt: "A couple in green and pink holding each other beneath glowing lamps",
  },
] as const;

export type Work = (typeof works)[number];
