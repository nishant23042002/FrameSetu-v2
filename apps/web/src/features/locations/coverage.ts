import { towns as covered } from "../creators/directory";

// Roughly the order you meet them coming down from Mumbai. A town a new creator adds goes at the end.
const order = ["Mumbai", "Kharghar", "Panvel", "Karjat", "Pen", "Alibag", "Pali", "Roha", "Murud", "Mangaon"];
const place = (town: string) => (order.includes(town) ? order.indexOf(town) : order.length);

export const towns = [...covered].sort((a, b) => place(a) - place(b));

// Application choices include planned towns even before a creator is listed there.
export const applicationTowns = [...new Set([...towns, "Khopoli", "Mahad", "Shrivardhan", "Uran"])];
