# FrameSetu-V2 | Staff sign-in and access plan

Updated after local code review · Workforce identity and passkey checks require hosted configuration and verification

[Admin build plan](FrameSetu-V2-Admin-Plan.md) · [Security](FrameSetu-V2-Security.md) · [Integrations](FrameSetu-V2-Integrations.md) · [Release checklist](../runbooks/framesetu-v2-production-readiness.md)

## How sign-in works today

Local development only. No public page links to it, and there is no public sign-up.

1. Open [staff sign-in](http://staff.localhost:3000/admin/sign-in) from the local computer. A 24-hour invitation enrols the first passkey. Use a backup device under Security.
2. Sign in with a user-verified passkey. Each challenge expires in two minutes, is consumed once, and is tied to the requested operation. Staff management also requires a current session and fresh proof.
3. Return to the permitted page. The session expires after 15 minutes of inactivity or eight hours total. The local cookie is HttpOnly and SameSite Strict.

See the [local runbook](../runbooks/local-development.md#staff-sign-in) for the owner bootstrap and reviewer handover.

## Findings before Step 1

| Weak point | Effect | How we know |
| --- | --- | --- |
| Staff routing trusts the host header | A forwarded development server needs explicit network isolation | Code review. Bind staff development to loopback and exclude staff routes and APIs from phone previews. |
| Only a real account can answer "too many attempts" | Anyone can find out which emails are staff | Code |
| Five wrong passwords lock the account for five minutes | Anyone who knows the email can keep that person out | Code |
| Failed attempts are not recorded or alerted | An attack would go unnoticed | Code |
| The wait period is fixed | Repeated failures need progressive delays, bounded retries and abuse alerts | Code review. The previous monthly probability assumed an unverified attempt pattern. |
| No limit per network address | A flood of attempts can exhaust the server | Code |
| The screen signs out 15 minutes after loading, even mid-typing | Unsaved reasons and notes are lost | Code |
| Sign-in always lands on the home page | Links to a case do not work | Code |
| No way to replace a lost authenticator or change a passphrase | A locked-out person needs database work | Code |

## Typing the address

Typing or bookmarking a staff address is normal for internal tools, and the public site should never link to it. A secret or unusual address is not protection: it leaks through history, shared links and public certificate records. Protection comes from who can get past the door.

## The target

`staff.framesetu.in` → **named workforce access** → **verified passkey** → **scoped staff session** → authorised destination

| Layer | What it does |
| --- | --- |
| Own address | Public hosts return 404 for staff pages and APIs. The staff host opens sign-in directly. Reject alternative deployment hosts. |
| Gate | Require an independently verified workforce identity from an explicit allowlist, bound to the named staff account. Email alone is insufficient for recovery or privileged actions. Use Cloudflare Access with a verified signed subject and email bound to the named staff record. Confirm the provider, plan and supported domains before activation. |
| Passkey | Use [SimpleWebAuthn](https://simplewebauthn.dev/docs/packages/server) with required user verification, an exact HTTPS origin and staff-specific RP ID. Verify single-use challenges server-side and retain credential IDs, public keys, counters and revocation state. Keep two independently recoverable devices. |
| Limits and alerts | Generic responses, escalating delays, shared limits per identity and network, redacted failure logs and threshold-based alerts. Do not lock a staff member indefinitely based on anonymous requests. |
| Session | 15 minutes idle with a warning and "Stay signed in"; 8 hours at most. |
| Important actions | Confirm the passkey again to approve or reject, change staff, export or refund. |

### What the gate needs

- Keep the working public DNS and Vercel routing. Prefer a dedicated staff deployment with a server-validated workforce identity gate. Confirm the provider and supported plan before changing records. A staff subdomain alone does not require a new registrar or a whole-domain DNS move.
- If using Cloudflare Access, first prove that the staff-only configuration is supported, including TLS renewal and trusted client addresses. [Vercel recommends direct CDN access](https://vercel.com/docs/security/reverse-proxy). Treat a reverse proxy as a separate decision.
- Validate the [signed identity token](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/) on every protected staff request. Check issuer, audience, signature, expiry and the bound identity. Deny direct and alternate origins, mismatched identities and revoked grants. The gate does not replace the application's own authorisation.
- Keep the production session opaque, server-revocable and scoped to the staff host. Use a Secure, HttpOnly, SameSite Strict, host-only cookie with the `__Host-` prefix. Check the origin and CSRF protection for writes, set private no-store responses, and apply a restrictive content security policy.

## The flows

| Situation | What happens |
| --- | --- |
| **Invite** | The owner adds name, email and role, and adds the email to the gate. The invitation lasts 24 hours. |
| **First sign-in** | Pass the gate, enter the invitation, create a passkey, then a second one on another device. |
| **Every day** | Open the bookmark, pass the gate (remembered for the day), press Sign in, touch the fingerprint reader. |
| **Idle** | A warning one minute before. After sign-out, signing in returns to the same page. |
| **Lost device** | Use the second passkey and remove the lost one. |
| **Lost everything** | Open a recorded recovery case. Two independent authorised people verify identity and approve recovery. Revoke lost credentials, sessions and invitations, notify existing channels and apply the approved hold before re-enrolment. |
| **Leaving** | The owner removes access, which ends sessions at once, and removes the email from the gate. |

Keep the two-person operating team. Pre-arrange independent recovery and conflict cover with named, narrowly scoped authorities who have no standing admin access. The subject cannot approve their own recovery. If independent cover is unavailable, hold the request. A server script alone cannot authorise a reset. Bootstrap the first owner under separately approved, audited controls.

## Order of work

**Step 1. Fix today's sign-in** · approved locally

Migration 021 records outcomes with keyed identifiers. Five failures within a day trigger a five-minute wait, then ten, twenty and thirty minutes at most. A successful sign-in resets the failure count. All loopback attempts share a 30-per-minute limit. Unknown and locked identities receive the same response. The local preview uses an explicit public route allowlist.

Staff activity renews the server session within the eight-hour limit. A warning appears during the final minute. Staying signed in preserves in-memory edits. Expiry clears unsaved data. The server rechecks access on every return to a staff page. See the [local review instructions](../runbooks/local-development.md).

- Stop the forwarder unless testing on a phone. Do phone previews with staff paths blocked.
- Give unknown and locked accounts the same answer.
- Record failed attempts and lengthen the wait each time.
- Warn before idle sign-out. Use a server deadline and an explicit stay-signed-in action. Preserve unsent notes safely without storing sensitive text in browser storage. Restore only an allowlisted internal staff destination after rechecking permission.
- Add tests for each.

**Step 2. Passkeys and staff management** · implemented and approved locally

- Replace passphrase and authenticator with passkeys. New library (SimpleWebAuthn, already in the integration plan).
- Use a dedicated HTTPS staff hostname for staging and an isolated local hostname for development. Verify the browser's secure-context and RP ID requirements. Keep public and staff origins separate. Do not reuse production credentials on previews.
- Build invite, remove and recovery screens (Phase 2 of the admin build plan).

Migration 022 keeps the assigned owner and reviewer grants, retires pre-passkey sessions and stores public credentials with revocation history. Owners can invite, assign, replace or remove a reviewer. Staff can enrol a backup and revoke a lost key. Recovery opens a case for independent authorities. The local panel cannot approve or complete a reset. The browser tests use isolated virtual authenticators.

**Step 3. Before launch** · needs hosting

- Provision `staff.framesetu.in`, the workforce gate, shared request limits and alert delivery. Confirm exact hosted origins and identities, including the deployment hostname and all API routes.
- Replace the current development-only guard with an explicit hosted staff mode on the approved host. Require fresh passkey proof for grants, approval, rejection, restrictions, exports and financial actions. Revoke sessions immediately on access changes. Never enable local dummy codes or local invitation scripts in hosted environments.
- Release only after testing activation, duplicate invitations, loss of both devices, expiry, role change, direct requests, blocked alternate origins, stale case links, session rotation, recovery and audit completeness on staging.

## Decisions needed

| Question | Recommendation |
| --- | --- |
| Put a gate in front? | Yes. The alternative, allowing only fixed network addresses, breaks when a home connection changes address. |
| Passkey alone, or with an authenticator code? | Require the independent workforce gate and a user-verified passkey. Confirm this satisfies the mandatory MFA policy before launch. Avoid a weaker fallback. |
| Idle sign-out? | Keep 15 minutes and add the warning. |
