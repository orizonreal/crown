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

1. Copy `.env.example` to `.env.local` for local configuration. Set the corresponding variables on the hosting service. Do not commit private environment files. Use the real partner name, registration if applicable, email if available and partner HTTPS origin. Edit the single phone label in `data/partner.ts` to change both the call and WhatsApp destinations. Omit any trailing path from the origin.
2. Set `LEAD_ENDPOINT` to the partner-controlled HTTPS webhook. Set `LEAD_TOKEN` if the partner uses bearer authentication. These values stay on the server. The application has no default developer contact, third-party form post, email relay or lead file. Missing channels remain hidden. Forms show an unavailable message and the API returns 503 when there is no webhook.
3. Deploy using a Node-capable Next.js service with the lockfile, `npm ci`, `npm run build` and `npm start`. A running server is required for enquiries. Only `public/` should be served as static files. Exclude research files, attachments, QA captures, and the original archive from the deployment bundle. Retain the local originals for reference.
4. Search indexing is on for the live production site at https://www.sugam-crown.in (Vercel production only; previews and local builds stay `noindex`). `crown-livid.vercel.app` and `sugam-crown.in` permanently redirect to `https://www.sugam-crown.in` (see `next.config.ts`). Set `ENABLE_INDEXING=false` to switch indexing off. Optional: `NEXT_PUBLIC_SITE_URL` overrides the domain and `NEXT_PUBLIC_GSC_VERIFICATION` adds the Google Search Console meta tag. SEO files: `/robots.txt`, `/sitemap.xml`, `/llms.txt` (fact sheet for AI assistants) and JSON-LD in `app/page.tsx`.
5. Review final contact copy, consent, storage, price inclusions, shared amenities and agent disclosures with the partner. Reconfirm the live project record and actual inventory. Verify the destination of the Google Maps route on a phone. Test a partner-approved lead in the real CRM and confirm the partner can respond to each type of request. Check the deployed canonical, social image, robots and sitemap.
6. Analytics: the Google tag `GTM-N54RQ4NS` (override with `NEXT_PUBLIC_GTM_ID`) loads on the live production site only. The data layer receives `generate_lead` (after a lead is saved, with enquiry type and configuration), `click_call` and `click_whatsapp` (with the button placement). No names, phone numbers or emails are sent to analytics. Meta Pixel and Ads identifiers remain placeholders.


## Google Sheets lead delivery

All enquiry forms (general, site visit, brochure, price breakup, floor plan, residence-specific and the contact section) post to `app/api/enquiry/route.ts`, which forwards the lead server-side to the Crown Leads Apps Script and shows success only after Apps Script replies `{"success":true}`.

Server-only environment variables (set in Vercel → Project → Settings → Environment Variables, Production; never prefix with `NEXT_PUBLIC_`):

| Variable | Value |
| --- | --- |
| `GOOGLE_SHEETS_URL` | Deployed Apps Script `/exec` URL |
| `LEAD_SECRET` | Same value as the Apps Script property `LEAD_SECRET` |
| `LEADS_VERIFIED` | `true` once a live test lead has appeared in the Crown Leads tab. Until then forms show the call/WhatsApp fallback |
| `ENABLE_INDEXING` | Leave unset (indexing on in production). Set `false` to hide the site from search engines |

Checks:

- `npm run build && npm run check:leads` — runs the API against a local mock of the Apps Script (field names, all five enquiry types, duplicate/double-click protection, failed saves, retry without duplicate rows, validation, spam and cross-origin rejection).
- `node scripts/live-lead-test.mjs` — sends one labelled `TEST LEAD - please ignore` per enquiry type through the real route to the real sheet using `.env.local`. Delete those rows afterwards.

`.env.local` is git-ignored; `.env.example` lists names only.

## Apps Script contract

`/api/enquiry` sends one JSON POST to `GOOGLE_SHEETS_URL` with exactly: `leadId, name, phone, email, configuration, enquiryType, utm_source, utm_medium, utm_campaign, utm_content, pageUrl, consent, secret`. `phone` is the 10-digit Indian mobile, `consent` is boolean `true`, and `configuration` includes the requested plan name for floor-plan requests. Apps Script adds the timestamp and `New` status, skips a `leadId` it already holds, and must reply `{"success":true}`; anything else (including timeouts after 15 s) shows the error with a retry that reuses the same `leadId`, so retries never create a second row. The server also blocks the same phone + enquiry type + configuration for 60 seconds, rate-limits per IP and phone, rejects the hidden honeypot field, cross-origin posts and spreadsheet-formula input.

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

## Visual review

[Open the interactive comparison](audit/index.html) or see [the restoration report](audit/RESTORATION.md). With the production preview running at 127.0.0.1 on port 3125, `node scripts/check-layout.mjs`, `node scripts/capture.mjs restored`, `node scripts/record-hero.mjs` and `node scripts/performance.mjs restored` refresh the local review evidence. Run Lighthouse independently. `npm run qa` and `node scripts/journey.mjs` use an isolated local receiver. `node scripts/media-review.mjs` uses the archived source renders and QA drawing matrix. `node scripts/playback.mjs` and `node scripts/destinations.mjs` contact external providers.
