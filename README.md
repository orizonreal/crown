# Crown at Aquaview

A single-page Next.js App Router website for an authorised channel partner. The site uses the partner's T2 and T4 inventory, starting at ₹2.02 Cr*. No deployment or external lead delivery is included in the local preview.

## Run locally

Use Node.js 24 and npm. The public assets and fonts are local. A regular build does not require the asset collection tools, Python or access to the project websites.

```powershell
npm ci
npm run dev
```

Open [localhost](http://localhost:3000). For the same production workflow used for handoff, run the following in the project folder.

```powershell
npm run lint
npm run typecheck
npm run build
npm run qa
npm start
```

The QA command expects Chrome installed on the machine. It uses temporary loopback ports, an isolated browser profile and a local mock webhook. It never submits a customer enquiry. It writes its report and screenshots to `research/`. The included [QA report](QA.md) documents what was and was not tested.

## Project guide

| Path | Purpose |
| --- | --- |
| [data/project.ts](data/project.ts) | Prices, areas, amenities, gallery, map, films, FAQ and regulatory record |
| [data/partner.ts](data/partner.ts) and [.env.example](.env.example) | Public partner information, optional measurement placeholders and private delivery settings |
| [components](components/) | Hero, stories, residence comparison, plans, viewer, contact and editorial sections |
| [app/globals.css](app/globals.css) | Design tokens, shared controls, type and responsive spacing. The imported files style the hero, sections and dialogs |
| [app/api/enquiry/route.ts](app/api/enquiry/route.ts) | Validated partner webhook relay |
| [app/page.tsx](app/page.tsx), [app/layout.tsx](app/layout.tsx) | JSON-LD, page title, social cards and canonical URL |
| [asset-inventory.json](asset-inventory.json) | Source URLs, local paths, derivatives, categories and intended use |
| [SOURCES.md](SOURCES.md) | Evidence, content decisions, missing items and conflicts |
| `archive/` | Original media, embedded brochure artwork, PDFs and thumbnails. Keep outside the public web root |
| `public/media/`, `public/share.jpg`, `data/media.json` | Optimised, responsive media and dimension manifest |

## Partner setup and launch

1. Copy `.env.example` to `.env.local` for local configuration. Set the corresponding variables on the hosting service. Do not commit private environment files. Use the real partner name, registration if applicable, phone in international format, WhatsApp including country code, email and partner HTTPS origin. Omit any trailing path from the origin.
2. Set `LEAD_ENDPOINT` to the partner-controlled HTTPS webhook. Set `LEAD_TOKEN` if the partner uses bearer authentication. These values stay on the server. The application has no default developer contact, third-party form post, email relay or lead file. Missing channels remain hidden. Forms show an unavailable message and the API returns 503 when there is no webhook.
3. Deploy using a Node-capable Next.js service with the lockfile, `npm ci`, `npm run build` and `npm start`. A running server is required for enquiries. Only `public/` should be served as static files. Exclude research files, attachments, QA captures, and the original archive from the deployment bundle. Retain the local originals for reference.
4. Set `NEXT_PUBLIC_SITE_URL` for the actual partner domain when ready for indexing. Rebuild after changing public variables. Without a domain, indexing is disabled, the sitemap contains no public URLs and the canonical and absolute social URLs are withheld. With a domain the root is the only indexable page. The single page has no breadcrumb hierarchy.
5. Review final contact copy, consent, storage, price inclusions, shared amenities and agent disclosures with the partner. Reconfirm the live project record and actual inventory. Verify the destination of the Google Maps route on a phone. Test a partner-approved lead in the real CRM and confirm the partner can respond to each type of request. Check the deployed canonical, social image, robots and sitemap.
6. GA4, GTM, Meta Pixel and Ads identifiers are configuration placeholders. No advertising libraries load. A successful enquiry emits a `generate_lead` data-layer event with the intent and selected configuration. Wire the partner’s approved consent and tag setup before enabling advertising measurement. Keep names, email and phone out of analytics.

## Webhook contract

The relay sends JSON via POST with an `Idempotency-Key` header and optional bearer token. It expects a 2xx response containing `{"ok":true}` within ten seconds, after the lead has been recorded. Other responses trigger an error with a retry option. Google Sheets integration needs an Apps Script web app or adapter that implements this same contract. A spreadsheet sharing URL cannot accept these submissions.

| Field | Meaning |
| --- | --- |
| id, submittedAt | Browser-generated request UUID and server UTC timestamp |
| project, from | Project name and advertised entry price |
| intent | General, visit, brochure, price breakup or floor-plan request |
| fullName, mobile, email | Name, 10–15 digits with optional leading plus, and optional email |
| configuration, plan | Selected partner configuration and specific drawing when available |
| consent | Boolean true required for delivery |
| campaign | Session attribution for utm_source, utm_medium, utm_campaign, utm_term, utm_content, gclid and fbclid when present |

Use the ID to deduplicate across servers and retries at the CRM. The application locks the submitting form and rejects matching phone, intent, configuration and plan combinations in one server process for 60 seconds. Configure rate limiting on the hosting service and store contact values as plain text in a Sheets adapter. The partner handles brochure delivery, visit confirmations and quotes. Requests do not promise an appointment or an automatic PDF email.

## Refresh media when sources change

The current catalogue and derivatives are complete for the captured sources. The optional extraction utilities use Windows curl, Chrome, Node dependencies and Python with PyMuPDF. Review source and filename changes before replacing media. Download the official homepage as `crown.html`, then run these commands in order in a fresh working copy.

```powershell
curl.exe -fLsS https://crown.sugamhomes.com/ -o crown.html
node scripts/inspect.mjs
node scripts/collect.mjs
node scripts/posters.mjs
python scripts/pdf.py
python scripts/plans.py
node scripts/optimize.mjs
```

The tooling caches existing files. PDF artwork identifiers are tied to the collected editions. Verify any new page numbering, room labels, dimensions, file names and drawings before adopting new assets. The site itself does not depend on the reference sites at runtime except for links, the tour and on-demand video and map embeds.
