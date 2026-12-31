import { routes } from "../header/content";

/** The seven steps of My Application, in the order a creator fills them. */
export const applicationSteps = [
  { id: "account", title: "Account & terms", short: "Account", href: routes.creatorAccount, optional: false },
  { id: "business", title: "Business identity", short: "Business", href: routes.creatorBusiness, optional: false },
  { id: "services", title: "Services & coverage", short: "Services", href: routes.creatorServices, optional: false },
  { id: "packages", title: "Packages", short: "Packages", href: routes.creatorPackages, optional: true },
  { id: "portfolio", title: "Portfolio & rights", short: "Portfolio", href: routes.creatorPortfolio, optional: false },
  { id: "contact", title: "Contact permissions", short: "Contact", href: routes.creatorContact, optional: false },
  { id: "review", title: "Preview & submit", short: "Preview", href: routes.creatorReview, optional: false },
] as const;

export type ApplicationStepId = (typeof applicationSteps)[number]["id"];
