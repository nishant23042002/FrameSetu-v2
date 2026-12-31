"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { combinedPrices, creators, isSample, priceRange, type Creator } from "../creators/creators";
import { countFor, findCreators, servicesOf } from "../creators/directory";
import { ArrowRightIcon, ChevronDownIcon, CloseIcon } from "../header/icons";
import { towns } from "./coverage";
import { showcase } from "../../showcase";
import { LinkBusy } from "../press/LinkBusy";

type Preview = { place: string; service: string };

const OTHER = "other";
const services = servicesOf();
const sampled = creators.some(isSample);
const many = (count: number) => (count === 1 ? "1 creator" : `${count} creators`);

/** The lowest and highest anyone asks for one service. Services are only ever compared with their own kind. */
function priceOf(found: readonly Creator[], service: string) {
  const offers = found.flatMap((creator) => creator.services.filter(({ name }) => name === service));
  const [first] = offers;
  if (!first) return null;
  const range = priceRange({ price: combinedPrices(offers.filter(item => item.unit === first.unit)) });
  return { range, unit: first.unit };
}

function summary(found: readonly Creator[]) {
  const names = found.map((creator) => (isSample(creator) ? `${creator.name} (sample)` : creator.name));
  return names.length <= 3 ? names.join(", ") : `${names[0]}, ${names[1]} and ${names.length - 2} more`;
}

export function AreaFinder() {
  const [town, setTown] = useState<string>("Roha");
  const [service, setService] = useState("");
  const [menu, setMenu] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const picker = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const other = town === OTHER;
  const found = other ? [] : findCreators({ town, service: service || undefined }, "mixed");
  const price = priceOf(found, service);
  const listing = new URLSearchParams(service ? { town, service } : { town });

  // The list closes on Escape, or once the pointer or the keyboard goes elsewhere.
  useEffect(() => {
    if (!menu) return;
    const leave = (event: Event) => {
      if (event.target instanceof Node && !picker.current?.contains(event.target)) setMenu(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      picker.current?.querySelector("button")?.focus();
      setMenu(false);
    };
    document.addEventListener("pointerdown", leave);
    document.addEventListener("focusin", leave);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", leave);
      document.removeEventListener("focusin", leave);
      document.removeEventListener("keydown", escape);
    };
  }, [menu]);

  function pickService(name: string) {
    setService(name);
    setMenu(false);
    picker.current?.querySelector("button")?.focus();
  }

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!other) return;
    const values = new FormData(event.currentTarget);
    const place = [values.get("locality"), values.get("district")].map((value) => String(value).trim()).join(", ");
    setPreview({ place, service: service || "Not sure yet" });
    dialog.current?.showModal();
  }

  return (
    <>
      <form className="finder" onSubmit={review} aria-labelledby="finder-title">
        <div className="finder-card">
          <fieldset>
            <legend id="finder-title">Where do you need a creator?</legend>
            <div className="finder-towns">
              {towns.map((name) => {
                const count = countFor({ town: name, service: service || undefined });
                return (
                  <label key={name} data-empty={count === 0 || undefined}>
                    <input type="radio" name="town" value={name} checked={town === name} onChange={() => setTown(name)} />
                    <span>
                      {name}
                      {count > 0 && <small aria-hidden="true">{count}</small>}
                      <span className="sr-only">, {count ? many(count) : "no creators yet"}</span>
                    </span>
                  </label>
                );
              })}
              <label className="finder-unlisted">
                <input type="radio" name="town" value={OTHER} checked={other} onChange={() => setTown(OTHER)} />
                <span>Town not listed?</span>
              </label>
            </div>
          </fieldset>

          <div className="finder-service" ref={picker}>
            <button type="button" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              <span>
                <small>Service</small>
                {service || "Any service"}
              </span>
              <ChevronDownIcon />
            </button>
            {menu && (
              <ul>
                {["", ...services].map((name) => {
                  const count = other ? null : countFor({ town, service: name || undefined });
                  // Only what someone brings to this town, plus whatever is already chosen.
                  if (count === 0 && name !== service) return null;
                  return (
                    <li key={name}>
                      <button type="button" aria-pressed={name === service} onClick={() => pickService(name)}>
                        {name || "Any service"}
                        {count !== null && <small>{count}</small>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="finder-answer">
            {other ? (
              <>
                {showcase ? <Link className="finder-action" data-press href="/contact">Ask about coverage<i aria-hidden="true"><LinkBusy><ArrowRightIcon /></LinkBusy></i></Link> : <>
                <div className="finder-fields">
                  <label>Town<input name="locality" required maxLength={80} pattern=".*\S.*" placeholder="Mahad" /></label>
                  <label>District<input name="district" required maxLength={80} pattern=".*\S.*" placeholder="Raigad" /></label>
                </div>
                <button className="finder-action" data-press type="submit">Preview request<i aria-hidden="true"><ArrowRightIcon /></i></button>
                <p className="finder-hint">Local preview only. No request will be sent.</p>
                </>}
              </>
            ) : (
              <>
                <div className="finder-result" role="status">
                  {found.length ? (
                    <>
                      <div className="finder-who">
                        <span className="finder-faces" aria-hidden="true">
                          {found.slice(0, 3).map((creator) => {
                            const { photo } = creator.services.find(({ name }) => name === service) ?? creator.services[0];
                            return (
                              <Image
                                key={creator.slug}
                                src={photo.src}
                                alt=""
                                width={44}
                                height={44}
                                style={{ objectPosition: photo.position }}
                                unoptimized
                              />
                            );
                          })}
                        </span>
                        <div>
                          <p>{many(found.length)} can come to {town}</p>
                          <p>{summary(found)}</p>
                        </div>
                      </div>
                      <p className="finder-price">
                        {price ? (
                          <><strong>{price.range}</strong> {price.unit}, estimated</>
                        ) : (
                          "Choose a service to see prices."
                        )}
                      </p>
                    </>
                  ) : (
                    <p className="finder-none">No one brings this to {town} yet.</p>
                  )}
                </div>
                {found.length ? (
                  <Link className="finder-action" data-press href={`/creators?${listing}`}>
                    See {many(found.length)}<i aria-hidden="true"><LinkBusy><ArrowRightIcon /></LinkBusy></i>
                  </Link>
                ) : (
                  <button className="finder-action" type="button" onClick={() => pickService("")}>
                    Show all services<i aria-hidden="true"><ArrowRightIcon /></i>
                  </button>
                )}
              </>
            )}
          </div>
          {sampled && <p className="finder-note">{showcase ? "Counts, locations and prices are illustrative." : "Counts include sample profiles with stock photos. Prices are estimates."}</p>}
        </div>
      </form>

      <dialog
        className="area-preview"
        ref={dialog}
        aria-labelledby="area-preview-title"
        onClick={(event) => {
          if (event.currentTarget === event.target) dialog.current?.close();
        }}
      >
        <div>
          <button className="area-close" type="button" aria-label="Close preview" onClick={() => dialog.current?.close()}>
            <CloseIcon />
          </button>
          <h3 id="area-preview-title">Area request</h3>
          <dl>
            <dt>Location</dt><dd>{preview?.place}</dd>
            <dt>Service</dt><dd>{preview?.service}</dd>
          </dl>
          <p>This preview stays on this page. Nothing has been sent.</p>
          <button type="button" className="finder-action" onClick={() => dialog.current?.close()}>Edit request</button>
        </div>
      </dialog>
    </>
  );
}
