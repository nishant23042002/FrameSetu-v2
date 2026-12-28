"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { creatorPolicyVersion, type CreatorAccount, type CreatorAccountFields } from "@framesetu/operations-contracts";
import { creatorRequest } from "../../../../../features/creators/creatorRequest";
import { routes } from "../../../../../features/header/content";
import { ArrowRightIcon, ArrowUpRightIcon, CheckIcon, PhoneIcon, ShieldCheckIcon } from "../../../../../features/header/icons";
import { BackLink } from "../../../../../features/back-link/BackLink";

function fieldsOf({ name, email, language, terms, privacy }: CreatorAccount): CreatorAccountFields {
  return { name, email, language, terms, privacy };
}

export function AccountForm({ initial, scope }: { initial?: CreatorAccount; scope: string }) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [fields, setFields] = useState(initial && fieldsOf(initial));
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const leave = useRef<HTMLDialogElement>(null);
  const dirty = !!draft && JSON.stringify(fieldsOf(draft)) !== JSON.stringify(fields);

  function change(update: Partial<CreatorAccountFields>) {
    if (!fields) return;
    setFields({ ...fields, ...update });
    setNotice("");
    if (!conflict) setError("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || !fields || saving || conflict) return;
    const complete = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "complete";
    const name = fields.name.trim();
    const email = fields.email.trim();
    if ((name && !/^[\p{L}\p{M} .’'-]+$/u.test(name)) || (name && !/\p{L}/u.test(name))) {
      setError("Use letters, spaces, periods, apostrophes or hyphens in your name.");
      return;
    }
    if (complete && (!name || !fields.terms || !fields.privacy)) {
      setError("Enter your full name and confirm both documents to finish this step.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    const result = await creatorRequest({
      action: "saveAccount", scope, revision: draft.revision, version: creatorPolicyVersion,
      fields: { ...fields, name, email },
    });
    setSaving(false);
    if (result.status === "expired" || result.status === "guest") {
      setError("Your session changed. Sign in again to continue.");
      setConflict(true);
      return;
    }
    if (result.status === "conflict") {
      setConflict(true);
      setError("Another browser saved a newer draft. Reload to see it before editing again.");
      return;
    }
    if (result.status !== "signedIn" || !result.draft) {
      setError("Your changes couldn’t be saved. Check your details and try again.");
      return;
    }
    setDraft(result.draft);
    setFields(fieldsOf(result.draft));
    router.refresh();
    if (complete && result.draft.complete) router.push(routes.creatorDashboard);
    else setNotice(result.draft.complete ? "Saved. Account & terms is complete." : "Draft saved. You can continue later.");
  }

  return (
    <main className="creator-account">
      <BackLink href={routes.creatorDashboard} onClick={(event) => {
        if (dirty || saving) {
          event.preventDefault();
          if (!saving) leave.current?.showModal();
        }
      }}>Creator Studio</BackLink>
      <div className="creator-account-heading">
        <h1>Account <em>&amp; terms</em></h1>
        <span>Step 1 of 7</span>
      </div>
      {!draft || !fields ? (
        <p role="alert">Your draft is unavailable. <button type="button" onClick={() => window.location.reload()}>Try again</button></p>
      ) : (
        <div className="creator-account-layout">
          <form method="post" onSubmit={save}>
            <fieldset disabled={saving || conflict}>
              <legend>Private details</legend>
              <div className="creator-mobile">
                <PhoneIcon />
                <span>{draft.mobileSuffix ? "+91 •••••• " + draft.mobileSuffix : "Sign-in mobile"}</span>
                <strong><CheckIcon /> Verified</strong>
              </div>
              <label htmlFor="creator-name">Full name</label>
              <input id="creator-name" type="text" autoComplete="name" maxLength={80} placeholder="Your full name"
                value={fields.name} onChange={(event) => change({ name: event.target.value })} />
              <label htmlFor="creator-email">Email <small>Optional</small></label>
              <input id="creator-email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com"
                value={fields.email} onChange={(event) => change({ email: event.target.value })} />
              <fieldset className="creator-language">
                <legend>Preferred language</legend>
                <div>
                  <label><input type="radio" name="language" checked={fields.language === "en"} onChange={() => change({ language: "en" })} /> English</label>
                  <label lang="mr"><input type="radio" name="language" checked={fields.language === "mr"} onChange={() => change({ language: "mr" })} /> मराठी</label>
                </div>
              </fieldset>
              <fieldset className="creator-policies">
                <legend>Review and confirm</legend>
                <label><input type="checkbox" checked={fields.terms} onChange={(event) => change({ terms: event.target.checked })} />
                  <span>I accept the <Link href={routes.terms} target="_blank" rel="noopener">Terms of Use <ArrowUpRightIcon /></Link>.</span>
                </label>
                <label><input type="checkbox" checked={fields.privacy} onChange={(event) => change({ privacy: event.target.checked })} />
                  <span>I have read the <Link href={routes.privacy} target="_blank" rel="noopener">Privacy Policy <ArrowUpRightIcon /></Link>.</span>
                </label>
              </fieldset>
            </fieldset>
            <div className="creator-account-actions">
              <button type="submit" disabled={saving || conflict} value="draft">Save draft</button>
              <button type="submit" disabled={saving || conflict} value="complete" className="creator-account-primary">Save &amp; return to Studio <ArrowRightIcon /></button>
            </div>
            {error && <p role="alert">{error}</p>}
            {conflict && <button type="button" onClick={() => window.location.reload()}>Reload saved draft</button>}
            <p role="status">{saving ? "Saving…" : notice}</p>
          </form>
          <aside>
            <div className="creator-private">
              <ShieldCheckIcon />
              <h2>Visible only to you and authorised staff</h2>
              <p>Your name and sign-in number stay private. You’ll choose a public business name and contact permissions in later steps.</p>
            </div>
            <div className="creator-terms-summary">
              <h2>Before you agree</h2>
              <p>Registration is free. Your free month begins when your approved profile first goes live.</p>
              <p>Renew manually at ₹999/month per business, plus applicable taxes and permitted fees. Bookings are never guaranteed.</p>
              <p>These documents are drafts for review. Saving keeps your application private.</p>
            </div>
          </aside>
        </div>
      )}
      <dialog ref={leave} aria-labelledby="leave-title">
        <h2 id="leave-title">Leave without saving?</h2>
        <p>Your last saved draft will still be there. Changes since then will be lost.</p>
        <button type="button" onClick={() => leave.current?.close()}>Keep editing</button>
        <Link href={routes.creatorDashboard} onClick={() => leave.current?.close()}>Leave without saving</Link>
      </dialog>
    </main>
  );
}
