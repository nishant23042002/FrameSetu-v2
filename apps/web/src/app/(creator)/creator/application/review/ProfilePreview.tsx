import Image from "next/image";
import Link from "next/link";
import { serviceName } from "@framesetu/contracts/catalogue";
import type { CreatorReview } from "@framesetu/operations-contracts";
import { routes } from "../../../../../features/header/content";
import { ChevronDownIcon, MailIcon, PhoneIcon, PinIcon } from "../../../../../features/header/icons";

const rupees = new Intl.NumberFormat("en-IN");
function price(min: string, max: string, unit: string) {
  if (!min) return "Price pending";
  return "₹" + rupees.format(Number(min)) + (max ? "–₹" + rupees.format(Number(max)) : "") + " " + unit;
}

/** The way to the step a part comes from, so a mistake can be fixed where it is seen. */
function Edit({ href, what }: { href: string; what: string }) {
  return <Link className="review-edit" data-press href={href} aria-label={"Edit " + what}>Edit</Link>;
}

export function ProfilePreview({ review, editable }: { review: CreatorReview; editable: boolean }) {
  const { business, portfolio, contact } = review;
  const name = (id: string) => serviceName(id, review.services.offers);
  const publicPhone = contact.call || contact.whatsapp;
  const head = (title: string, href: string, what: string) => (
    <div className="review-head"><h3>{title}</h3>{editable && <Edit href={href} what={what} />}</div>
  );
  return (
    <section className="review-profile" aria-label="Customer profile preview">
      <div className="review-cover">
        {business.cover ? <Image src={business.cover} alt="Profile cover" fill unoptimized /> :
          <p>Your cover image goes here</p>}
        {business.portrait && <Image className="review-portrait" src={business.portrait} alt="" width={84} height={84} unoptimized />}
      </div>
      <div className="review-body">
        <div className="review-name">
          <h2>{business.name || "Your business name"}</h2>
          {editable && <Edit href={routes.creatorBusiness} what="profile details" />}
        </div>
        {business.base && <p className="review-location"><PinIcon />{business.base} · {business.kind === "studio" ? "Studio" : "Individual"}</p>}
        <p>{business.introduction || "Add an introduction in Business identity."}</p>
        <div className="review-channels">
          <span data-main><MailIcon />Send enquiry</span>
          {contact.call && <span><PhoneIcon />Call</span>}
          {contact.whatsapp && <span>WhatsApp</span>}
          {editable && <Edit href={routes.creatorContact} what="contact buttons" />}
        </div>
        {publicPhone && <p>+91 {contact.mobile}</p>}
        {head("Portfolio", routes.creatorPortfolio, "portfolio")}
        {!portfolio.projects.length && <p>Add projects in Portfolio &amp; rights.</p>}
        <div className="review-gallery">
          {portfolio.projects.map(({ id, details, images }) => (
            <figure key={id}>
              <div>{images.map((src, index) => <Image key={index} src={src} alt={details.title} width={320} height={240} unoptimized />)}</div>
              <figcaption>
                <strong>{details.title}</strong>
                <small>{[name(details.service), details.collection, details.style, (details.video || details.uploadedVideo) && "Video"].filter(Boolean).join(" · ")}</small>
                {details.caption && <p>{details.caption}</p>}
                {details.credit && <p>{details.credit}</p>}
              </figcaption>
            </figure>
          ))}
        </div>
        {head("Services & estimates", routes.creatorServices, "services")}
        {!review.services.offers.length && <p>Add a service to show pricing and coverage.</p>}
        {review.services.offers.map(item => (
          <details key={item.service}>
            <summary><span>{name(item.service)}<small>{(item.max ? "" : "From ") + price(item.min, item.max, item.unit)}</small></span><ChevronDownIcon /></summary>
            <p>{item.speciality}</p>
            <p>{[...item.delivery, ...item.towns].join(" · ")}</p>
            <p>{item.factors}</p>
            <p>{item.availability}</p>
          </details>
        ))}
        {review.packages.items.length > 0 && head("Packages", routes.creatorPackages, "packages")}
        {review.packages.items.map(item => (
          <details key={item.id}>
            <summary><span>{item.title || "Untitled package"}<small>{price(item.min, item.mode === "range" ? item.max : "", item.unit)}</small></span><ChevronDownIcon /></summary>
            <p>{[item.service, ...item.additional].map(name).join(" · ")}</p>
            {Object.entries({ Duration: item.duration, Includes: item.includes, Excludes: item.excludes,
              Travel: item.travel, Extras: item.extras, Advance: item.advance, Cancellation: item.cancellation,
              ...item.details }).map(([label, value]) => value && <p key={label}><strong>{label} · </strong>{value}</p>)}
          </details>
        ))}
      </div>
    </section>
  );
}
