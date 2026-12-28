"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { PinIcon } from "../header/icons";
import { describe, isSample, usesStock, type Creator } from "./creators";
import type { Collection, PortfolioItem } from "./portfolio";

type Props = {
  creator: Creator;
  intro: string;
  cover: readonly PortfolioItem[];
  collections: readonly Collection[];
  onOpen: (collectionId: string) => void;
  actions: ReactNode;
};

/** The top of a portfolio: up to three photographs, each leading to the collection it comes from. */
export function ProfileCover({ creator, intro, cover, collections, onOpen, actions }: Props) {
  // Which photograph a swipe has reached. Only narrow screens show them one at a time.
  const [at, setAt] = useState(0);

  return (
    <header className="profile-cover" data-panels={cover.length}>
      <div className="cover-identity">
        {isSample(creator) && <p className="profile-sample">{usesStock(creator) ? "Sample · Stock photos" : "Sample listing · Illustrative prices and locations"}</p>}
        <h1>{creator.name}</h1>
        <p className="cover-craft"><PinIcon width={16} height={16} />{creator.craft} in {creator.base}</p>
        <p className="cover-intro">{intro}</p>
      </div>

      {cover.length > 0 && (
        <div className="cover-frames" onScroll={({ currentTarget }) =>
          setAt(Math.round(currentTarget.scrollLeft / Math.max(1, currentTarget.clientWidth)))}>
          {cover.map((item, index) => {
            const collection = collections.find(({ items }) => items.some(({ id }) => id === item.id));
            const count = collection?.items.length ?? 0;
            return (
              <div className="cover-frame" key={item.id}>
                <Image src={item.photo.src} alt={describe(creator, item.photo)} fill unoptimized
                  loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"}
                  style={{ objectPosition: item.photo.position }} />
                {collection && (
                  <>
                    {/* A larger target for a mouse. The labelled button is the one that is announced. */}
                    <button type="button" className="cover-hit" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(collection.id)} />
                    <button type="button" className="cover-jump" aria-label={`See ${collection.label}: ${count} ${count === 1 ? "photo" : "photos"}`}
                      onClick={() => onOpen(collection.id)}>
                      <strong>{collection.label}</strong>
                      <span>{count} {count === 1 ? "photo" : "photos"}</span>
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {cover.length > 1 && (
        <p className="cover-at" aria-hidden="true">
          {cover.map((item, index) => <i key={item.id} data-on={index === at} />)}
        </p>
      )}

      <div className="cover-actions">{actions}</div>
    </header>
  );
}
