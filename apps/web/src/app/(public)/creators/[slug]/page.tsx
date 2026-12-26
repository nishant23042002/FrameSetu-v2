import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { creators } from "../../../../features/creators/creators";
import "../../../../features/creators/directory.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return creators.map(({ slug }) => ({ slug }));
}

async function findCreator({ params }: Props) {
  const { slug } = await params;
  return creators.find((creator) => creator.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: `${(await findCreator(props)).name} | FrameSetu` };
}

// Holds the address until the portfolio page is designed.
export default async function CreatorPage(props: Props) {
  const { slug, name, craft, base } = await findCreator(props);
  return (
    <main className="creator-soon">
      <h1>{name}</h1>
      <p>{craft} in {base}</p>
      <p>Portfolio coming soon.</p>
      <Link href={`/creators?open=${slug}`}>Back to all creators</Link>
    </main>
  );
}
