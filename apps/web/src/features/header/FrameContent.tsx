import type { HeaderLink } from "./HeaderBar";
import { ArrowUpRightIcon } from "./icons";
import { NAV_ICONS } from "./nav-icons";

export function FrameContent({
  link,
  index,
  description,
  descriptionId,
}: {
  link: HeaderLink;
  index: number;
  description?: string;
  descriptionId: string;
}) {
  const Icon = NAV_ICONS[link.id];
  return (
    <>
      <span className="fr-top" aria-hidden="true">
        <span className="fr-n">{String(index + 1).padStart(2, "0")}</span>
        <span className="fr-ic">
          {Icon ? <Icon width={20} height={20} strokeWidth={1.5} /> : null}
        </span>
      </span>
      <span className="fr-txt">
        <span className="fr-t">{link.label}</span>
        <ArrowUpRightIcon className="fr-arrow" width={18} height={18} aria-hidden="true" />
        {description && <small className="fr-d" id={descriptionId} aria-hidden="true">{description}</small>}
      </span>
    </>
  );
}
