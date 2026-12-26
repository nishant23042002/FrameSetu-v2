import type { Metadata } from "next";
import { connection } from "next/server";
import { CreatorDirectory } from "../../../features/creators/CreatorDirectory";
import { routes } from "../../../features/header/content";

export const metadata: Metadata = {
  title: "All creators | FrameSetu",
  description: "Photographers, filmmakers and makeup artists across Raigad, with the towns they cover and their estimated prices.",
};

export default async function CreatorsPage() {
  // The choices are in the address, so the first paint already shows the right creators.
  await connection();
  return <CreatorDirectory joinHref={routes.join} />;
}
