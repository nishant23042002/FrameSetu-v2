import { routes } from "../header/content";

export function enquiryHref(slugs: string[], service?: string) {
  const params = new URLSearchParams();
  slugs.forEach((slug) => params.append("creator", slug));
  if (service) params.set("service", service);
  return `${routes.enquire}?${params}`;
}
