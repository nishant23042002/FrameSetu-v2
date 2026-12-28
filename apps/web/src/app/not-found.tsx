import { FoundationNotice } from "@framesetu/ui";
import { BackLink } from "../features/back-link/BackLink";

export default function NotFound() {
  return (
    <FoundationNotice title="Page unavailable">
      This page is unavailable in the preview.
      <div className="back-link-alone"><BackLink href="/">Home</BackLink></div>
    </FoundationNotice>
  );
}
