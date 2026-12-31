import { z } from "zod";
import { serviceReference } from "./creator-services";
import type { CreatorOffer } from "./creator-services";

const link = z.string().trim().max(500).refine(value => {
  if (!value) return true;
  if (!/^https:\/\//i.test(value) || /[\s\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password && !url.port && url.hostname.includes(".") &&
      !/^(?:\d+\.){3}\d+$/.test(url.hostname) && !url.hostname.endsWith(".local");
  } catch {
    return false;
  }
});
export const reviewLinks = z.strictObject({ instagram: link, facebook: link, linkedin: link, website: link });
export type ReviewLinks = z.infer<typeof reviewLinks>;

export function videoLink(value: string) {
  if (!value || !link.safeParse(value).success) return false;
  const url = new URL(value);
  if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)) {
    return url.pathname === "/watch" ? /^[\w-]{11}$/.test(url.searchParams.get("v") ?? "") :
      /^\/shorts\/[\w-]{11}\/?$/.test(url.pathname);
  }
  if (url.hostname === "youtu.be") return /^\/[\w-]{11}\/?$/.test(url.pathname);
  return ["vimeo.com", "www.vimeo.com"].includes(url.hostname) && /^\/\d+\/?$/.test(url.pathname);
}

export const projectDetails = z.strictObject({
  title: z.string().trim().min(1).max(100),
  service: serviceReference,
  collection: z.string().trim().max(60),
  caption: z.string().trim().max(300),
  style: z.string().trim().max(50),
  video: link,
  uploadedVideo: z.boolean().optional(),
  owner: z.enum(["business", "team", "other", "student"]),
  credit: z.string().trim().max(180),
  permission: z.boolean(),
  people: z.boolean(),
  minors: z.boolean(),
  guardian: z.boolean(),
  comparison: z.boolean(),
  featured: z.boolean(),
  pair: z.boolean(),
});
export const projectSave = z.strictObject({
  id: z.union([z.literal(""), z.uuid()]),
  details: projectDetails,
  videoFile: z.string().max(4194340).regex(/^data:video\/mp4;base64,[A-Za-z0-9+/]+={0,2}$/).optional(),
  images: z.array(z.string().max(4194340).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/)).min(1).max(2),
}).refine(project => project.images.length === (project.details.pair ? 2 : 1) &&
  (!project.details.video || (!project.details.pair && videoLink(project.details.video))) &&
  (!project.details.uploadedVideo || (!project.details.video && !project.details.pair)) &&
  (!project.videoFile || project.details.uploadedVideo));
export const creatorPortfolioSave = z.strictObject({
  action: z.literal("savePortfolio"),
  scope: z.string().regex(/^[a-f0-9]{64}$/),
  revision: z.int().min(0),
  change: z.discriminatedUnion("type", [
    z.strictObject({ type: z.literal("project"), project: projectSave }),
    z.strictObject({ type: z.literal("remove"), id: z.uuid() }),
    z.strictObject({ type: z.literal("links"), links: reviewLinks }),
  ]),
});

export type Project = z.infer<typeof projectSave>;
export type PortfolioSave = z.infer<typeof creatorPortfolioSave>;
export type Portfolio = { projects: Project[]; links: ReviewLinks; revision: number; complete: boolean };

export function projectIssue(details: Project["details"], offers: CreatorOffer[]) {
  if (!offers.some(item => item.service === details.service)) return "Choose a saved service.";
  if (details.video && !videoLink(details.video)) return "Use a YouTube or Vimeo video link.";
  if (details.owner !== "business" && !details.credit.trim()) return "Add credit and describe your contribution.";
  if (!details.permission || !details.people) return "Confirm publication and subject permissions.";
  if (details.minors && !details.guardian) return "Confirm guardian permission.";
  if (details.pair && !details.comparison) return "Confirm permission for the comparison.";
  return "";
}

export function portfolioComplete(projects: Project["details"][], offers: CreatorOffer[]) {
  const categories = new Set(offers.map(offer => offer.service.split(".")[0]));
  if (!categories.size || projects.some(item => projectIssue(item, offers))) return false;
  return [...categories].every(category => projects.some(item => item.service.startsWith(category + "."))) &&
    (!offers.some(item => item.service === "makeup.training") || projects.some(item => item.service === "makeup.training"));
}
