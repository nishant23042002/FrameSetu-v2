"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { routes } from "../header/content";
import { ArrowRightIcon, ArrowUpRightIcon, BookmarkIcon, ChevronDownIcon } from "../header/icons";
import { ShareSheet } from "../share/ShareSheet";
import { describe, isSample, priceRange, type Creator, type Service } from "./creators";
import { PortfolioViewer } from "./PortfolioViewer";
import { ProfileCover } from "./ProfileCover";
import { ProfileFilms } from "./ProfileFilms";
import { fullWidth, inRows, shapeOf, type ProfileContent } from "./profileContent";
import { enquiryHref } from "./enquiryHref";
import { useShortlist } from "./useShortlist";
import "./creators.css";
import "./profile.css";
import { BackLink } from "../back-link/BackLink";
import { showcase } from "../../showcase";
import { LinkBusy } from "../press/LinkBusy";

type Props = {
  creator: Creator;
  content: ProfileContent;
  initialService?: string;
  initialStyle?: string;
  backHref: string;
};

/** "All work" shows this many from each collection, however many a creator uploads. */
const preview = 9;

const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Price({ service }: { service: Service }) {
  return (
    <p className="profile-price">
      <strong>{priceRange(service)}</strong>
      <small>{service.unit}, estimated</small>
    </p>
  );
}

/** A creator's portfolio. The layout is the same for everyone; `content` is what they manage themselves. */
export function CreatorProfile({ creator, content, initialService, initialStyle, backHref }: Props) {
  const { collections, cover, films, includes, about, portrait, availability } = content;
  const available = collections.filter(({ items }) => items.length > 0);
  const styles = [...new Set(available.flatMap(({ items }) => items.flatMap(({ style }) => style ? [style] : [])))];
  const [collectionId, setCollectionId] = useState(() =>
    initialService ? available.find(({ service }) => service === initialService)?.id : undefined,
  );
  const [style, setStyle] = useState(() => styles.includes(initialStyle ?? "") ? initialStyle : undefined);
  const [first, setFirst] = useState(0);
  // The address being shared, while the share menu is open.
  const [sharing, setSharing] = useState<string>();
  const viewer = useRef<HTMLDialogElement>(null);
  const work = useRef<HTMLElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const [stuck, setStuck] = useState(false);
  const [current, setCurrent] = useState<string>();
  const { saved, toggle, error } = useShortlist();
  const stored = saved.includes(creator.slug);
  const sample = isSample(creator);
  const collection = available.find(({ id }) => id === collectionId);
  const chapters = (collection ? [collection] : available).flatMap((chapter) => {
    const matching = style ? chapter.items.filter((item) => item.style === style) : chapter.items;
    const items = collection ? matching : matching.slice(0, preview);
    return items.length ? [{ ...chapter, items, total: matching.length }] : [];
  });
  const visible = chapters.flatMap(({ items }) => items);
  const enquire = enquiryHref([creator.slug], creator.services.find(({ name }) => name === collection?.service)?.name);
  const sections = [["work", "Work"], ...(films.length ? [["films", "Films"]] : []), ["services", "Services"], ["about", "About"]];

  // The row of section links: it offers Enquire once it has stuck, and marks where the reader has got to.
  useEffect(() => {
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hdr-h")) || 60;
    const edge = new IntersectionObserver(([entry]) => {
      if (entry) setStuck(!entry.isIntersecting && entry.boundingClientRect.top < header + 1);
    }, { rootMargin: `-${header}px 0px 0px 0px` });
    const reading = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.id);
    }, { rootMargin: "-35% 0px -60% 0px" });
    if (top.current) edge.observe(top.current);
    nav.current?.parentElement?.querySelectorAll("section[id]").forEach((section) => reading.observe(section));
    return () => { edge.disconnect(); reading.disconnect(); };
  }, []);

  // While it is stuck, the main header draws itself as one bar with this row (see profile.css).
  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-subnav", stuck);
    return () => root.removeAttribute("data-subnav");
  }, [stuck]);

  function show(id?: string) {
    setFirst(0);
    setCollectionId(id);
    setStyle(undefined);
    // Coming from further down, start the new set from its beginning.
    const box = work.current?.getBoundingClientRect();
    if (box && box.top < 0) work.current?.scrollIntoView();
  }

  function open(id: string) {
    flushSync(() => {
      setFirst(0);
      setCollectionId(undefined);
      setStyle(undefined);
    });
    document.getElementById(`work-${id}`)?.scrollIntoView({ behavior: calm() ? "auto" : "smooth" });
  }

  return (
    <main className="creator-profile">
      <BackLink href={backHref} prefetch={false}>{backHref === "/creators" ? "All creators" : "Back to results"}</BackLink>

      <ProfileCover
        creator={creator}
        intro={content.intro}
        cover={cover}
        collections={available}
        onOpen={open}
        actions={(
          <>
            <Link className="profile-enquire enquiry-glow" data-press href={showcase ? "#services" : enquire} prefetch={false}>
              {showcase ? "Services" : "Enquire"} <LinkBusy><ArrowUpRightIcon width={18} height={18} /></LinkBusy>
            </Link>
            <button type="button" className="profile-save" aria-label={`Save ${creator.name}`}
              aria-pressed={stored} onClick={() => toggle(creator.slug)}>
              <BookmarkIcon width={18} height={18} /><span>{stored ? "Saved" : "Save"}</span>
            </button>
            <button type="button" className="profile-share" aria-haspopup="dialog"
              onClick={() => setSharing(`${location.origin}${location.pathname}`)}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 15V3m0 0L7.500 7.500M12 3l4.500 4.500M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
              </svg>
              <span>Share</span>
            </button>
          </>
        )}
      />
      {sharing && (
        <ShareSheet
          url={sharing}
          title={`${creator.name} on FrameSetu`}
          text={`${creator.name}, ${creator.craft.toLowerCase()} in ${creator.base}, on FrameSetu${sample ? " (sample profile)" : ""}`}
          name={creator.name}
          about={`${sample ? "Sample · " : ""}${creator.craft} in ${creator.base}`}
          image={cover[0]?.photo}
          onClose={() => setSharing(undefined)}
        />
      )}
      {(stored || error) && (
        <p className="profile-note">
          {error ? <span role="alert">Allow browser storage to save creators on this device.</span>
            : <Link href={routes.shortlist} prefetch={false} className="profile-shortlist">View shortlist <ArrowRightIcon width={16} height={16} /></Link>}
        </p>
      )}

      <div ref={top} />
      <nav className="profile-nav" ref={nav} aria-label="On this page" data-stuck={stuck}>
        <div className="profile-nav-in">
          {/* Already the page's heading: repeated here only to say whose work is passing. */}
          <p className="profile-nav-name" aria-hidden="true">{creator.name}</p>
          <div className="profile-nav-links">
            {sections.map(([id, label]) => (
              <a key={id} href={`#${id}`} aria-current={current === id ? "location" : undefined}>{label}</a>
            ))}
          </div>
          {!showcase && <Link href={enquire} prefetch={false} className="profile-nav-enquire enquiry-glow">Enquire</Link>}
        </div>
      </nav>

      <section id="work" ref={work} className="profile-work" aria-label="Portfolio">
        <div className="portfolio-toolbar">
          <div className="portfolio-collections" role="group" aria-label="Portfolio collections">
            <button type="button" aria-pressed={!collection && !style} onClick={() => show()}>
              All work <small>{available.reduce((total, { items }) => total + items.length, 0)}</small>
            </button>
            {available.map(({ id, label, items }) => (
              <button key={id} type="button" aria-pressed={id === collection?.id} onClick={() => show(id)}>
                {label} <small>{items.length}</small>
              </button>
            ))}
          </div>
          {styles.length > 0 && (
            <label className="portfolio-style">
              <select aria-label="Filter by style" value={style ?? ""} onChange={(event) => {
                setFirst(0);
                setCollectionId(undefined);
                setStyle(event.target.value || undefined);
              }}>
                <option value="">All styles</option>
                {styles.map((name) => <option key={name}>{name}</option>)}
              </select>
              <ChevronDownIcon width={15} height={15} />
            </label>
          )}
        </div>
        <p role="status" className="sr-only">{visible.length} photos in {collection?.label ?? style ?? "All work"}</p>

        {chapters.map((chapter, order) => {
          const service = creator.services.find(({ name }) => name === chapter.service);
          const wide = fullWidth(chapter.items);
          const before = chapters.slice(0, order).reduce((total, { items }) => total + items.length, 0);
          let index = 0;
          return (
            <article key={chapter.id} id={`work-${chapter.id}`} className="chapter" aria-labelledby={`chapter-${chapter.id}`}>
              <header>
                <div>
                  <h2 id={`chapter-${chapter.id}`}>{chapter.label}</h2>
                  {chapter.description && <p className="chapter-about">{chapter.description}</p>}
                  {service && <Price service={service} />}
                  {service && !showcase && (
                    <Link className="chapter-ask" href={enquiryHref([creator.slug], service.name)} prefetch={false}
                      aria-label={`Ask about this: ${service.name}`}>
                      Ask about this <ArrowRightIcon width={16} height={16} />
                    </Link>
                  )}
                </div>
              </header>
              <div className="chapter-photos">
                {inRows(chapter.items).map((row) => {
                  const spare = 2 - row.reduce((total, { photo }) => total + shapeOf(photo), 0);
                  return (
                    <div className="chapter-row" key={row[0]!.id}>
                      {row.map((item) => {
                        const here = index++;
                        return (
                          <button key={item.id} type="button" aria-haspopup="dialog" className="portfolio-image"
                            data-wide={wide[here]} data-landscape={item.photo.width > item.photo.height}
                            style={{ "--shape": shapeOf(item.photo) } as CSSProperties}
                            aria-label={`Open photo ${before + here + 1}, ${item.collection}, ${describe(creator, item.photo)}`}
                            onClick={() => {
                              setFirst(before + here);
                              viewer.current?.showModal();
                            }}>
                            <span className="portfolio-print">
                              <Image src={item.photo.src} alt={describe(creator, item.photo)} fill unoptimized
                                loading="lazy" style={{ objectPosition: item.photo.position }} />
                            </span>
                            {(item.caption || item.style) && (
                              <span className="portfolio-caption">{item.caption}{item.style && <small>{item.style}</small>}</span>
                            )}
                          </button>
                        );
                      })}
                      {/* Holds a short row at the same height as the rest. */}
                      {spare > 0.2 && <i className="chapter-spare" style={{ flexGrow: spare }} />}
                    </div>
                  );
                })}
                {chapter.total > chapter.items.length && (
                  <button type="button" className="chapter-more" onClick={() => show(chapter.id)}>
                    See all {chapter.total} photos
                  </button>
                )}
              </div>
            </article>
          );
        })}
        {visible.length === 0 && <p className="profile-empty">No work published yet.</p>}
      </section>

      {films.length > 0 && <ProfileFilms creator={creator} films={films} />}

      <section id="services" className="profile-section profile-services" aria-labelledby="services-title">
        <h2 id="services-title">Services <em>&amp; prices</em></h2>
        {creator.samplePackage && <aside className="artist-package">
          <small>Sample package</small>
          <h3>{creator.samplePackage.title} · ₹{creator.samplePackage.price.toLocaleString("en-IN")}</h3>
          <p>{creator.samplePackage.description}</p>
          {!showcase && <Link href={enquiryHref([creator.slug], creator.services[0].name) + "&package=sample"} prefetch={false}>
            Ask about this package <ArrowRightIcon width={16} height={16} />
          </Link>}
        </aside>}
        <p>{showcase ? "These examples illustrate how prices and packages will appear on FrameSetu." : "Sample estimates for this preview. Confirm travel, extras and the final price with the creator."}</p>
        <ul>
          {creator.services.map((service) => (
            <li key={service.name}>
              <h3>{service.name}</h3>
              <Price service={service} />
              {includes[service.name] && (
                <ul>{includes[service.name]!.map((line) => <li key={line}>{line}</li>)}</ul>
              )}
              {!showcase && <Link href={enquiryHref([creator.slug], service.name)} prefetch={false} aria-label={`Ask about this: ${service.name}`}>
                Ask about this <ArrowRightIcon width={16} height={16} />
              </Link>}
            </li>
          ))}
        </ul>
      </section>

      <section id="about" className="profile-section profile-about" aria-labelledby="about-title">
        <div className="about-portrait">
          {portrait
            ? <Image src={portrait.src} alt={portrait.alt} fill unoptimized loading="lazy" style={{ objectPosition: portrait.position }} />
            : <span aria-hidden="true">{creator.name.split(/\s+/).filter((word) => /^\p{L}/u.test(word)).slice(0, 2).map((word) => word[0]).join("")}</span>}
        </div>
        <div>
          <h2 id="about-title">About {creator.name}</h2>
          {about?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {about && sample && <p className="about-sample">Sample text, written to show the layout.</p>}
          <dl>
            <div><dt>Based in</dt><dd>{creator.base}</dd></div>
            <div><dt>Also travels to</dt><dd>{new Intl.ListFormat("en-IN").format(creator.covers)}</dd></div>
            {content.since && <div><dt>Working since</dt><dd>{content.since}, as told by the creator</dd></div>}
            {content.languages && <div><dt>Speaks</dt><dd>{new Intl.ListFormat("en-IN").format(content.languages)}</dd></div>}
            {content.team && <div><dt>Team</dt><dd>{content.team}</dd></div>}
          </dl>
        </div>
      </section>

      <section className="profile-section profile-good" aria-label="Good to know">
        <div>
          <h2>Availability</h2>
          {showcase ? <p>Availability will appear when enquiries open.</p> : availability ? (
            <p>{availability.note} <small>Updated {day.format(new Date(availability.updated))}. Not a live calendar.</small></p>
          ) : <p>No dates listed yet. Confirm availability before making plans.</p>}
        </div>
        <div>
          <h2>Reviews</h2>
          <p>No reviews yet. <Link href={`${routes.trust}#reviews`} prefetch={false}>How verification and reviews work</Link></p>
        </div>
        <div>
          <h2>Something wrong?</h2>
          <p>Tell us about a photo or detail that should not be here. <Link href={routes.report} prefetch={false}>Report it</Link></p>
        </div>
      </section>

      <section className="profile-close" aria-labelledby="close-title">
        <div>
          <h2 id="close-title">{showcase ? "Keep exploring" : "Have a date in mind?"}</h2>
          <p>{showcase ? "Save your favourite creators and compare their services." : `Tell ${creator.name} about it. Asking does not book or reserve anything.`}</p>
        </div>
        <Link className="enquiry-glow on-dark" href={showcase ? routes.shortlist : enquire} prefetch={false}>{showcase ? "View shortlist" : "Check your date"} <ArrowRightIcon width={18} height={18} /></Link>
      </section>

      {visible.length > 0 && <PortfolioViewer ref={viewer} creator={creator} first={first} items={visible} />}
    </main>
  );
}
