"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import { businessImageLimit, projectDetails, projectIssue, videoLink, type CreatorOffer, type Project } from "@framesetu/operations-contracts";
import { serviceName } from "@framesetu/contracts/catalogue";
import { Chips } from "../../../../../features/creator-application/Chips";
import { describedBy, Field } from "../../../../../features/creator-application/Field";
import { CameraIcon, ChevronDownIcon, CloseIcon, ExternalIcon, FilmIcon, GridIcon } from "../../../../../features/header/icons";

type Details = Project["details"];
type Right = "permission" | "people" | "minors" | "guardian" | "comparison" | "featured";

const owners = { business: "My business", team: "Team member or agency", other: "Another business", student: "Student work" };
const formats = [
  { id: "photo", name: "Photograph", about: "One image", icon: CameraIcon },
  { id: "pair", name: "Before and after", about: "Two images", icon: GridIcon },
  { id: "video", name: "Video link", about: "YouTube or Vimeo", icon: ExternalIcon },
  { id: "upload", name: "Upload MP4", about: "A short clip", icon: FilmIcon },
] as const;
const imageTypes = ["image/png", "image/jpeg", "image/webp"];
const styleHint = "Words such as candid, cinematic or traditional.";

const formatOf = (details: Details) => details.pair ? "pair" : details.uploadedVideo ? "upload" : details.video ? "video" : "photo";

/** Adds the https:// people tend to leave off, so a pasted address is not turned away for it. */
export function withHttps(value: string) {
  const text = value.trim();
  return text && !text.includes("://") && /^[^\s/]+\.[^\s]+$/.test(text) ? "https://" + text : text;
}

// The video field starts out holding "https://", which a pasted address then repeats.
const tidyVideo = (value: string) => withHttps(value.replace(/^https:\/\/(?=https?:\/\/)/, ""));

export function ProjectEditor({ initial, offers, locked, saving, conflict, error, onSave, onRemove, onClose }: {
  initial: Project;
  offers: CreatorOffer[];
  /** With the reviewers: the project can be read but not changed. */
  locked: boolean;
  saving: boolean;
  conflict: boolean;
  error: string;
  /** Both say whether the change reached the server, so the editor knows whether to close. */
  onSave: (project: Project) => Promise<boolean>;
  onRemove: () => Promise<boolean>;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [item, setItem] = useState(initial);
  // The slot whose file is being read. The clip's slot is -1.
  const [reading, setReading] = useState<number>();
  const [over, setOver] = useState<number>();
  const [clipName, setClipName] = useState("");
  const [warning, setWarning] = useState("");
  // Set when changing the work has unticked a permission given for what was there before.
  const [cleared, setCleared] = useState(false);
  const [asking, setAsking] = useState<"discard" | "remove">();
  const { details, images } = item;
  const format = formatOf(details);
  const closed = saving || conflict || locked;
  const disabled = closed || reading !== undefined;
  const dirty = !locked && (item.videoFile !== initial.videoFile || images.length !== initial.images.length ||
    images.some((image, i) => image !== initial.images[i]) || JSON.stringify(details) !== JSON.stringify(initial.details));
  const pictured = !!images[0] && (!details.pair || !!images[1]);
  const slots = details.pair ? ["Before", "After"] : [format === "video" || format === "upload" ? "Video still" : "Photo"];
  // What to do next, in the order the form is filled.
  const next = !pictured ? (details.pair ? "Add the before and after images." : "Add an image.") :
    format === "upload" && !item.videoFile && !initial.details.uploadedVideo ? "Choose an MP4 clip." :
    format === "video" && !videoLink(details.video) ? "Paste a YouTube or Vimeo link." :
    !details.title.trim() ? "Give the project a title." : projectIssue(details, offers);
  const onlyRights = !!next && /permission|consent/i.test(next);

  useEffect(() => dialog.current?.showModal(), []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change(update: Partial<Details>, withdrawn: Right[] = []) {
    if (withdrawn.some(right => details[right])) setCleared(true);
    setItem({ ...item, details: { ...details, ...update, ...Object.fromEntries(withdrawn.map(right => [right, false])) } });
    setWarning("");
  }

  function choose(value: typeof formats[number]["id"]) {
    const pair = value === "pair";
    const withdrawn: Right[] = ["comparison", "permission", "people", "featured"];
    if (withdrawn.some(right => details[right])) setCleared(true);
    setItem({
      ...item, videoFile: undefined, images: pair ? images : images.slice(0, 1),
      details: { ...details, pair, uploadedVideo: value === "upload", video: value === "video" ? "https://" : "",
        comparison: false, permission: false, people: false, featured: false },
    });
    setClipName("");
    setWarning("");
  }

  async function upload(index: number, file?: File) {
    if (!file || disabled) return;
    const clip = index === -1;
    if ((clip ? file.type !== "video/mp4" : !imageTypes.includes(file.type)) || file.size > businessImageLimit) {
      setWarning(clip ? "Choose an MP4 clip up to 3 MB." : "Choose a JPG, PNG or WebP image up to 3 MB.");
      return;
    }
    setReading(index);
    try {
      const reader = new FileReader();
      const data = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const pictures = [...images];
      if (!clip) pictures[index] = data;
      else setClipName(file.name);
      const withdrawn: Right[] = ["permission", "people", "guardian", "comparison", "featured"];
      if (withdrawn.some(right => details[right])) setCleared(true);
      setItem({
        ...item, images: pictures, videoFile: clip ? data : item.videoFile,
        details: { ...details, permission: false, people: false, guardian: false, comparison: false, featured: false },
      });
      setWarning("");
    } catch {
      setWarning("Choose a different file and try again.");
    } finally {
      setReading(undefined);
    }
  }

  function drag(index: number) {
    return {
      onDragOver: (event: DragEvent) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        // Without this the browser would leave the page to open the file.
        event.preventDefault();
        if (!disabled) setOver(index);
      },
      onDragLeave: (event: DragEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(undefined);
      },
      onDrop: (event: DragEvent) => {
        event.preventDefault();
        setOver(undefined);
        void upload(index, event.dataTransfer.files[0]);
      },
    };
  }

  function fail(message: string, id: string) {
    setWarning(message);
    document.getElementById(id)?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) return;
    // Enter submits without leaving the field, so the address is completed here too.
    const video = tidyVideo(details.video);
    const parsed = projectDetails.safeParse({ ...details, video });
    if (!pictured) return fail("Add the required images.", images[0] ? "work-image-1" : "work-image-0");
    if (video && !videoLink(video)) return fail("Use a YouTube or Vimeo video link.", "work-video");
    if (details.uploadedVideo && !item.videoFile && !initial.details.uploadedVideo) return fail("Choose an MP4 clip.", "work-clip");
    if (!details.title.trim()) return fail("Enter a project title.", "work-name");
    if (!offers.some(offer => offer.service === details.service)) return fail("Choose a saved service.", "work-service");
    if (details.owner !== "business" && !details.credit.trim()) return fail("Credit the owner and describe your role.", "work-credit");
    if (!parsed.success) return setWarning("Check the project details and links.");
    if (await onSave({ ...item, details: parsed.data })) dialog.current?.close();
  }

  function leave() {
    if (saving) return;
    if (dirty) setAsking("discard");
    else dialog.current?.close();
  }

  function permission(key: Right, text: string, tag?: string) {
    return <label className="apply-check">
      <input type="checkbox" checked={details[key]} onChange={event => {
        setCleared(false);
        change({ [key]: event.target.checked });
      }} />
      <span>{text}{tag && <small>{tag}</small>}</span>
    </label>;
  }

  return (
    <dialog ref={dialog} className="work-editor" aria-labelledby="work-heading" onClose={onClose}
      onCancel={event => { event.preventDefault(); leave(); }}
      // Caught at the key, because a browser closes the dialog anyway on a second refused Escape.
      onKeyDown={event => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        if (asking) setAsking(undefined);
        else leave();
      }}>
      <form method="post" noValidate onSubmit={submit}>
        <header className="work-editor-head">
          <div>
            <h2 id="work-heading">{locked ? "Project" : item.id ? "Edit project" : "Add project"}</h2>
            <p>{locked ? "Locked while your application is reviewed." : "Private until your application is approved."}</p>
          </div>
          <button type="button" aria-label="Close editor" disabled={saving} onClick={leave}><CloseIcon /></button>
        </header>

        <div className="work-editor-body">
          <fieldset className="work-col" disabled={disabled}>
            <div className="apply-group" role="radiogroup" aria-labelledby="work-format">
              <div className="apply-label"><h3 id="work-format">Format</h3></div>
              <div className="work-formats">
                {formats.map(({ id, name, about, icon: Glyph }) => (
                  <label key={id}>
                    <input type="radio" name="work-format" checked={format === id} onChange={() => choose(id)} />
                    <Glyph />
                    <span>{name}<small>{about}</small></span>
                  </label>
                ))}
              </div>
            </div>

            {format === "video" && <Field id="work-video" label="YouTube or Vimeo link" tag="Required"
              valid={videoLink(details.video) === true}>
              <input id="work-video" type="text" inputMode="url" maxLength={500} value={details.video}
                onChange={event => change({ video: event.target.value || "https://" }, ["permission", "people", "guardian", "featured"])}
                onBlur={() => {
                  const tidy = tidyVideo(details.video);
                  if (tidy && tidy !== details.video) change({ video: tidy });
                }} />
            </Field>}

            {format === "upload" && <div className="work-clip" data-over={over === -1 || undefined} {...drag(-1)}>
              <label htmlFor="work-clip">
                {reading === -1 ? <span className="press-loader" aria-hidden="true" /> : <FilmIcon />}
                <span>
                  <strong>MP4 clip · Up to 3 MB</strong>
                  <small>{item.videoFile ? "Clip selected" + (clipName ? ": " + clipName : ".") :
                    initial.details.uploadedVideo ? "Saved clip. Choose a file to replace it." : "Choose a short clip."}</small>
                </span>
              </label>
              <input id="work-clip" type="file" accept="video/mp4" onChange={event => {
                void upload(-1, event.target.files?.[0]);
                event.target.value = "";
              }} />
            </div>}
            {format === "upload" && <p className="apply-hint work-near">The video stays private during review.</p>}

            <div>
              <div className="work-drops" data-pair={details.pair || undefined}>
                {slots.map((label, i) => (
                  <div className="work-drop" key={label} data-filled={images[i] ? "" : undefined} data-over={over === i || undefined} {...drag(i)}>
                    <label>
                      {images[i] && <Image src={images[i]!} fill unoptimized alt="" />}
                      <span className="work-drop-copy">
                        {reading === i ? <span className="press-loader" aria-hidden="true" /> : <CameraIcon />}
                        <strong>{images[i] ? "Replace " : "Upload "}{label}</strong>
                        <small>Drop it here or browse</small>
                      </span>
                      <input id={"work-image-" + i} type="file" aria-label={label} accept="image/jpeg,image/png,image/webp"
                        onChange={event => {
                          void upload(i, event.target.files?.[0]);
                          event.target.value = "";
                        }} />
                    </label>
                  </div>
                ))}
              </div>
              <p className="apply-hint">JPG, PNG or WebP · Up to 3 MB each</p>
            </div>
          </fieldset>

          <fieldset className="work-col" disabled={disabled}>
            <Field id="work-name" label="Project title" tag="Required" valid={!!details.title.trim()}>
              <input id="work-name" type="text" maxLength={100} value={details.title} placeholder="e.g. A wedding in Alibag"
                onChange={event => change({ title: event.target.value })} />
            </Field>

            <Field id="work-service" label="Service" tag="Required"
              hint={details.service === "makeup.training" ? "Show a teaching demonstration, course sample or credited student work with permission." : undefined}>
              <select id="work-service" value={details.service} onChange={event => change({ service: event.target.value })}>
                {!offers.some(offer => offer.service === details.service) && <option disabled value={details.service}>Choose a replacement</option>}
                {offers.map(offer => <option key={offer.service} value={offer.service}>{serviceName(offer.service, offers)}</option>)}
              </select>
              <ChevronDownIcon />
            </Field>

            <details className="work-extra">
              <summary>
                <span>Caption, collection &amp; style<small>
                  {[details.caption, details.collection, details.style].filter(value => value.trim()).length || "Optional"}
                  {[details.caption, details.collection, details.style].some(value => value.trim()) && " added"}
                </small></span>
                <ChevronDownIcon />
              </summary>
              <div>
                <Field id="work-caption" label="Caption" tag="Optional">
                  <textarea id="work-caption" rows={2} maxLength={300} value={details.caption} onChange={event => change({ caption: event.target.value })} />
                </Field>
                <Field id="work-collection" label="Collection" tag="Optional" hint="Projects with the same name are shown together.">
                  <input id="work-collection" type="text" maxLength={60} value={details.collection}
                    aria-describedby={describedBy("work-collection", "hint")} onChange={event => change({ collection: event.target.value })} />
                </Field>
                <Field id="work-style" label="Style" tag="Optional" hint={styleHint}>
                  <input id="work-style" type="text" maxLength={50} value={details.style}
                    aria-describedby={describedBy("work-style", styleHint)} onChange={event => change({ style: event.target.value })} />
                </Field>
              </div>
            </details>

            <div className="apply-group" role="radiogroup" aria-labelledby="work-owner">
              <div className="apply-label"><h3 id="work-owner">Who made this work?</h3></div>
              <Chips options={Object.keys(owners) as Details["owner"][]} selected={[details.owner]} single="work-owner"
                label={owner => owners[owner]} onToggle={owner => {
                  if (details.permission) setCleared(true);
                  change({ owner, permission: false, credit: "" });
                }} />
            </div>
            {details.owner !== "business" && <Field id="work-credit" label="Credit and your contribution" tag="Required">
              <textarea id="work-credit" rows={2} maxLength={180} value={details.credit} placeholder="Who made it, and what you did"
                onChange={event => change({ credit: event.target.value })} />
            </Field>}

            <div className="apply-group" role="group" aria-labelledby="work-rights">
              <div className="apply-label">
                <h3 id="work-rights">Publication rights</h3>
                <small>Needed to finish</small>
              </div>
              {cleared && <p className="work-cleared" role="status">The work changed, so please confirm the permissions again.</p>}
              <div className="apply-checks">
                {permission("permission", "I have the rights holder’s permission to publish this work on my profile.")}
                {permission("people", "Everyone recognisable has agreed to publication, or nobody is identifiable.")}
                {permission("minors", "This work includes children.", "Tick only if it does")}
                {details.minors && permission("guardian", "I have documented guardian permission for each child.")}
                {details.pair && permission("comparison", "Both images and the side-by-side comparison have been authorised.")}
                {permission("featured", "FrameSetu may also feature this work on its homepage.", "Optional")}
              </div>
            </div>
          </fieldset>
        </div>

        <footer className="work-editor-foot">
          {asking ? <>
            <p role="alert">{asking === "remove" ? "Remove this project from your application?" : "Close without saving what you changed?"}</p>
            <div>
              <button type="button" className="work-quiet" onClick={() => setAsking(undefined)}>
                {asking === "remove" ? "Keep project" : "Keep editing"}
              </button>
              <button type="button" className="work-danger" data-press aria-busy={saving} disabled={saving} onClick={async () => {
                if (asking === "discard" || await onRemove()) dialog.current?.close();
                else setAsking(undefined);
              }}>{asking === "remove" ? "Yes, remove it" : "Discard changes"}</button>
            </div>
          </> : <>
            {warning || error ? <p role="alert">{warning || error}</p> :
              <p role="status">
                {reading !== undefined ? "Reading file…" : saving ? "Saving…" : locked ? "" : !next ? "Ready to save. Permissions confirmed." :
                  onlyRights ? next + " You can save now and confirm later." : next}
              </p>}
            <div>
              {!locked && item.id && <button type="button" className="apply-entry-remove" disabled={disabled}
                onClick={() => setAsking("remove")}>Remove project</button>}
              {conflict && <button type="button" className="work-quiet" onClick={() => window.location.reload()}>Reload saved draft</button>}
              <button type="button" className="work-quiet" disabled={saving} onClick={leave}>{locked ? "Close" : "Cancel"}</button>
              {!locked && <button type="submit" className="work-save" data-press aria-busy={saving} disabled={disabled}>Save project</button>}
            </div>
          </>}
        </footer>
      </form>
    </dialog>
  );
}
