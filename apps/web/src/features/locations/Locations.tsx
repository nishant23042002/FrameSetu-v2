import Image from "next/image";
import { ArrowUpRightIcon, PinIcon } from "../header/icons";
import { AreaRequest } from "./AreaRequest";
import "./locations.css";

export function Locations() {
  return (
    <section className="locations" id="locations" aria-labelledby="locations-title">
      <div className="locations-heading">
        <h2 id="locations-title">Raigad <em>first.</em></h2>
      </div>
      <div className="locations-layout">
        <figure className="locations-landscape">
          <Image
            src="/media/locations/raigad-fort.webp"
            alt="Raigad Fort overlooking the green hills of Maharashtra"
            fill
            unoptimized
          />
          <figcaption>
            <span><PinIcon width={17} height={17} />Raigad Fort</span>
            <a
              href="https://www.pexels.com/photo/aerial-view-of-raigad-fort-maharashtra-30308411/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Photo by ABHI MoRE <ArrowUpRightIcon width={14} height={14} />
            </a>
          </figcaption>
        </figure>
        <AreaRequest />
      </div>
    </section>
  );
}
