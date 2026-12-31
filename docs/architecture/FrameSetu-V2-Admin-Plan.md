# FrameSetu-V2 | Admin panel build plan

Updated after the local implementation and public showcase review · Proposed delivery order

Reuse the current admin shell. The [Phase 7 study](../design/phase-7/STATUS.md) informs flows and rules. The [production comparison and release checklist](../runbooks/framesetu-v2-production-readiness.md) governs the handoff to the live site. The [staff access plan](FrameSetu-V2-Admin-Sign-In-Plan.md) governs authentication.

[Product architecture](FrameSetu-V2-Architecture.md) · [Operations](FrameSetu-V2-Operations.md) · [Security](FrameSetu-V2-Security.md) · [Local setup](../runbooks/local-development.md)

## Where the admin panel stands

| Working locally | Pending |
| --- | --- |
| Passkeys, staff invitations, team assignment and removal | Hosted identity gate and independently approved recovery |
| Review queue: assign, prioritise, escalate | Creator oversight |
| Verification, creator feedback, resubmission and a database Studio grant | Studio editor, publication and support cases |
| Moderation cases and appeals, entered by the owner | Catalogue and locations |
| | Subscriptions and finance |
| | Reports and history |

Three facts decide the order of work.

1. **Staff sign-in is switched off outside local development.** `apps/web/src/server/staff-auth.ts` allows nothing else.
2. **The public site shows sample creators.** Approving or restricting someone changes nothing a visitor sees.
3. **Report, contact and enquiry forms send nothing.** Payments and notifications are not built.

The Jay Satve rehearsal is a synthetic account with placeholder permissions, prices and terms. Its approval cannot establish a real person's consent or create a production listing. Keep the public showcase separate from the operational pilot. Complete Phases 0–2, then build publication and the first verified business journey before expanding reports. Work on the infrastructure and vendor approvals in parallel.

**Operating model.** One named platform owner (CTO) and one named reviewer handle ordinary work. The owner sees all cases and can decide ordinary applications directly. The reviewer sees assigned records and recommends approval. The owner records final decisions. For moderation, the assigned person decides and a different person hears an appeal. Holding the owner role gives no automatic infrastructure credentials or unrestricted access to customer data. If a conflict leaves too few independent people, hold the case and arrange independent cover. A founder who is the applicant cannot participate in either decision.

## Phase 0: Safety net · small

- **Prepare a reviewed branch.** Local HEAD and GitHub main are at `4de8357`. The working tree includes untracked staff files and migrations 010–020. Review the diff, stage related paths explicitly and keep credentials, local invitations, rehearsal identities, fixtures and private media out of production. Separate the showcase changes from operational code. Check automatic deployment before merging anything to main.
- **Retain executable integration tests.** Existing browser tests cover closed staff paths. Earlier rollback rehearsals are not a repeatable CI suite. Add isolated PostgreSQL tests for sign-in, expiry, revoked roles, visibility, assignments, stale revisions, simultaneous decisions, founder conflicts, moderation and independent appeals. Test direct API access as each role.
- **Version migrations.** Track ordered files, checksums and application results under a migration lock. Test both a clean install and an upgrade. Review local migrations for production suitability. Do not import the local database or seed scripts. The current database check verifies connectivity only.
- **Separate browser suites by mode.** The showcase deliberately redirects `/account/saved` to `/shortlist`. Assert the redirect and absence of private data. The gallery currently contains 13 profiles, while a test still expects 10. Derive the count from the approved fixture and check all the links. Run both suites before promotion.

**Done when:** a clean checkout passes CI, both environments enforce their own access rules and the migration history can be reproduced. The checked-in test suite must pass without the developer's local database.

**Review branch.** See the [Phase 0 commands](../runbooks/local-development.md#phase-0-checks). The local source snapshot passed both builds, 38 unit tests, four database integration tests and 122 browser checks across the three suites. The original local rehearsal remains on its manually applied schema. The review branch must still pass hosted CI after the owner approves the checkpoint.

**Staff sign-in checkpoint.** Step 1 of the [sign-in plan](FrameSetu-V2-Admin-Sign-In-Plan.md) is approved. Step 2 uses migration 022 for staff passkeys and team management and is locally approved.

## Priority for the hosted customer rehearsal

The [customer pilot](../runbooks/customer-pilot.md) goes first. It uses sample creators and a separate customer database. Staff access is disabled. The minimum hosted admin scope for the next operational rehearsal is a protected staff origin, verified workforce identity, passkeys, conflict checks, fresh decision proof, record-level audit and a tested handover. Build the first creator submission and customer enquiry workflow before expanding admin tools. Keep the full launch gates below.

## Phase 1: Finish the screens you have · medium

| Staff will be able to | Today | Work |
| --- | --- | --- |
| 1. See who opened or decided what | The audit log stores an action name with no record it applies to. Moderation reads are not logged. | Add target and outcome to `staff_auth.audit`. Do this first: past entries cannot be filled in later. |
| 2. Declare a conflict of interest | Manual conflict records, name/email matching and declaration | Bind verified people and businesses. Record recusals, block decisions server-side and route to an eligible person. |
| 3. Check possible duplicates | Count based on decrypted snapshots | Use indexed, scoped match signals. Show authorised staff the minimum evidence needed. Block approval until resolution is recorded. Avoid scanning all media or exposing unrelated applications. |
| 4. See what changed in a resubmission | Only the latest version | Show it against the previous one, with changes marked |
| 5. Spot late moderation cases | No due dates | Triage in one business day, appeal in five (proposed in Operations §2), marked like late applications |

Add a scoped appeal path for a rejected application before the pilot. The existing moderation appeal does not reopen a creator verification decision. Preserve the original record, assign an independent reviewer and publish the outcome to the applicant. Record sensitive reads and failed decisions with actor, target, purpose, time and result. Never log private evidence, credentials or OTPs.

## Phase 2: Staff and access · locally approved · owner only

- List staff, with role and last sign-in.
- Invite someone from the panel, replacing the script.
- Set up the review team, replacing the pasted SQL command.
- Remove access and end that person's sessions at once.
- Replace a reviewer and hand over their open cases.
- Revoke a lost device and initiate independently authorised recovery.

Use fresh passkey verification for sensitive actions and log the result. The last owner cannot be removed through ordinary administration. Separate the bootstrap and recovery authorities from routine administration. No self-reset or unilateral administrative override. See the [staff plan](FrameSetu-V2-Admin-Sign-In-Plan.md) for the lost-all-devices procedure.

**Done when:** adding, replacing and removing a reviewer needs no script or SQL.

## Phase 3: History and creator oversight · medium

- **Creators:** every application with its status, earlier versions, decisions and reasons. Owner only.
- **Founder status:** bind to a verified person and business, including beneficial ownership and conflicts. Three hard-coded names and a checkbox are local aids only. Preserve the two independent decisions on the same immutable revision.
- **History:** the audit log with filters by person, date and record.
- **Reports:** applications and cases counted, time to decision, overdue work. Demand, booking and revenue figures wait for Phase 5.

## Phase 4: Connect the public forms · medium

- The report form opens a moderation case and returns a reference. The reporter stays confidential.
- The contact form opens a support case. A new **Support and privacy** screen covers assigning, noting and closing cases, including access, correction and deletion requests.

Before accepting real details, add rate limits, bot checks, consent wording, retention rules, encrypted evidence and protected follow-up. A case must be durable before a receipt is issued. Record target and media revision, never expose the reporter to the subject. Urgent safety and rights cases must restrict the affected content and alert the duty contact. Routine complaints require investigation. An appeal reversal cannot bypass current rights, eligibility or billing checks. Public preview forms remain disabled.

## Phase 5: Waits for other parts of the product

| Admin feature | Needs first |
| --- | --- |
| Suspend or restore a listing, see what is live | Publishing ("Go live") and a public directory read from the database |
| Subscriptions, payments and refunds | Publishing, the free trial, a Razorpay merchant account, tax rules |
| Lead oversight and booking disputes | Real enquiries, quotes and bookings |
| Editing services and places, unmet demand | Catalogue moved from code into the database, area requests |
| Failed messages | Notifications and an approved SMS sender |
| Customer review moderation | Confirmed bookings |

Build in dependency order. First connect Studio to approved business grants, reviewed revisions, private storage and the eligibility check. Add publication and the one-time trial atomically. Then connect directory, billing, enquiries and their corresponding admin controls. Finish pilot reporting against actual events. A controlled staging milestone is not permission for a partial public launch.

## Before staff use it for real

This runs alongside the phases and none of it is optional.

- Move staff operations behind the private function, with a restricted database role and row-level rules.
- Give staff a separate address and turn sign-in on there.
- Set up backups and rehearse a restore.

The live showcase already serves both domain names. Production services and provider accounts need separate evidence. The [readiness register](../decisions/launch-readiness.md) is historical. The original 31 December target is superseded by the release gates. Do not infer deployment readiness from a successful showcase build.

## Decisions needed

| Question | Recommendation |
| --- | --- |
| What gets built first? | Phase 0 and sign-in fixes, then case safety, staff access and the first verified publication journey. |
| One reviewer or two? | Keep one owner and one reviewer for the pilot. A founder profile waits if either has a conflict, as the architecture says. A second reviewer needs a database change. |
| Passkeys for staff? | Yes, before real use. See the [sign-in and access plan](FrameSetu-V2-Admin-Sign-In-Plan.md), which also lists sign-in fixes to make first. |
| Idle sign-out? | Keep today's 15 minutes. The Phase 7 study proposed 30. |
| Editable catalogue? | The approved pilot includes catalogue and location management. Start with controlled database-backed changes, alias resolution and auditable publication. Deferring it requires explicit scope approval. |
