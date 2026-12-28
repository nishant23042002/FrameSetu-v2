"use client";

import Link from "next/link";
import { useCreatorSession } from "../creators/CreatorSession";
import { ArrowRightIcon } from "./icons";
import { JoinGlow } from "./JoinGlow";

export function CreatorHeaderLink() {
  const { href, label, signedIn } = useCreatorSession();
  return (
    <Link href={href} prefetch={false} className="hdr-cta">
      {!signedIn && <JoinGlow />}
      <span className="lbl">{label}</span>
      <span className="arr" aria-hidden="true">
        <ArrowRightIcon width={16} height={16} strokeWidth={1.7} />
      </span>
    </Link>
  );
}
