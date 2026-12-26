const blades = Array.from({ length: 8 }, (_, index) => index);

/** Eight aperture blades. The dark plates underneath fill the gaps that open between the lit faces. */
export function LensIris() {
  return (
    <svg className="lens-iris" viewBox="-100 -100 200 200" aria-hidden="true">
      <g>
        {blades.map((index) => (
          <g key={index} transform={`rotate(${index * 45})`}>
            <path d="M-330 0 H330 V-330 H-330 Z" fill="#141518" />
          </g>
        ))}
        {blades.map((index) => (
          <g key={index} transform={`rotate(${index * 45})`}>
            <path d="M0 0 L-330 0 L-330 -330 Z" fill={index % 2 ? "#25262c" : "#1b1c20"} stroke="#50515a" strokeWidth={0.7} />
          </g>
        ))}
      </g>
    </svg>
  );
}

type BarrelProps = {
  /** Degrees the ring has been turned. */
  angle: number;
  /** Which of the six engravings is under the mark. */
  stop: number;
  labels: readonly string[];
  /** Rocks the ring a little, to show that it turns. */
  nudge: boolean;
};

/** The metal around the glass. Decorative: the buttons beside it offer the same services by name. */
export function LensBarrel({ angle, stop, labels, nudge }: BarrelProps) {
  return (
    <div className="lens-barrel" aria-hidden="true">
      <svg viewBox="0 0 640 640">
        <defs>
          <linearGradient id="lens-metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5d5e66" />
            <stop offset="0.3" stopColor="#17181b" />
            <stop offset="0.7" stopColor="#0c0c0e" />
            <stop offset="1" stopColor="#45464d" />
          </linearGradient>
        </defs>
        <circle cx="320" cy="320" r="279" fill="none" stroke="url(#lens-metal)" strokeWidth="78" />
        <circle cx="320" cy="320" r="268" fill="none" stroke="#111215" strokeWidth="50" />
      </svg>
      <div className="lens-nudge" data-on={nudge}>
        <svg className="lens-ring" viewBox="0 0 640 640" style={{ transform: `rotate(${angle}deg)` }}>
          <defs>
            <path id="lens-arc" d="M57 320 A263 263 0 0 1 583 320" />
          </defs>
          <circle cx="320" cy="320" r="306" fill="none" stroke="#050506" strokeWidth="17" strokeDasharray="7 9.022" />
          {[...labels, ...labels].map((label, index) => (
            <text
              key={index}
              transform={`rotate(${index * 60} 320 320)`}
              data-on={index === stop}
              data-far={index === (stop + 3) % 6}
            >
              <textPath href="#lens-arc" startOffset="50%">{label}</textPath>
            </text>
          ))}
        </svg>
      </div>
      <svg viewBox="0 0 640 640">
        <circle cx="320" cy="320" r="243" fill="none" stroke="#d9b985" strokeOpacity="0.55" strokeWidth="1.5" />
        <path d="M320 40 L311 24 L329 24 Z" fill="#d9b985" />
        <g fill="none" stroke="#d9b985" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M300 30.7 A290 290 0 0 0 262 35.9 M269 28.6 L262 35.9 L271.8 39.2" />
          <path d="M340 30.7 A290 290 0 0 1 378 35.9 M371 28.6 L378 35.9 L368.2 39.2" />
        </g>
        <circle className="lens-grip" cx="320" cy="320" r="279" fill="none" stroke="transparent" strokeWidth="78" />
      </svg>
    </div>
  );
}

const hints = {
  photo: "Turn the ring to change the photo",
  creator: "Swipe the photo for the next creator",
} as const;

/** Shows a newcomer the next thing to try. The buttons say the same to a screen reader. */
export function LensHint({ hint }: { hint: keyof typeof hints }) {
  return (
    <p className="lens-hint" data-hint={hint} aria-hidden="true">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11.5V5.2a1.6 1.6 0 0 1 3.2 0v5.3l4.9 1a2.4 2.4 0 0 1 1.9 2.7l-.5 3.4a4 4 0 0 1-4 3.4h-2.2a4 4 0 0 1-3.2-1.6l-3.3-4.5a1.5 1.5 0 0 1 2.2-2z" />
        <path className="lens-hint-ripple" d="M6.6 7.6a4.4 4.4 0 1 1 8 0" />
      </svg>
      {hints[hint]}
    </p>
  );
}
