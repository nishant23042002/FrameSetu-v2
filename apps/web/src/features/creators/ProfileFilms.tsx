"use client";

import Image from "next/image";
import { useState } from "react";
import { describe, type Creator } from "./creators";
import { embedSrc, type Film } from "./profileContent";

/** Films load nothing from the video provider until someone presses play. */
export function ProfileFilms({ creator, films }: { creator: Creator; films: readonly Film[] }) {
  const [playing, setPlaying] = useState<string>();

  return (
    <section id="films" className="profile-section profile-films" aria-labelledby="films-title">
      <h2 id="films-title">Films</h2>
      <ul data-count={films.length}>
        {films.map(({ id, title, poster, service, video }) => {
          const src = video && embedSrc(video);
          return (
            <li key={id}>
              <div className="film-frame">
                {src && playing === id ? (
                  <iframe
                    src={src}
                    title={title}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    // The providers refuse to play for a page that sends no address at all.
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : (
                  <>
                    <Image src={poster.src} alt={describe(creator, poster)} fill unoptimized loading="lazy"
                      style={{ objectPosition: poster.position }} />
                    {src ? (
                      <button type="button" className="film-play" aria-label={`Play ${title}`} onClick={() => setPlaying(id)}>
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
                          <path d="M8 5.5v13l11-6.5z" />
                        </svg>
                      </button>
                    ) : (
                      <span className="film-missing">Video not added yet</span>
                    )}
                  </>
                )}
              </div>
              <h3>{title}</h3>
              {service && <p>{service}</p>}
              {/* A way through for anyone whose player will not load. */}
              {video && src && (
                <a href={video.provider === "youtube" ? `https://www.youtube.com/watch?v=${video.id}` : `https://vimeo.com/${video.id}`}
                  target="_blank" rel="noreferrer">
                  Watch on {video.provider === "youtube" ? "YouTube" : "Vimeo"}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
