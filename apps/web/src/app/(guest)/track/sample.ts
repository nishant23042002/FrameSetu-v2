import { samples } from "../../../features/creators/samples";
import { routes } from "../../../features/header/content";

export const eventDate = "22 March 2027";
export const sampleReference = "FS-DEMO-1042";

export const money = (amount: number) => "₹" + amount.toLocaleString("en-IN");
export const quoteHref = (id: string) => `${routes.privatePreview}/quote/${id}`;

const coverage = [
  { label: "Ceremony and reception", amount: 32000 },
  { label: "Travel to Alibag", amount: 2000 },
  { label: "Family portrait session", amount: 4000 },
];

const terms = {
  delivery: "Private gallery within 30 days",
  travel: "Round trip within Alibag included",
  extras: "₹2,500 per hour by agreement",
  rescheduling: "Subject to studio availability",
  excluded: ["Video and drone footage", "Printed albums and extra hours"],
};

const quotes = [
  { id: "1", version: 1, date: "12 Feb", expiry: "19 February 2027", items: coverage, advance: 10000 },
  { id: "2", version: 2, date: "14 Feb", expiry: "21 February 2027", advance: 12000,
    items: [...coverage, { label: "Second photographer · evening", amount: 4000 }] },
].map((quote) => ({
  ...terms,
  ...quote,
  included: ["Full-day photography", "Family portraits and 350 edited photos",
    ...(quote.version === 2 ? ["Second photographer for the evening"] : [])],
  excluded: [...terms.excluded, ...(quote.version === 1 ? ["Second photographer"] : [])],
  total: quote.items.reduce((sum, item) => sum + item.amount, 0) }));

type Reply = {
  slug: string;
  message?: string;
  quotes: typeof quotes;
};

// Fictional replies from sample studios, independent of any enquiry form data.
const replies: Reply[] = [
  {
    slug: "tamarind-lane-studio",
    message: "We’re available for your wedding in Alibag. The revised quote includes a second photographer for the evening ceremony.",
    quotes,
  },
  {
    slug: "blue-jetty-pictures",
    message: "Could you confirm the ceremony start time and whether you’d like us to cover the reception too?",
    quotes: [],
  },
  {
    slug: "marigold-hour",
    message: "We can cover the full day with one photographer and deliver your gallery in three weeks.",
    quotes: [{
      ...terms, id: "marigold-1", version: 1, date: "15 Feb", expiry: "22 February 2027", advance: 9000,
      items: [{ label: "Ceremony and reception", amount: 30000 }, { label: "Travel to Alibag", amount: 2000 },
        { label: "Family portrait session", amount: 4000 }],
      total: 36000,
      included: ["Full-day photography", "Family portraits and 250 edited photos"],
      excluded: [...terms.excluded, "Second photographer"],
      delivery: "Private gallery within 21 days",
      extras: "₹2,000 per hour by agreement",
    }],
  },
];

export const recipients = replies.map((reply) => {
  const creator = samples.find(({ slug }) => slug === reply.slug)!;
  const service = creator.services.find(({ name }) => name === "Wedding Photography")!;
  return { ...reply, creator, service };
});
