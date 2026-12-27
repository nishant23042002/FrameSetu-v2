import type { Metadata } from "next";
import { NotOpenYet } from "../../../../features/entry/NotOpenYet";
import { routes } from "../../../../features/header/content";

export const metadata: Metadata = { title: "Creator sign-in | FrameSetu" };

export default function CreatorSignInPage() {
  return (
    <NotOpenYet
      title={<>Creator sign-in isn’t <em>open yet</em></>}
      lead="Creator Studio, where you’ll manage your photos, films, services and prices, is still being built."
      actions={[
        { label: "See how to join", href: routes.join },
        { label: "Explore creator profiles", href: routes.creators },
      ]}
    />
  );
}
