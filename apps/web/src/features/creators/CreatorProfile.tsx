"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeftIcon, ArrowUpRightIcon, BookmarkIcon, ChevronDownIcon, PinIcon } from "../header/icons";
import { describe, isSample, priceRange, type Creator, type Service } from "./creators";
import { portfolioOverview, type Collection } from "./portfolio";
import { PortfolioViewer } from "./PortfolioViewer";
import { QuotePreview } from "./QuotePreview";
import { useShortlist } from "./useShortlist";
import "./creators.css";
import "./profile.css";

type Props = {
  creator: Creator;
  collections: readonly Collection[];
  initialService?: string;
  initialStyle?: string;
  backHref: string;
};

export function CreatorProfile({ creator, collections, initialService, initialStyle, backHref }: Props) {
  const available = collections.filter(({ items }) => items.length > 0);
  const overview = portfolioOverview(available);
  const styles = [...new Set(overview.flatMap(({ style }) => style ? [style] : []))];
  const [collectionId, setCollectionId] = useState(() =>
    initialService ? available.find(({ service }) => service === initialService)?.id : undefined,
  );
  const [style, setStyle] = useState(() => styles.includes(initialStyle ?? "") ? initialStyle : undefined);
  const [first, setFirst] = useState(0);
  const [quoteService, setQuoteService] = useState<Service>();
  const viewer = useRef<HTMLDialogElement>(null);
  const quote = useRef<HTMLDialogElement>(null);
  const { saved, toggle, error } = useShortlist();
  const stored = saved.includes(creator.slug);
  const sample = isSample(creator);
  const collection = available.find(({ id }) => id === collectionId);
  const currentItems = collection?.items ?? overview;
  const visible = style ? currentItems.filter((item) => item.style === style) : currentItems;
  const pairedDetails = visible.length === 4 && visible.slice(1, 3).every(({ photo }) => photo.width > photo.height);
  const selectedService = creator.services.find(({ name }) => name === collection?.service);

  function choose(id?: string) {
    setFirst(0);
    setCollectionId(id);
    setStyle(undefined);
  }

  function openQuote(service?: Service) {
    setQuoteService(service);
    quote.current?.showModal();
  }

  return (
    <main className="creator-profile">
      <Link className="profile-back" href={backHref} prefetch={false}>
        <ArrowLeftIcon width={17} height={17} /> {backHref === "/creators" ? "All creators" : "Back to results"}
      </Link>
      <header className="profile-identity">
        <div>
          <h1>{creator.name}</h1>
          <p><PinIcon width={17} height={17} />{creator.craft} in {creator.base}</p>
        </div>
        <div className="profile-actions">
          <button type="button" className="profile-save" aria-label={`Save ${creator.name}`}
            aria-pressed={stored} onClick={() => toggle(creator.slug)}>
            <BookmarkIcon width={18} height={18} /><span>{stored ? "Saved" : "Save"}</span>
          </button>
          <button className="profile-enquire" type="button" aria-haspopup="dialog" onClick={() => openQuote()}>
            Enquire <ArrowUpRightIcon width={18} height={18} />
          </button>
        </div>
        {error && <p role="alert">Allow browser storage to save creators on this device.</p>}
      </header>

      <section className="profile-gallery" aria-label="Portfolio">
        <div className="portfolio-toolbar">
          <div className="portfolio-collections" role="group" aria-label="Portfolio collections">
            <button type="button" aria-pressed={!collection && !style} onClick={() => choose()}>
              All work <small>{overview.length}</small>
            </button>
            {available.map(({ id, label, items }) => (
              <button key={id} type="button" aria-pressed={id === collection?.id} onClick={() => choose(id)}>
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
          {sample && <p className="profile-sample">Sample · Stock photos</p>}
          <a href="#services">Services &amp; prices <ArrowUpRightIcon width={16} height={16} /></a>
        </div>
        <p role="status" className="sr-only">{visible.length} photos in {collection?.label ?? style ?? "All work"}</p>
        <div className="portfolio-grid" data-size={visible.length} data-paired-details={pairedDetails}>
          {visible.map((item, index) => (
            <button key={item.id} type="button" aria-haspopup="dialog" className="portfolio-image"
              data-landscape={item.photo.width > item.photo.height}
              aria-label={`Open photo ${index + 1}, ${item.collection}, ${describe(creator, item.photo)}`}
              onClick={() => {
                setFirst(index);
                viewer.current?.showModal();
              }}>
              <span className="portfolio-print">
                <Image src={item.photo.src} alt={describe(creator, item.photo)} fill unoptimized
                  loading={index < 3 ? "eager" : "lazy"} style={{ objectPosition: item.photo.position }} />
              </span>
              <span className="portfolio-caption">
                <span>{item.collection}{item.style && <small>{item.style}</small>}</span>
                <ArrowUpRightIcon width={18} height={18} />
              </span>
            </button>
          ))}
        </div>
        {visible.length === 0 && <p>No work published yet.</p>}
      </section>

      <section id="services" className="profile-services" aria-labelledby="services-title">
        <div>
          <h2 id="services-title">Services <em>&amp; prices</em></h2>
          <p>Sample estimates for this preview. Confirm travel, extras and the final price with the creator.</p>
        </div>
        <div className="profile-rates">
          {creator.services.map((item) => (
            <button key={item.name} type="button" aria-haspopup="dialog" onClick={() => openQuote(item)}>
              <span>{item.name}</span>
              <span>{priceRange(item)}<small>{item.unit}</small></span>
              <ArrowUpRightIcon width={18} height={18} />
            </button>
          ))}
        </div>
      </section>

      <section className="profile-details" aria-label="Coverage and availability">
        <div>
          <h2>Areas covered</h2>
          <p>Sample coverage includes {creator.base} and {new Intl.ListFormat("en-IN").format(creator.covers)}.</p>
        </div>
        <div>
          <h2>Availability</h2>
          <p>No dates or packages listed yet. Confirm availability before making plans.</p>
        </div>
        <div>
          <h2>Reviews</h2>
          <p>No reviews yet. <Link href="/#trust">How verification and reviews work</Link></p>
        </div>
      </section>

      {visible.length > 0 && <PortfolioViewer ref={viewer} creator={creator} first={first} items={visible} />}
      <QuotePreview ref={quote} creator={creator} service={quoteService ?? selectedService ?? creator.services[0]}
        backLabel="Back to profile" chooseService={!quoteService} />
    </main>
  );
}
