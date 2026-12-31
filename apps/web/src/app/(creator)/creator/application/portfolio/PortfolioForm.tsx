"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { projectIssue, reviewLinks, type CreatorOffer, type Portfolio, type PortfolioSave, type Project, type ReviewLinks } from "@framesetu/operations-contracts";
import { familyLabels, serviceName } from "@framesetu/contracts/catalogue";
import { ApplicationShell } from "../../../../../features/creator-application/ApplicationShell";
import { goTo } from "../../../../../features/creator-application/entries";
import { describedBy, Field } from "../../../../../features/creator-application/Field";
import { SaveStatus, StepActions } from "../../../../../features/creator-application/StepActions";
import { creatorRequest } from "../../../../../features/creators/creatorRequest";
import { routes } from "../../../../../features/header/content";
import { ArrowRightIcon, CameraIcon, CheckIcon, ShieldCheckIcon } from "../../../../../features/header/icons";
import { ProjectEditor, withHttps } from "./ProjectEditor";

const links = {
  instagram: { label: "Instagram", placeholder: "https://instagram.com/yourname" },
  facebook: { label: "Facebook", placeholder: "https://facebook.com/yourpage" },
  linkedin: { label: "LinkedIn", placeholder: "https://linkedin.com/in/yourname" },
  website: { label: "Portfolio or website", placeholder: "https://yourstudio.in" },
};
type LinkKey = keyof typeof links;
const linkKeys = Object.keys(links) as LinkKey[];
const linkOk = (key: LinkKey, value: string) => reviewLinks.shape[key].safeParse(value).success;

const inFamily = (service: string, id: string) => service === id || service.startsWith(id + ".");

/** Each kind of work the creator offers needs at least one project, and makeup training one of its own. */
function categoriesOf(offers: CreatorOffer[]) {
  const list: [string, string][] = Object.entries(familyLabels).filter(([id]) => offers.some(offer => offer.service.startsWith(id + ".")));
  if (offers.some(offer => offer.service === "makeup.training")) list.push(["makeup.training", "Makeup training"]);
  return list.map(([id, title]) => ({
    id,
    title,
    // Where a new project for this kind starts.
    service: (offers.find(offer => inFamily(offer.service, id) && offer.service !== "makeup.training") ??
      offers.find(offer => inFamily(offer.service, id)))!.service,
  }));
}

const blank = (service: string): Project => ({
  id: "", images: [], details: {
    title: "", service, collection: "", caption: "", style: "", video: "", owner: "business", credit: "",
    permission: false, people: false, minors: false, guardian: false, comparison: false, featured: false, pair: false,
  },
});

export function PortfolioForm({ initial, offers, scope, prepared, locked }: {
  initial?: Portfolio;
  offers: CreatorOffer[];
  scope: string;
  prepared?: string[];
  /** The application is with the reviewers, and the server refuses every save until it is withdrawn. */
  locked: boolean;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [values, setValues] = useState<ReviewLinks>(initial?.links ?? { instagram: "", facebook: "", linkedin: "", website: "" });
  const [editing, setEditing] = useState<{ project: Project; key: number }>();
  const [pending, setPending] = useState(false);
  // Stays true until the next page is on screen, so a second click has nothing to land on.
  const [leaving, startLeaving] = useTransition();
  const [conflict, setConflict] = useState(false);
  const [error, setError] = useState("");
  const [editorError, setEditorError] = useState("");
  const [notice, setNotice] = useState("");
  // Set when the message in the bar only repeats what the fields already say.
  const [echo, setEcho] = useState(false);
  // Links whose field has been left, so a half-typed address is not called wrong.
  const [visited, setVisited] = useState<string[]>([]);
  const saving = pending || leaving;
  const closed = saving || conflict || locked;
  const changed = !!draft && JSON.stringify(values) !== JSON.stringify(draft.links);
  const projects = draft?.projects ?? [];
  const full = projects.length >= 30;

  const work = categoriesOf(offers).map(category => {
    const mine = projects.filter(item => inFamily(item.details.service, category.id));
    return {
      ...category,
      total: mine.length,
      ready: mine.filter(item => !projectIssue(item.details, offers)).length,
      unfinished: mine.find(item => projectIssue(item.details, offers)),
    };
  });

  function open(project: Project) {
    setEditorError("");
    setNotice("");
    setError("");
    setEditing({ project, key: (editing?.key ?? 0) + 1 });
  }
  const add = (service: string) => { if (!full) open(blank(service)); };

  // Everything that stands between this step and finished, in the order it appears on the page.
  const gaps = [
    ...(offers.length ? [] : [{ key: "service", label: "Add a service", message: "Add a service first.", target: "work-first", fix: () => goTo("work-first") }]),
    ...work.filter(category => !category.total).map(category => ({
      key: category.id, label: category.title + " work", message: `Add a project for ${category.title}.`,
      target: "work-cat-" + category.id, fix: () => add(category.service),
    })),
    ...projects.filter(item => projectIssue(item.details, offers)).map(item => ({
      key: item.id, label: item.details.title, message: `${item.details.title} · ${projectIssue(item.details, offers)}`,
      target: "work-" + item.id, fix: () => open(item),
    })),
  ];
  const checks = work.length + projects.length;
  const done = checks ? (work.filter(category => category.total).length +
    projects.filter(item => !projectIssue(item.details, offers)).length) / checks : 0;

  /** One change to the server: a project, a removal or the links. */
  async function send(change: PortfolioSave["change"], report: (message: string) => void) {
    if (!draft || pending || conflict) return;
    setPending(true);
    const result = await creatorRequest({ action: "savePortfolio", revision: draft.revision, scope, change });
    setPending(false);
    if (result.status === "conflict" || result.status === "expired" || result.status === "guest") {
      setConflict(true);
      report(result.status === "conflict" ? "This draft changed elsewhere. Reload before editing." : "Your session changed. Sign in again to continue.");
      return;
    }
    if (result.status !== "signedIn" || !result.portfolio) {
      report(result.status === "invalid" ? "Check the service, image files and links, then try again." : "Couldn’t save. Try again.");
      return;
    }
    setDraft(result.portfolio);
    router.refresh();
    return result.portfolio;
  }

  async function sendProject(change: PortfolioSave["change"]) {
    setEditorError("");
    const saved = await send(change, setEditorError);
    if (!saved) return false;
    setError("");
    setNotice(change.type === "remove" ? "Project removed." : "Project saved privately.");
    return true;
  }

  function type(key: LinkKey, value: string) {
    setValues({ ...values, [key]: value });
    setNotice("");
    if (!conflict) setError("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || closed) return;
    // Save draft, Save & continue, or the leave dialog's own save, which says where to go afterwards.
    const button = (event.nativeEvent as SubmitEvent).submitter;
    const finish = button?.getAttribute("value") === "continue";
    const to = finish ? routes.creatorContact : button?.dataset.to;
    setNotice("");
    // Enter submits without leaving the field, so addresses are completed here too.
    const typed = Object.fromEntries(linkKeys.map(key => [key, withHttps(values[key])])) as ReviewLinks;
    setValues(typed);
    const parsed = reviewLinks.safeParse(typed);
    if (!parsed.success) {
      setVisited(linkKeys);
      setEcho(true);
      setError("Use a full https:// link for each profile or leave it blank.");
      goTo("link-" + linkKeys.find(key => !linkOk(key, typed[key])));
      return;
    }
    if (finish && !draft.complete) {
      setEcho(false);
      setError(gaps[0]?.message ?? "Complete the permissions and category checks to finish this step.");
      if (gaps[0]) goTo(gaps[0].target);
      return;
    }
    setError("");
    if (JSON.stringify(parsed.data) === JSON.stringify(draft.links)) {
      if (to) startLeaving(() => router.push(to));
      else setNotice("Everything here is already saved.");
      return;
    }
    const result = await send({ type: "links", links: parsed.data }, setError);
    if (!result) return;
    setValues(result.links);
    if (to && (!finish || result.complete)) startLeaving(() => router.push(to));
    else setNotice("Review links saved.");
  }

  return (
    <ApplicationShell step="portfolio" title="Portfolio" accent="& rights"
      intro="Show work for each kind of service you offer, and confirm that you may publish it."
      prepared={prepared && (draft?.complete ? [...prepared, "portfolio"] : prepared.filter(id => id !== "portfolio"))}
      dirty={changed} busy={saving} saveForm={conflict || locked ? undefined : "apply-form"}
      note={<>
        <ShieldCheckIcon />
        <h2>How review works</h2>
        <p>An authorised FrameSetu reviewer checks your work, credits and permissions before approval.</p>
      </>}>
      {!draft ? (
        <p role="alert">Your draft is unavailable. <button type="button" onClick={() => window.location.reload()}>Try again</button></p>
      ) : <>
        {locked && <div className="apply-locked">
          <span>Your application is locked for review. Withdraw it first to make changes.</span>
          <Link href={routes.creatorReview}>View submission <ArrowRightIcon /></Link>
        </div>}
        <form id="apply-form" method="post" noValidate onSubmit={save}>
          <div className="apply-card work">
            <section className="apply-section" aria-labelledby="work-title">
              <h2 id="work-title" className="work-title">Your work</h2>
              <p className="apply-hint">Add at least one project for each kind of work you offer.{!locked && " Each project is saved as soon as you press Save project."}</p>
              {offers.some(offer => offer.service === "makeup.training") &&
                <p className="apply-hint">For makeup training, include a teaching demonstration, course sample or authorised student work.</p>}

              {!!work.length && <div className="work-cats">
                {work.map(category => (
                  <button type="button" className="work-cat" id={"work-cat-" + category.id} key={category.id}
                    data-ready={(category.ready > 0 && !category.unfinished) || undefined} disabled={closed || (full && !category.unfinished)}
                    onClick={() => category.unfinished ? open(category.unfinished) : add(category.service)}>
                    <i aria-hidden="true">{category.ready && !category.unfinished ? <CheckIcon /> : "+"}</i>
                    <span>
                      <strong>{category.title}</strong>
                      <small>{category.unfinished ? "Finish " + category.unfinished.details.title :
                        category.total ? `${category.ready} ready${locked ? "" : " · add more"}` : "Needs a project"}</small>
                    </span>
                  </button>
                ))}
              </div>}

              <div className="work-grid">
                {projects.map(item => {
                  const issue = projectIssue(item.details, offers);
                  return (
                    <article className="work-card" key={item.id} data-ready={!issue || undefined}>
                      <div className="work-prints">
                        {item.images.map((image, i) => <div key={i}>
                          <Image src={image} unoptimized fill alt={item.details.pair ? i ? "After" : "Before" : item.details.title} />
                        </div>)}
                      </div>
                      <div className="work-copy">
                        <h3>{item.details.title}</h3>
                        <p>{serviceName(item.details.service, offers)}{(item.details.video || item.details.uploadedVideo) && " · Video"}{item.details.pair && " · Before and after"}</p>
                        {item.details.caption && <p className="work-caption">{item.details.caption}</p>}
                        <p className="work-state">{issue || <><CheckIcon />Ready for review</>}</p>
                      </div>
                      <button type="button" className="work-open" id={"work-" + item.id} disabled={saving || conflict}
                        aria-label={(locked ? "View " : "Edit ") + item.details.title} onClick={() => open(item)}>
                        <span>{locked ? "View" : "Edit"}</span>
                      </button>
                    </article>
                  );
                })}
                {!locked && !!offers.length && !full && <button type="button" className="work-add" disabled={closed}
                  onClick={() => add((work.find(category => !category.total) ?? work[0])?.service ?? offers[0]!.service)}>
                  <CameraIcon />
                  <strong>Add project</strong>
                  <small>Photo, before and after, or video</small>
                </button>}
              </div>
              {!offers.length && <div className="work-empty">
                <p>Your projects are filed under your services, and you haven’t added one yet.</p>
                <Link id="work-first" href={routes.creatorServices}>Add a service first <ArrowRightIcon /></Link>
              </div>}
              {full && <p className="apply-hint">You’ve reached the 30-project draft limit.</p>}
            </section>

            <fieldset className="apply-section" disabled={closed}>
              <legend>Links for review</legend>
              <p className="apply-hint">Optional. Share profiles or published work to help the FrameSetu team verify your business. These links stay private to your application.</p>
              <div className="work-links">
                {linkKeys.map(key => {
                  const id = "link-" + key;
                  const problem = visited.includes(key) && !linkOk(key, values[key]) ? "Use a full https:// link or leave it blank." : "";
                  return (
                    <Field key={key} id={id} label={links[key].label} tag="Optional" error={problem} valid={!!values[key] && linkOk(key, values[key])}>
                      <input id={id} type="url" inputMode="url" maxLength={500} placeholder={links[key].placeholder} value={values[key]}
                        aria-invalid={!!problem} aria-describedby={describedBy(id, undefined, problem)}
                        onChange={event => type(key, event.target.value)}
                        onBlur={() => {
                          const tidy = withHttps(values[key]);
                          if (tidy !== values[key]) type(key, tidy);
                          setVisited(list => list.includes(key) ? list : [...list, key]);
                        }} />
                    </Field>
                  );
                })}
              </div>
            </fieldset>
          </div>
          {!locked && <div className="apply-dock">
            <span className="apply-meter" aria-hidden="true"><i style={{ transform: `scaleX(${done})` }} /></span>
            <div className="apply-dock-inner">
              <div className="apply-info">
                <div className="apply-left" data-many>
                  {gaps.length ? <>
                    <strong>{gaps.length}<span className="apply-long">{gaps.length === 1 ? " thing" : " things"}</span> left</strong>
                    {gaps.slice(0, 3).map(gap => <button type="button" key={gap.key} disabled={saving || conflict} onClick={gap.fix}>
                      <span className="work-chip">{gap.label}</span>
                    </button>)}
                    {gaps.length > 3 && <span className="apply-long">+{gaps.length - 3} more</span>}
                  </> : <strong>
                    <span className="apply-orb"><CheckIcon /></span>
                    {draft.complete && !changed ? "Step complete" : "Ready to save and finish"}
                  </strong>}
                  {changed && !saving && <span className="apply-unsaved">Unsaved<span className="apply-long"> links</span></span>}
                </div>
                {error && <p role="alert" data-echo={echo || undefined}>{error}</p>}
                {conflict && <button type="button" className="apply-reload" onClick={() => window.location.reload()}>Reload saved draft</button>}
                <SaveStatus busy={saving && !editing ? "Saving…" : ""} notice={notice} />
              </div>
              <StepActions step="portfolio" busy={saving} disabled={closed} />
            </div>
          </div>}
        </form>
        {editing && <ProjectEditor key={editing.key} initial={editing.project} offers={offers} locked={locked} saving={pending}
          conflict={conflict} error={editorError} onClose={() => setEditing(undefined)}
          onSave={project => sendProject({ type: "project", project })}
          onRemove={() => sendProject({ type: "remove", id: editing.project.id })} />}
      </>}
    </ApplicationShell>
  );
}
