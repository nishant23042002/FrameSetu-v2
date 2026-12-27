import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { creators } from "../../../../features/creators/creators";
import { CreatorProfile } from "../../../../features/creators/CreatorProfile";
import { matchingService, readChoices } from "../../../../features/creators/directory";
import { previewCollections } from "../../../../features/creators/portfolio";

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
  const { name, craft, base, slug } = await findCreator(props);
  return {
    title: `${name} | FrameSetu`,
    description: `Browse ${name}’s portfolio, services and estimated prices. ${craft} based in ${base}.`,
    alternates: { canonical: `/creators/${slug}` },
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
      collections={previewCollections(creator)}
      initialService={service?.name}
      initialStyle={filters.style}
      backHref={query.size ? `/creators?${query}` : "/creators"}
    />
  );
}
