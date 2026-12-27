import Link from "next/link";
import { Fragment, useId, type CSSProperties } from "react";
import { DISCOVER_IDS, copy, links, popular, routes } from "./content";
import { HeaderBar } from "./HeaderBar";
import { ArrowRightIcon, ChevronDownIcon, SearchIcon } from "./icons";
import { FrameContent } from "./FrameContent";
import { resolveMenuArtwork } from "./menu-artwork";
import { Wordmark } from "./Wordmark";
import { JoinGlow } from "./JoinGlow";

/** "Find your *look*": the asterisk-marked word is set in the accent serif italic. */
function Accent({ text }: { text: string }) {
  return (
    <>
      {text
        .split("*")
        .map((part, i) => (i % 2 === 1 ? <em key={i}>{part}</em> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}

/** A link label that rolls up on hover: the second copy is hidden from screen readers. */
function Roll({ children }: { children: string }) {
  return (
    <span className="hdr-roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

/**
 * The header: flat, docked to the top, with the logo in the middle. Wide screens put "Discover" (a panel
 * that drops from the bar), Trust and Our Story on the left and search, "Sign in" and "Join" on the right.
 * Below 1100px the left holds the menu button and the links live in the full-screen menu. It is clear over
 * the page at the top and turns to frosted glass once you scroll, with a golden-hour reading line along its
 * bottom edge.
 *
 * Everything static is drawn here on the server (the logo, links and panel), so the browser's JavaScript
 * only adds behaviour (HeaderBar). Links to pages that are not built yet are not prefetched.
 */
export function Header() {
  const megaId = useId();
  const artwork = resolveMenuArtwork();
  const menuLinks = links.map((link) => ({ ...link, artwork: artwork[link.id] }));
  const group = menuLinks.filter((l) => DISCOVER_IDS.includes(l.id));
  const singles = links.filter((l) => !DISCOVER_IDS.includes(l.id));

  const logo = (
    <Link href={routes.home} aria-label={copy.home} className="hdr-logo" data-hdr-logo="">
      <Wordmark label={copy.wordmark} animated className="block h-auto w-full" />
    </Link>
  );

  const nav = (
    <nav aria-label={copy.nav} className="hdr-nav">
      <ul className="hdr-links">
        <li className="hdr-spot" aria-hidden="true" />
        <li className="hdr-drop">
          <button type="button" className="hdr-link" data-drop-trigger="" aria-expanded="false" aria-controls={megaId}>
            <Roll>{copy.discover}</Roll>
            <ChevronDownIcon className="chev" width={16} height={16} strokeWidth={1.6} />
          </button>
        </li>
        {singles.map((link) => (
          <li key={link.id}>
            <Link href={link.href} prefetch={false} className="hdr-link" data-link-id={link.id}>
              <Roll>{link.label}</Roll>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );

  const cta = (
    <>
      <Link href={routes.signIn} prefetch={false} className="hdr-signin" data-signin="" aria-label={copy.signIn}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <circle cx="12" cy="8.2" r="3.6" />
          <path d="M4.8 20c.6-3.6 3.6-5.6 7.2-5.6s6.6 2 7.2 5.6" />
        </svg>
        <span className="lbl">{copy.signIn}</span>
      </Link>
      <Link href={routes.join} prefetch={false} className="hdr-cta">
        <JoinGlow />
        <span className="lbl">{copy.join}</span>
        <span className="arr" aria-hidden="true">
          <ArrowRightIcon width={16} height={16} strokeWidth={1.7} />
        </span>
      </Link>
    </>
  );

  const mega = (
    <div id={megaId} className="hdr-mega" data-mega="" inert>
      <div className="hdr-mega-in">
        <div className="hdr-mega-intro">
          <p className="hdr-mega-title">
            <Accent text={copy.megaTitle} />
          </p>
          <p className="hdr-mega-lead">{copy.megaLead}</p>
          <div className="hdr-mega-pop">
            <p>{copy.popularNow}</p>
            <div>
              {popular.slice(0, 3).map((q) => (
                <button key={q} type="button" className="hdr-pop" data-popular={q}>
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
        <ul className="hdr-tiles">
          {group.map((link, index) => {
            const descriptionId = `${megaId}-${link.id}`;
            return (
              <li key={link.id} style={{ "--i": index + 1 } as CSSProperties}>
                <Link
                  href={link.href}
                  prefetch={false}
                  className="hdr-frame"
                  data-link-id={link.id}
                  data-art={link.id}
                  aria-describedby={descriptionId}
                >
                  <span
                    className="fr-photo"
                    aria-hidden="true"
                    style={{
                      backgroundImage: `url("${link.artwork.src}")`,
                      backgroundPosition: `${link.artwork.x}% ${link.artwork.y}%`,
                    }}
                  />
                  <FrameContent link={link} index={index} description={copy.desc[link.id]} descriptionId={descriptionId} />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );

  return (
    <header className="hdr">
      <HeaderBar
        logo={logo}
        nav={nav}
        mega={mega}
        links={menuLinks}
        cta={cta}
        searchIcon={<SearchIcon strokeWidth={1.5} />}
        joinHref={routes.join}
        signInHref={routes.signIn}
        craftHref={routes.creators}
        craftBase={routes.craftBase}
        copy={copy}
      />
    </header>
  );
}
