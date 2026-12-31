import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRightIcon, BrushIcon, CameraIcon, FilmIcon, PaletteIcon } from "../header/icons";
import { JoinGlow } from "../header/JoinGlow";
import "./wanted.css";

const roles = [
  { name: "Photographers", Icon: CameraIcon },
  { name: "Filmmakers", Icon: FilmIcon },
  { name: "Makeup artists", Icon: BrushIcon },
  { name: "Artists", Icon: PaletteIcon },
] as const;

/**
 * The last tile of the gallery: an open call, with an empty frame waiting for each craft. It takes whatever is
 * left of the last row, so it is laid out by its own width. Someone already signed in as a creator gets the
 * way to their studio instead.
 */
export function CreatorsWanted({ href, label, signedIn, full, style }: {
  href: string;
  label: string;
  signedIn: boolean;
  /** It has a row to itself at the widest layout. */
  full: boolean;
  style: CSSProperties;
}) {
  return (
    <li className="directory-join" data-full={full} style={style}>
      <div className="wanted" data-signed={signedIn || undefined}>
        <div className="wanted-copy">
          {!signedIn && <p className="wanted-status"><i aria-hidden="true" />Applications opening soon</p>}
          <p className="wanted-title">{signedIn ? "Your creator account" : <>We need more <em>creators</em> like you</>}</p>
          <p className="wanted-text">
            {signedIn
              ? "Review your application checklist and account status."
              : "Show your photography, films, makeup or artwork to customers in the places you serve."}
          </p>
        </div>
        {!signedIn && (
          <ul className="wanted-frames" aria-label="Who we’re looking for">
            {roles.map(({ name, Icon }, index) => (
              <li key={name} style={{ "--at": index } as CSSProperties}>
                <span aria-hidden="true"><Icon width={20} height={20} /></span>
                {name}
              </li>
            ))}
          </ul>
        )}
        <div className="wanted-act">
          <Link href={href} prefetch={false}>
            {!signedIn && <JoinGlow />}
            {label}
            <span aria-hidden="true"><ArrowRightIcon width={17} height={17} /></span>
          </Link>
          {!signedIn && <p className="wanted-offer">One free month, then ₹999/month. No automatic debits.</p>}
        </div>
      </div>
    </li>
  );
}
