# Moving framesetu.in to the new website

Historical plan written 28 December 2026. The V2 showcase now serves both domains. The apex redirects to www. Do not repeat the original migration or use the historical cleanup instructions as release authority. See the [current production comparison and rollout](framesetu-v2-production-readiness.md).

## The short version

- Removing the old site loses nothing real. It is a demo that is hidden from Google.
- The switch needs **no DNS changes**. The domain moves from one Vercel project to another, and can be moved back in minutes.
- The new site is **not yet a working booking service**. So do this in two stages: first a public preview on the domain,
  later the real launch.

The project's [launch register](../decisions/launch-readiness.md) says "No partial launch is authorised". Stage 1 is a
preview that takes no accounts, enquiries or money, but it is the owner's call.

## Where things stand

| | Old site | New site |
|---|---|---|
| Code | Legacy public repository | FrameSetu V2 public repository |
| Hosting | Vercel project `framesetu`, US East | Not deployed anywhere |
| Data | Supabase | Local database only |
| Going live | Every push to `main`, with no checks | GitHub checks run and pass |
| Google | Hidden | Hidden (`noindex`) |

The old site's own note of 25 December records 12 demo creators, no real creators, one demo admin, and that visitors
most likely cannot sign in.

**Domain:** registered at Hostinger on 20 December 2026, expires 20 December 2027. It already points to Vercel. It
accepts no email, so no mail can break. The old site has no service worker, so visitors will not be stuck on a cached copy.

### What a visitor would get from the new site today

Tested with a hosted-style copy on this computer.

- Browsing, creator profiles, search and saved creators work.
- Sign-in answers "Sign-in is unavailable right now". Customer sign-in requires a verified hosted database and SMS setup. Creator
  sign-in only works on a developer's computer.
- Enquiries, applications, the contact form and the report form send nothing.
- **Bharat Thakre and Jay Satve appear as real creators, without a "Sample" label, with made-up prices and towns.**
- `/track/preview` pages are open to anyone.
- Links shared on WhatsApp or Instagram have no picture.
- Several old addresses show "not found".

## Decide first

1. Two stages, or keep the old demo until the real launch?
2. Bharat Thakre and Jay Satve: get their real prices, towns and permission, or label them as samples?
3. Which look: Silver Print or Classic? The other one and the switcher button are then removed.
4. Main address: `www.framesetu.in`, with `framesetu.in` redirecting to it (recommended). Sign-in later accepts one
   exact address only.
5. Vercel team: verify the project belongs to the intended team. Confirm the
   team is on **Pro**, because the free plan does not allow commercial use.

## Stage 1: public preview on framesetu.in

### 1. Prepare the code

- [ ] Say "Sign-in opens soon" instead of showing a form that fails.
- [ ] Replace the contact and report forms with the email address and phone number.
- [ ] Close the `/track/preview` pages.
- [ ] Apply decisions 2 and 3.
- [ ] Add a share picture, `/favicon.ico` and `robots.txt`.
- [ ] Add these redirects for old links:

| Old address | New address |
|---|---|
| `/join`, `/creator` | `/creator/application` |
| `/about` | `/our-story` |
| `/faq` | `/help` |
| `/cookies` | `/privacy` |
| `/c/...`, `/creators/area/name`, `/locations/town`, `/enquiry/new/...` | `/creators` |
| `/enquiry/status/...` | `/track` |
| `/account` | `/account/saved` |
| `/en/...` | the same address without `/en` |

`/discover` and `/sign-in` are already handled. Old `/admin` addresses can stay "not found".

### 2. Set up the new hosting (domain not touched yet)

- [ ] Create a Vercel project from `FrameSetu-v2`. Root directory `apps/web`, Node 24, function region **Mumbai (bom1)**.
- [ ] Add these settings. The build fails without them.

| Setting | Production | Preview |
|---|---|---|
| `FRAMESETU_ENV` | `production` | `staging` |
| `FRAMESETU_PUBLIC_ORIGIN` | `https://www.framesetu.in` | any `https` address |
| `FRAMESETU_STAFF_ORIGIN` | `https://staff.framesetu.in` | a different `https` address |

  The staff address needs no DNS record yet. Do **not** add any OTP, SMS or test phone settings.

- [ ] Protect `main` on GitHub so changes need passing checks. Vercel deploys each push to `main`.
- [ ] Check the temporary `.vercel.app` address on a real phone and a computer.

### 3. Switch the domain

- [ ] In the old Vercel project, disconnect the GitHub repository.
- [ ] Move `framesetu.in` and `www.framesetu.in` to the new project (Vercel offers to move them when you add them there).
- [ ] Set `www` as the main address.
- [ ] Check: padlock shows; `framesetu.in` goes to `www`; home, creators, one profile, join and privacy open on a phone;
      `/join` and `/about` redirect; sign-in shows the "opens soon" message.

**To undo:** move the two addresses back to the old project.

### 4. Remove the old site (after about two weeks without trouble)

These cannot be undone, so do them one at a time.

- [ ] In Supabase, confirm there are no real applications or users, and download a backup.
- [ ] Turn off its send-SMS hook, then delete the old Supabase projects.
- [ ] Delete the old Vercel project. Its stored keys go with it.
- [ ] Archive the old GitHub repository (archiving can be reversed).
- [ ] Check that no Twilio or Razorpay account still calls the old addresses.
- [ ] Keep the legacy checkout until the rollback window closes.

## Stage 2: the real launch

- [ ] **Backend in Mumbai:** verify PostgreSQL 18 in Mumbai or the approved Singapore fallback, roles and direct Vercel execution.
      Apply the migrations in `database/migrations/`.
- [ ] **Creator sign-in:** write the hosted version.
- [ ] **SMS:** use 2Factor and Turnstile. Start the DLT registration early,
      because approval is slow. Add a daily limit on codes sent before real SMS goes on.
- [ ] **Make things send:** enquiries, applications, contact and reports, with the creator and admin screens to handle them.
- [ ] **Payments:** Razorpay, live keys and confirmation messages from Razorpay.
- [ ] **Real content:** approved creators with their own photos and prices. Remove the samples and stock photos.
- [ ] **Legal:** reviewed privacy policy and terms, and a named person for complaints.
- [ ] **Running it:** error reporting, uptime alerts, backups and one practice restore.
- [ ] **Open to Google:** remove `noindex` in `apps/web/next.config.ts` and `apps/web/src/app/layout.tsx`, add a sitemap,
      then register in Search Console.

The launch register estimates 8 to 12 engineering weeks for one full-time engineer.
