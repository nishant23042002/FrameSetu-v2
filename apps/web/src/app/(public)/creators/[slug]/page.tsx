import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { creators, isSample, usesStock } from "../../../../features/creators/creators";
import { showcase } from "../../../../showcase";
import { CreatorProfile } from "../../../../features/creators/CreatorProfile";
import { matchingService, readChoices } from "../../../../features/creators/directory";
import { previewContent } from "../../../../features/creators/profileContent";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return creators.map(({ slug }) => ({ slug }));
}

async function findCreator({ params }: Props) {
  const { slug } = await params;
  return creators.find((creator) => creator.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const creator = await findCreator(props);
  const { name, craft, base, slug } = creator;
  const description = showcase ? `Explore ${name}’s sample listing. Prices and service areas are illustrative.`
    : `Browse ${name}’s portfolio, services and estimated prices. ${craft} based in ${base}.`;
  // What an app shows under a shared link. The picture is made by `pnpm share:cards`.
  const preview = {
    title: showcase ? `${name} · Sample listing` : `${name}, ${craft.toLowerCase()} in ${base}`,
    description: isSample(creator) && usesStock(creator) ? `Stock photos. ${description}` : description,
    images: [{ url: showcase && !usesStock(creator) ? "/media/share/framesetu.jpg" : `/media/share/${slug}.jpg`, width: 1200, height: 630, alt: `${name} on FrameSetu` }],
  };
  return {
    title: `${name} | FrameSetu`,
    description,
    alternates: { canonical: `/creators/${slug}` },
    openGraph: { ...preview, type: "profile", siteName: "FrameSetu", url: `/creators/${slug}` },
    twitter: { ...preview, card: "summary_large_image" },
  };
}

export default async function CreatorPage(props: Props) {
  const creator = await findCreator(props);
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await props.searchParams)) {
    if (typeof value === "string") query.set(key, value);
  }
  const { filters } = readChoices(query);
  const service = filters.service || filters.text ? matchingService(creator, filters) : undefined;
  return (
    <CreatorProfile
      key={creator.slug}
      creator={creator}
      content={previewContent(creator)}
      initialService={service?.name}
      initialStyle={filters.style}
      backHref={query.size ? `/creators?${query}` : "/creators"}
    />
  );
}
