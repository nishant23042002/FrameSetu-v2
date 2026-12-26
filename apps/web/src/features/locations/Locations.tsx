import Image from "next/image";
import { ArrowUpRightIcon, PinIcon } from "../header/icons";
import { AreaFinder } from "./AreaFinder";
import "./locations.css";

export function Locations() {
  return (
    <section className="locations" id="locations" aria-labelledby="locations-title">
      <Image
        className="locations-photo"
        src="/media/locations/raigad-fort.webp"
        alt="Raigad Fort overlooking the green hills of Maharashtra"
        width={1440}
        height={960}
        unoptimized
      />
      <div className="locations-inner">
        <div className="locations-intro">
          <div>
            <h2 id="locations-title">Raigad <em>first.</em></h2>
            <p>Pick your town and see who can come, what they make and what it costs.</p>
          </div>
          <p className="locations-credit">
            <span><PinIcon width={17} height={17} />Raigad Fort</span>
            <a
              href="https://www.pexels.com/photo/aerial-view-of-raigad-fort-maharashtra-30308411/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Photo by ABHI MoRE <ArrowUpRightIcon width={14} height={14} />
            </a>
          </p>
        </div>
        <AreaFinder />
      </div>
    </section>
  );
}
