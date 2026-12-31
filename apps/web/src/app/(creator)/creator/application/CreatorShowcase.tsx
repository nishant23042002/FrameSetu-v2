"use client";

import Image from "next/image";
import Link from "next/link";
import { useCreatorSession } from "../../../../features/creators/CreatorSession";
import { routes } from "../../../../features/header/content";
import { useRef, useState, type CSSProperties } from "react";
import { catalogue } from "../../../../features/creators/catalogue";
import { crafts, type Craft } from "../../../../features/creators/creators";
import { ArrowRightIcon, BrushIcon, CameraIcon, CheckIcon, CloseIcon, FilmIcon, ArrowUpRightIcon, PaletteIcon } from "../../../../features/header/icons";
import { frames, type Frame } from "../../../../features/hero/frames";
import { LinkBusy } from "../../../../features/press/LinkBusy";

const previews = [
  { craft: "Photographer", icon: CameraIcon, photo: frames[3] },
  { craft: "Filmmaker", icon: FilmIcon, photo: frames[7] },
  { craft: "Makeup artist", icon: BrushIcon, photo: frames[5] },
  { craft: "Artist", icon: PaletteIcon, photo: frames[9] },
] satisfies { craft: Craft; icon: typeof CameraIcon; photo: Frame }[];

const shown = 3;

export function CreatorEntry() {
  const { signedIn, label, href } = useCreatorSession();
  return (
    <>
      <p className="join-status">{signedIn ? "You’re signed in as a creator." : "Applications opening soon."}</p>
      <div className="join-actions">
        <a className="join-primary" href="#prepare">What to prepare <span className="join-arrow" aria-hidden="true"><ArrowRightIcon /></span></a>
        <Link className="join-secondary" data-press href={signedIn ? href : routes.creatorSignIn}>{signedIn ? label : "Creator sign-in"} <span className="join-icon" aria-hidden="true"><LinkBusy><ArrowRightIcon /></LinkBusy></span></Link>
      </div>
    </>
  );
}

export function CreatorShowcase() {
  const [selected, setSelected] = useState<Craft>("Photographer");
  const dialog = useRef<HTMLDialogElement>(null);
  const services = catalogue[selected];
  const at = previews.findIndex(({ craft }) => craft === selected);

  return (
    <section className="join-showcase" aria-label="Available creator services">
      <div className="join-frame">
        {previews.map(({ craft, photo }) => (
          <figure key={craft} aria-hidden={selected !== craft} data-active={selected === craft}>
            {/* All four load up front, so a change of craft never shows an empty frame. */}
            <Image fill unoptimized src={photo.src} alt={photo.alt} style={{ objectPosition: photo.position }}
              loading="eager" fetchPriority={craft === "Photographer" ? "high" : "low"} />
            <figcaption>
              {"source" in photo ? <a href={photo.source} target="_blank" rel="noopener noreferrer">Photo by {photo.credit} <ArrowUpRightIcon /></a>
                : <>Photo by {photo.credit}</>}
            </figcaption>
          </figure>
        ))}
        {/* The logo's two corners. Keyed by craft so they lock on again, as a camera does when it refocuses. */}
        <span key={selected} className="join-focus" aria-hidden="true" />
        <div className="join-switch" role="group" aria-label="Choose a craft" style={{ "--at": at } as CSSProperties}>
          <span className="join-tile" aria-hidden="true" />
          {previews.map(({ craft, icon: Icon }) => (
            <button key={craft} type="button" aria-pressed={selected === craft} onClick={() => setSelected(craft)}>
              <Icon />{crafts[craft]}
            </button>
          ))}
        </div>
      </div>
      <div className="join-offered">
        <ul key={selected} aria-label={`Some ${crafts[selected].toLowerCase()} services`}>
          {/* The craft is already chosen above, so its name is not repeated on every chip. */}
          {services.slice(0, shown).map((service, index) => (
            <li key={service} style={{ "--i": index } as CSSProperties}>{service.replace(/ (Photography|Films|Makeup)$/, "")}</li>
          ))}
        </ul>
        <button className="join-services" type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}
          aria-label={`View ${services.length} ${crafts[selected].toLowerCase()} services`}>
          View {services.length} services <ArrowUpRightIcon />
        </button>
      </div>
      <dialog ref={dialog} aria-labelledby="services-title">
        <div className="join-dialog-title">
          <h2 id="services-title">{crafts[selected]} services</h2>
          <button type="button" aria-label="Close services" onClick={() => dialog.current?.close()}><CloseIcon /></button>
        </div>
        <ul>
          {services.map((service) => <li key={service}><CheckIcon />{service}</li>)}
        </ul>
        <p>Choose any combination across four categories on one business profile.</p>
      </dialog>
    </section>
  );
}
