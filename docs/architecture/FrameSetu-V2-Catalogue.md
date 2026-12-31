# FrameSetu-V2 | PostgreSQL design · Step 2 of 7

**Catalogue, discovery and locations · 44 services and Raigad confirmed**

[Step 1 — Ownership and access](FrameSetu-V2-Database.md) · [Production pilot](FrameSetu-V2-Architecture.md)

One creator account owns one business. Its approved service offerings determine the categories in which it appears. A photo and film studio appears in both categories, with one public profile, one subscription and one result per search.

## 1. Category and service catalogue

A category is a browsing section. A service is an offer a customer can enquire about. Each service has one category. Combined packages may include multiple existing services. The service selected for the enquiry determines its primary reporting category.

| Category | Launch status | Services |
|---|---|---|
| Photography | Active | Wedding, Pre-wedding, Engagement, Portrait, Fashion & Model, Product, Food, Maternity, Newborn & Baby, Kids & Family, Corporate, Event, Real Estate, Drone Photography |
| Films & Videography | Active | Wedding Films, Pre-wedding Films, Event Videography, Commercial Films, Corporate Videos, Drone Videography, Reels & Social Media Videos |
| Beauty & Makeup | Active | Bridal Makeup, Engagement Makeup, Reception Makeup, Party & Guest Makeup, Groom Makeup, Maternity Makeup, Hairstyling, Saree Draping, Makeup Training |
| Artists · Art & Handmade Creations | Active | Hand Embroidery & Textile Art, Fabric Painting, Painting & Canvas Art, Sketching & Portrait Art, Custom Portrait Artists, Handmade Gifts & Personalised Art, Calligraphy & Custom Name Art |
| Artists · Mehendi Artists | Active | Bridal Mehendi, Engagement Mehendi, Traditional Mehendi, Minimal & Modern Mehendi, Festival Mehendi |
| Artists · Additional Artist Services | Active | Live Wedding Painters, Rangoli Artists |
| Salon Services | Coming Soon | Future catalogue includes hair styling, skin care, hair treatments, nail art, spa and home beauty services. No active service offers or appointment slots. |

The active list contains 44 services. Artists is the fourth top-level category. Art & Handmade Creations, Mehendi Artists and Additional Artist Services are its three subcategories. Use one Artists filter with subcategory groups and stable service IDs. A creator can offer multiple subcategories on one profile. Use complete display names such as Wedding Photography, Event Photography and Product Photography. Use stable codes such as photo.wedding and film.wedding for integration. UI labels and slugs can change. Beauty parlour and salon describe business types. Professional Makeup Artist and Makeup Trainer describe people. Training has a course-specific form and separate pricing. It appears under Beauty & Makeup only when offered, with its own inquiry flow.

**Unlisted services.** Allow an applicant to propose an original service under an active category. Retain a private stable ID, name, speciality, price, delivery, coverage, availability and linked evidence in the same draft and submitted revision as catalogue offers. Reject duplicate names. The reviewer maps it to an existing service or approves a new catalogue record with a permanent code and aliases. Preserve the original submission and resolve all linked projects and packages before publication. Until then, keep the proposed name out of public filters, suggestions and counts. A proposal never activates a closed category.

**Event specialities.** Keep Birthday, Pre-birthday, Baby Shower, Haldi and Mehendi as selectable occasions. A birthday shoot appears under Event Photography or Event Videography, with the appropriate occasion. A pre-birthday portrait may also use Portrait Photography. Show these shortcuts alongside services. A project can represent several occasions. A service can support more than one occasion.

**Coming Soon.** Show one Salon Services card and information page. Exclude it from applications, public results, enquiries and package selection. A creator may offer hairstyling under Beauty & Makeup today. Enabling salons later requires a separate appointment workflow and a new category-specific service record.

## 2. Style, technique and search vocabulary

| Dimension | Initial values | How it works |
|---|---|---|
| Photography style | Candid, Traditional, Editorial, Minimal, Luxury, Creative, Natural, Documentary, Fine Art | Tag relevant projects. A creator can offer candid and traditional coverage together. |
| Film style | Cinematic, Documentary, Traditional, Candid, Editorial, Minimal, Luxury, Creative, Natural | Match films or reels showing that style. |
| Makeup style | Natural, Glam, Traditional, Minimal, Editorial, Creative, Luxury | Show contextual labels such as Natural Makeup and Traditional Bridal. |
| Technique | HD, Airbrush, Pre-pleating | HD and Airbrush apply to makeup. Pre-pleating applies to draping. Drone is a separately bookable service in photo and film. |
| Occasion | Wedding, Pre-wedding, Engagement, Reception, Haldi, Mehendi, Birthday, Pre-birthday, Baby Shower, Maternity, Party, Corporate, Product Launch, Other | Limit options to compatible services. Other allows a private customer description. |
| Delivery | At studio, At venue, At home, Remote | Travel coverage is a geographic rule. Home service is a delivery option. |

Reuse a style across categories where the meaning fits, with a category-specific display label. Training, draping and hairstyling may have no makeup styles. Use an explicit list of allowed service and tag pairs. A producer can propose new labels for staff review. Free text never creates a public filter automatically.

| Customer search | Resolution |
|---|---|
| Candid wedding photographer | Wedding Photography + Candid |
| Wedding cinematic films | Wedding Films + Cinematic |
| HD bridal makeup | Bridal Makeup + HD technique |
| Minimal bridal | Bridal Makeup + Minimal style |
| Airbrush makeup | Compatible makeup services + Airbrush |
| Birthday shoot | Photography and film options with Birthday where supported |
| Makeup artist near Roha | Beauty & Makeup services excluding training + Roha coverage |
| Makeup classes | Makeup Training, with course location or remote delivery |

Search aliases are reviewed mappings. Keep the original phrase for display. If a phrase has several interpretations, show choices. Visual style pages only use approved, rights-cleared work. A style match needs evidence from a project linked to the matching offer. Show the matching work first. Do not infer tags from filenames, social handles or equipment.

## 3. Location design

Separate the place a business is based, the area where a given service is available, and the location of an event. A business has one primary base and may add secondary bases. Show town-level locations publicly. An exact home address or event venue stays private.

**Raigad launch geography.** Use India → Maharashtra → Raigad district → taluka → town or village. Support other administrative hierarchies later. A town and a taluka with the same name have different IDs. The district lists 15 talukas.

Alibag, Karjat, Khalapur, Mahad, Mangaon, Mhasala, Murud, Panvel, Pen, Poladpur, Roha, Shrivardhan, Sudhagad, Tala and Uran.

**Initial localities.** Prioritise Roha, Pali (Sudhagad), Alibag, Pen, Mangaon, Mahad, Murud, Shrivardhan, Karjat, Khopoli (Khalapur), Panvel and Uran. Support other verified localities on request. These are proposed search options, not a claim of active supply. Show popular locations only where eligible work is available.

**Outside Raigad.** Allow verified service areas and bases in Mumbai, Navi Mumbai, Thane, Pune, Ratnagiri, Palghar, Lonavala, Mahabaleshwar, Nashik, Satara and Nagpur where creators supply them. Validate each name and geographic level before activation. A district and its namesake city need an explicit choice. Khed requires district confirmation. Treat Navi Mumbai as a search market with explicitly mapped localities where a single district would be misleading. A market label cannot grant broad district coverage.

**Aliases.** Support Alibag/Alibaug, Shrivardhan/Shriwardhan and Roha/रोहा. Suggest Mangaon for Mangav and Raigad for Raigarh in local context, with confirmation if ambiguous. Preserve original Marathi text. Normalize Unicode, case, surrounding whitespace and punctuation for matching. Do not merge places solely because their names match.

**Coverage rules**

1. A business selects a service area for each offer. The onboarding form can copy areas between offers with explicit confirmation. Each area is exact or includes descendants. Default to exact. Require a separate confirmation for whole-district coverage.
2. A town search matches a town offer or a confirmed covering ancestor. A district search may list individual towns within it, with the actual coverage clearly displayed. A town listing never implies district-wide service.
3. An active business based outside Raigad can appear for an eligible Raigad service. A business based in Raigad does not automatically serve every local town. Keep base and service area visible together.
4. A market expands into verified constituent places for discovery. Check the actual event location before dispatch. A nearby suggestion never silently changes the request. A remote-only course is searchable by delivery mode without assuming local availability.
5. Use a public market setting to control discovery pages separately from creator service areas. The launch market is Raigad and explicitly approved nearby areas. Additional declared areas can appear on a profile without opening a new market page. No automatic nationwide publishing.

## 4. PostgreSQL logical schema

All IDs are UUIDs. Use stable codes, UTC creation/update timestamps, documented status transitions and foreign keys. Public catalogue edits require staff permissions and an audit event. Tables here describe the target design rather than executable migrations.

| Table | Main fields | Integrity rules |
|---|---|---|
| categories | id, code, slug, status, display_order | Unique code and slug. Status draft, active, coming_soon or archived. |
| services | id, category_id, code, slug, status, form_key, display_order | One category per service. Unique code and category-scoped slug. Immutable category after first publication. |
| tags | id, kind, code, status, display_order | Kind style, technique, occasion or delivery. Unique kind and code. |
| service_tags | service_id, tag_id | Unique allowed pair. Use the pair when validating offer tags. |
| category_labels, service_labels, tag_labels, place_labels | parent_id, locale, label, description (optional) | One label per parent and locale. English default. Marathi and Hindi labels can be added without changing IDs. |
| search_terms | id, locale, phrase, normalized_phrase, status | Unique normalized phrase per locale. Map alternate spellings and compound searches through reviewed targets. |
| search_targets | id, term_id, category_id, service_id (optional) | One interpretation per row. Composite service/category reference ensures the category matches. Multiple rows are alternatives. |
| search_target_tags | target_id, tag_id | Unique pair. Tags on one target apply together. Validate compatibility at publication. |
| places | id, parent_id (optional), kind, country_code, code, slug, status, source_ref (optional) | Stable code. Unique slug within parent. Prevent cycles and cross-country parent links. One root per country. |
| place_aliases | place_id, locale, phrase, normalized_phrase | Unique per place and locale. A matching term may resolve to several places. |
| markets | id, code, slug, label, status | Curated discovery area with unique code and slug. Distinct from an administrative boundary. |
| market_places | market_id, place_id, include_descendants | Unique pair. Membership is reviewed. No implicit radius or distance promise. |

**Step 3 integration contract**

- Profile revisions will hold a primary base and optional secondary bases, with one primary per submitted revision. A public listing uses only its approved revision.
- Each approved offer links a revision to a service. Enforce one offer per service per revision. Keep packages separate so a creator can have several prices for the same service.
- Offer tags reference the allowed service and tag pair. Coverage records reference the offer, place and coverage scope. Project links must match the same business and revision as the offer.
- Projects may link to several offers. Store style evidence against the project and the specific offer. This prevents a cinematic film from making unrelated still photography appear cinematic.
- Preserve service, category, location and price snapshots with each enquiry. Changing a label or retiring a service must preserve historic enquiries and reports.

**Integrity and search.** Index active services by category, tag mappings in both lookup directions, normalized aliases, place parents, coverage by place and offer, and the approved offer by service. Use recursive queries for the initial location tree. Reject cycles in serialized hierarchy changes. A business search must match service, compatible tags, location and publication eligibility on the same approved offer. Deduplicate businesses before pagination and counts. Use a stable ID as the final ordering tie-breaker.

**Admin changes.** Draft, preview, publish, archive. Check dependencies before changing category or service status. Explain which listings would be affected. Retain old IDs, redirects and historical labels. A material change of meaning requires a new record. Version specialty-specific forms separately. Keep unapproved tags, draft work and inactive markets out of public suggestions and sitemaps.

## 5. Review examples

| Case | Expected result |
|---|---|
| A studio offers Wedding Photography in Roha and Wedding Films in Pune | A Roha wedding film search excludes the studio. A Roha wedding photo search can include it. |
| One creator offers both photo and film in Roha | A broad search shows one business. Each relevant service remains selectable. |
| An artist offers bridal makeup at home and training at a studio | Home bridal search matches. Home training does not. The inquiry form changes by service. |
| A business covers all of Raigad | A Roha request matches. A business serving only Roha does not match a Pen request. |
| A project shows candid wedding work and another shows traditional portrait work | A candid portrait search does not match solely because the creator has both tags. |
| A customer searches Pali or Khed | Show district and taluka context where needed. Confirm the exact location before sending. |
| Salon Services is Coming Soon | Visible on the website, unavailable in creator onboarding, search results and enquiry APIs. |
| A category is archived | No new enquiries. Existing assignments, quotes and historical reporting still work. |

## 6. Confirmed scope and market expansion

All 44 services, including Makeup Training, are approved. Raigad is the first market. Evaluate Mumbai in parallel and prioritise other areas using verified demand and available supply. Use the [area request and expansion workflow](FrameSetu-V2-Area-Requests.md) for coverage gaps. A verified creator may declare additional service areas before a separate market page opens.

Continue to [Step 3 — Creator application, profile, portfolio and approval](FrameSetu-V2-Creator.md).

## Sources

- [Raigad district demography](https://raigad.gov.in/en/demography/) · [District taluka list](https://raigad.gov.in/notice/%E0%A5%B2%E0%A4%97%E0%A5%8D%E0%A4%B0%E0%A4%BF%E0%A4%B8%E0%A5%8D%E0%A4%9F%E0%A5%85%E0%A4%95-%E0%A4%B8%E0%A4%82%E0%A4%95%E0%A4%B2%E0%A5%8D%E0%A4%AA%E0%A4%A8%E0%A5%87-%E0%A4%85%E0%A4%82%E0%A4%A4%E0%A4%B0/)
- [Raigad municipalities](https://raigad.gov.in/en/public-utility-category/municipality/) · [More municipalities](https://raigad.gov.in/en/public-utility-category/municipality/page/2/)
- [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) · [Recursive queries](https://www.postgresql.org/docs/current/queries-with.html)
