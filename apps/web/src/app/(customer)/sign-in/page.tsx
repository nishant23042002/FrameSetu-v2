import type { Metadata } from "next";
import { NotOpenYet } from "../../../features/entry/NotOpenYet";
import { routes } from "../../../features/header/content";

export const metadata: Metadata = { title: "Sign in | FrameSetu" };

export default function SignInPage() {
  return (
    <NotOpenYet
      title={<>Sign-in isn’t <em>open yet</em></>}
      lead="Customer accounts are still being built. You don’t need one to look through creators’ work or to save the ones you like on this device."
      actions={[
        { label: "Explore creators", href: routes.creators },
        { label: "Saved creators", href: routes.shortlist },
        { label: "Track an enquiry", href: routes.track },
      ]}
    />
  );
}
