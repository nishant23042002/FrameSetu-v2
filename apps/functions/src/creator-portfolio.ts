import { randomUUID } from "node:crypto";
import { sql, type createDatabase } from "@framesetu/database";
import { portfolioComplete, projectDetails, reviewLinks, type CreatorOffer,
  type PortfolioSave, type Portfolio, type Project } from "@framesetu/operations-contracts";
import { protect, unprotect } from "./creator-account";
import { preparePhoto } from "./creator-business";

type Database = ReturnType<typeof createDatabase>;
type Row = { id: string; private_details: string; private_images: string | null };

function validClip(value: string) {
  const bytes = Buffer.from(value.split(",")[1]!, "base64");
  if (bytes.length > 3 * 1024 * 1024 || bytes.toString("ascii", 4, 8) !== "ftyp") return false;
  let offset = 0;
  const boxes = new Set<string>();
  while (offset + 8 <= bytes.length) {
    const size = bytes.readUInt32BE(offset);
    if (size < 8 || offset + size > bytes.length) return false;
    boxes.add(bytes.toString("ascii", offset + 4, offset + 8));
    offset += size;
  }
  return offset === bytes.length && boxes.has("moov") && boxes.has("mdat");
}

export async function portfolioDraft(db: Database, account: string, keyed: (value: string) => string,
  offers: CreatorOffer[], save?: PortfolioSave, summary = false, snapshot = false) {
  const key = Buffer.from(keyed("creator-portfolio:" + account), "hex");
  const { rows: drafts } = await sql<{ revision: number; private_links: string }>`SELECT revision, private_links
    FROM creator_auth.portfolio_drafts WHERE account = ${account}`.execute(db);
  const revision = drafts[0]?.revision ?? 0;
  if (save && revision !== save.revision) return { conflict: true };
  const links = drafts[0] ? reviewLinks.parse(unprotect(drafts[0].private_links, key)) :
    { instagram: "", facebook: "", linkedin: "", website: "" };
  const { rows } = await sql<Row>`SELECT id, private_details, CASE WHEN ${summary} THEN NULL ELSE private_images END AS private_images
    FROM creator_auth.portfolio_projects WHERE account = ${account} ORDER BY created_at, id`.execute(db);
  const projects: Project[] = rows.map(row => {
    const media = row.private_images ? unprotect(row.private_images, key) : { images: [] };
    return {
      id: row.id, details: projectDetails.parse(unprotect(row.private_details, key)),
      images: media.images as string[],
      ...(snapshot && media.videoFile ? { videoFile: media.videoFile as string } : {}),
    };
  });
  const portfolio: Portfolio = { projects, links, revision, complete: false };
  const change = save?.change;
  if (change) {
    let updated: Project | undefined;
    if (change.type === "project") {
      const { id, details, images, videoFile } = change.project;
      const index = projects.findIndex(item => item.id === id);
      if ((id && index < 0) || (!id && projects.length >= 30)) return { conflict: true };
      if (!offers.some(item => item.service === details.service)) return { invalid: true };
      if (videoFile && !validClip(videoFile)) return { invalid: true };
      if (details.uploadedVideo && !videoFile && !projects[index]?.details.uploadedVideo) return { invalid: true };
      try {
        const cropped = await Promise.all(images.map((image, i) =>
          image === projects[index]?.images[i] ? image : preparePhoto(image, 1200)));
        updated = { id: id || randomUUID(), details, images: cropped };
        if (index < 0) projects.push(updated);
        else projects[index] = updated;
      } catch {
        return { invalid: true };
      }
    }
    if (change.type === "links") portfolio.links = change.links;
    portfolio.revision++;
    // The creator session holds the account lock, including across the revision check.
    await sql`INSERT INTO creator_auth.portfolio_drafts (account, revision, private_links)
      VALUES (${account}, ${portfolio.revision}, ${protect(portfolio.links, key)})
      ON CONFLICT (account) DO UPDATE SET revision = excluded.revision, private_links = excluded.private_links,
        updated_at = now()`.execute(db);
    if (updated) {
      const prior = rows.find(row => row.id === updated!.id)?.private_images;
      const videoFile = updated.details.uploadedVideo && change.type === "project"
        ? change.project.videoFile ?? (prior && unprotect(prior, key).videoFile) : undefined;
      await sql`INSERT INTO creator_auth.portfolio_projects (account, id, private_details, private_images)
        VALUES (${account}, ${updated.id}, ${protect(updated.details, key)}, ${protect({ images: updated.images, videoFile }, key)})
        ON CONFLICT (account, id) DO UPDATE SET private_details = excluded.private_details, private_images = excluded.private_images`.execute(db);
    }
    if (change.type === "remove") {
      await sql`DELETE FROM creator_auth.portfolio_projects WHERE account = ${account} AND id = ${change.id}`.execute(db);
      portfolio.projects = projects.filter(item => item.id !== change.id);
    }
  }
  portfolio.complete = portfolioComplete(portfolio.projects.map(item => item.details), offers);
  return { portfolio };
}
