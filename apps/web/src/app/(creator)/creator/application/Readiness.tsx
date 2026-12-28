"use client";

import { useState, type CSSProperties } from "react";
import { CameraIcon, CheckIcon, PaletteIcon, UserIcon } from "../../../../features/header/icons";

const groups = [
  { id: "business", title: "Your business", icon: UserIcon,
    items: ["Your mobile number", "Business name and primary town", "A short introduction", "A portrait or logo, and a cover photo"] },
  { id: "services", title: "Your services", icon: PaletteIcon,
    items: ["The towns you cover", "What each offer includes", "A price range per event, session or other unit"] },
  { id: "portfolio", title: "Your portfolio", icon: CameraIcon,
    items: ["Chosen work for each category", "Permission to publish every piece", "Time for our team to review it before it goes live"] },
] as const;

/** A private checklist. It lives only on this screen: nothing is saved or sent. */
export function Readiness() {
  const [ready, setReady] = useState<string[]>([]);
  const done = ready.length;

  return (
    <section id="prepare" className="join-prepare" aria-labelledby="prepare-title">
      <div className="join-prepare-heading">
        <div>
          <h2 id="prepare-title">Before you <em>apply</em></h2>
          <p>Individual creators and studios can apply. You’ll need authority to represent one business and at least one eligible service.</p>
        </div>
        <p className="join-meter" role="status">
          <span style={{ "--done": done } as CSSProperties} aria-hidden="true">{done === groups.length ? <CheckIcon /> : `${done}/${groups.length}`}</span>
          {done === groups.length ? "You’re ready for when applications open." : `${done} of ${groups.length} ready`}
        </p>
      </div>
      <ul className="join-cards">
        {groups.map(({ id, title, icon: Icon, items }) => {
          const has = ready.includes(id);
          return (
            <li key={id} data-ready={has}>
              <span className="join-card-icon"><Icon /></span>
              <h3>{title}</h3>
              <ul>
                {items.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <button type="button" aria-pressed={has} aria-label={`I have these: ${title.toLowerCase()}`}
                onClick={() => setReady((now) => (has ? now.filter((other) => other !== id) : [...now, id]))}>
                <span aria-hidden="true"><CheckIcon /></span>I have these
              </button>
            </li>
          );
        })}
      </ul>
      <p className="join-note">Tick these off for yourself. Nothing is saved or sent.</p>
    </section>
  );
}
