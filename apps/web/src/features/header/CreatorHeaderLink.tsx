"use client";

import Link from "next/link";
import { useCreatorSession } from "../creators/CreatorSession";
import { ArrowRightIcon } from "./icons";
import { JoinGlow } from "./JoinGlow";
import { LinkBusy } from "../press/LinkBusy";

export function CreatorHeaderLink() {
  const { href, label, signedIn } = useCreatorSession();
  return (
    <Link href={href} prefetch={false} className="hdr-cta" data-press>
      {!signedIn && <JoinGlow />}
      <span className="lbl">{label}</span>
      <span className="arr" aria-hidden="true">
        <LinkBusy><ArrowRightIcon width={16} height={16} strokeWidth={1.7} /></LinkBusy>
      </span>
    </Link>
  );
}
