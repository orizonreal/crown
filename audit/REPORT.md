# Crown at Aquaview · Visual UI and UX audit

19 December 2026 · Local production preview · [Interactive before-and-after review](index.html)

## Results

The revised page retains the existing Next.js components, enquiry route and project offer. The desktop capture measures 13,394 pixels high compared with 14,043 previously. The phone page measures 13,575 compared with 14,887. This reduces the initial page length by about 5% on desktop and 9% on mobile. The gallery and film library offer additional views on demand.

The direct offer remains ₹2.02 Cr* for T2 with three bedrooms and two toilets, ₹2.35 Cr* for T2 with three bedrooms and three toilets, and ₹2.75 Cr* for T4 with four bedrooms and three or four toilets. The charge, parking and area distinctions remain in place. Other towers are reference material.

## Capture set

| Website | 1440 × 900 desktop | 390 × 844 phone |
| --- | --- | --- |
| Local before | [Full](screens/before-desktop.jpg) · [Hero](screens/before-desktop-hero.jpg) | [Full](screens/before-mobile.jpg) · [Hero](screens/before-mobile-hero.jpg) |
| Local after | [Full](screens/after-desktop.jpg) · [Hero](screens/after-desktop-hero.jpg) | [Full](screens/after-mobile.jpg) · [Hero](screens/after-mobile-hero.jpg) |
| [Morya](https://morya.sugamhomes.com/) | [Full](screens/morya-desktop.jpg) · [Scrolled](screens/morya-desktop-scroll.jpg) · [Hero](screens/morya-desktop-hero.jpg) | [Full](screens/morya-mobile.jpg) · [Scrolled](screens/morya-mobile-scroll.jpg) · [Hero](screens/morya-mobile-hero.jpg) |
| [Udyatt](https://udyatt.com/) | [Full](screens/udyatt-desktop.jpg) · [Scrolled](screens/udyatt-desktop-scroll.jpg) · [Hero](screens/udyatt-desktop-hero.jpg) | [Full](screens/udyatt-mobile.jpg) · [Scrolled](screens/udyatt-mobile-scroll.jpg) · [Hero](screens/udyatt-mobile-hero.jpg) |
| [Official Crown](https://crown.sugamhomes.com/) | [Full](screens/crown-desktop.jpg) · [Scrolled](screens/crown-desktop-scroll.jpg) · [Hero](screens/crown-desktop-hero.jpg) | [Full](screens/crown-mobile.jpg) · [Scrolled](screens/crown-mobile-scroll.jpg) · [Hero](screens/crown-mobile-hero.jpg) |

Chrome captured each page after scrolling through it for lazy loading. Native full-page screenshots can show animated content in its hidden state when the page returns to the top. The supplementary scrolled files combine successive viewport captures. Floating controls and lead overlays can repeat in these files. Udyatt’s native desktop image includes the off-screen gallery track, extending the file to 8,588 pixels across. Its desktop background video returned a dark fallback frame in this browser. The mobile reference rendered the architecture. The official Crown site displayed timed overlays. No reference form was submitted. The isolated hero captures preserve the initial composition.

## Design findings and changes

| Section | Finding and intervention |
| --- | --- |
| Hero architecture | Morya establishes its lettering before the towers rise into it, and the side annotations stay legible against the sky. Previously the Crown header repeated the brand, and prices competed with windows at the foot of the scene. The new hero uses the original Crown SVG, a separate foreground roofline, independently timed lettering, flanking details and one central visit CTA. It keeps the official twilight proportions and derives atmospheric texture from the project wetlands image. The foreground enters over 1.55 seconds, with shorter lettering and control reveals. Reduced motion removes the animation. |
| Navigation | The opening frame now has a menu and enquiry action in the corners. Scrolling reveals an ivory bar with the vector identity, desktop section links and active section indication. The numbered menu includes films, construction and FAQs. Site-visit and brochure requests retain their existing intent. |
| Mobile hero | The narrow crop previously removed most of the second tower group. A separate portrait composition now places the wordmark first, then two aligned offer details above the roofline, followed by the address and visit action. Larger, paired actions replace the crowded row of desktop information. |
| Introduction | Udyatt uses curved image outlines, dark blue-green fields, warm pale surfaces and selective italic accents. Crown’s dawn view now has a higher arch, a fine champagne outline and a wider crop. The introduction and statistic band are more compact. |
| Wetlands | The earlier title and explanatory copy occupied the horizon. The revised caption sits low at the left. Parallax zoom falls from 18% to 9% and the view disclaimer stays visible. |
| Residences | Each selector now separates tower and bedroom information from the toilet count. The shared lounge formerly beside T4 was misleading. T4 now opens with the actual Type A isometric drawing. All three offers can alternate between illustrative interior and plan-derived layout. The full drawing remains available separately. [T4 desktop](screens/layout-1440.jpg) · [T4 mobile](screens/layout-390.jpg) |
| Sky Club and amenities | A deeper teal ground, centred hierarchy, indexed group and reduced image crop give the primary scene more room. On phones the categories use a three-column, two-row control. The six groups retain 48 named features, including access routes. This count is a content audit, not a marketing count of distinct amenities. |
| Landscape | Wider, offset canopy and lawn photographs accompany shorter copy. The area and PLA Studio credit remain. |
| Master and unit plans | The map, reference and offered configurations are explicitly distinguished. The booklet corrected two inaccurate selector labels. T4 Type A was described in the filter as two toilets. Sheet 33 shows four. The first typical T5 floor sequence on sheet 37 includes 30, previously omitted. The T2 Type C reference remains outside the 1,151 sq. ft. offer. |
| Gallery | A larger architectural anchor, staggered companion frames and smaller caption treatments replace the repeated equal-weight tiles. Phone visitors can swipe through large frames and open the uncropped lightbox. The Business Centre thumbnail and brochure lounge depict the same scene. One sharper version covers both labels. |
| Cinema | Seven verified publisher thumbnails replace the dropdown. The phone layout reserves a wide picture area and its own title band. Playback and the tour remain user initiated. |
| Location | The archived locator graphic from brochure page 20 is now legible without a miniature second page. Opening it reveals the original full map and distance sheet. The interactive map and directions action remain. |
| Designers and developers | The architecture and landscape credits have direct headings. Three original vector logos replace small recoloured rasters. A two-column phone layout keeps each mark legible. The promoter and operator disclosures remain separate. |
| Construction | A landscape-oriented photograph now opens November 2026. This avoids large empty margins around a narrow portrait. The date order, all 26 photographs, thumbnail controls and full frames are retained. |
| Visit and enquiry | A shorter invitation, vertically balanced image and quieter controls retain the existing fields, consent, attribution and validation. The unconfigured production forms show their availability honestly. |
| FAQs and footer | The question typography is larger, with the serif rhythm used elsewhere. The footer retains the logo, independent operator disclosure, registration, price notes, shared-facility disclosure, privacy policy and terms. |

## Media and drawing verification

[Filterable asset CSV](assets.csv) · [File-level JSON with checksums](assets.json) · [Image sizes and crop measurements](images.json) · [Feature names and counts](media-summary.json) · [External status](external.json)

All 326 inventory URLs were compared with the saved baseline. The review found 574 unique paths including sources and derivatives. Each local image was decoded and measured, the four PDFs were opened, and SHA-256 hashes were recorded. The review exercised 294 rendered image instances at two widths across default and interactive states. It detected no geometrically stretched frames. Some thumbnails and decorative hero layers use intentional cropping. Sharpness is limited by the official original, especially historic construction photos. No fabricated detail or replacement renders were introduced.

- **115 source rows are in use** through local image families, drawings, thumbnails, logos and artwork. Another nine live links or embeds cover seven films, one map and the exterior tour. The remaining 202 entries support the archive, larger replacements or alternate versions.
- **41 drawings passed.** Pages 5–45 of the [official 7.0 booklet](https://crown.sugamhomes.com/img/Floor%20Plan%20Crown%20Booklet%207.0-compressed.pdf) comprise 20 floor sheets and 21 unit sheets. PDF raster digests match the source renders. The browser test compares each option, tower, unit label or floor-range endpoints, preview and download URL. Pages 3 and 4 are the map and master plan, counted separately. The largest mean greyscale difference between any of the 43 full WebPs and its source raster was below 0.33 on a 0–255 scale. [Drawing matrix](drawings.json) · [Source extraction](booklet.json) · [Contact sheet](plan-index.jpg)
- **External availability** was checked for all 12 external rows. The seven YouTube metadata checks returned Sugam Homes. The map, tour and three Instagram URLs returned HTTP 200. HTTP availability does not establish that a third-party provider will permit playback for every visitor. The QA suite intercepts external video and map responses to test activation without tracking.

### Important assets retained outside the page

| Assets | Reason |
| --- | --- |
| Four hero-crown responsive sizes and build_img.webp | Alternative artwork. The wide twilight brochure elevation is the foreground source. The gallery includes the wide banner and the high-resolution twilight view. |
| 37 original plan JPEGs and the earlier floor booklet | The illustrated 7.0 edition gives higher-resolution drawings and the current tower heights. The brochures and plan PDFs remain in the archive for verification and partner fulfilment. |
| Business Centre JPEG/WebP and four raster identity variants | The same room has a wider 916 × 566 brochure illustration. The old 469 × 287 version is omitted. Vector Crown, Sugam, Diamond and Purti marks replace their small rasters. Teej retains its official raster. |
| 19 official ground-level icons | The named facilities appear in the text and gallery. Reintroducing the entire small-icon grid would duplicate the category navigation. |
| Brochure pictures including the p. 28 experience-centre detail, p. 32 deck and p. 58 interior | Kept as optional editorial material. A second experience-centre view, illustrative deck and lifestyle photographs could be mistaken for unit-specific views or finishes. The site uses the garden-side centre view and names the viewing deck. |
| Two legacy tour graphics, press marks and three collaboration reels | Only the confirmed exterior tour is linked. The archive has no working standalone apartment tour. Reels and press badges were left out of the sales journey. The site makes no new press or award claims. |

## QA and limitations

[Machine-readable QA results](qa.json) record 320, 360, 390, 430, 768, 1024, 1440 and 1920 px checks. The production build, lint, TypeScript, keyboard controls, synthetic touch pinch and swipe, gallery, construction dates, enquiry intents, duplicate rejection, UTM capture and local CRM delivery passed. There were no page-level overflows, broken fragment targets, app console errors or axe findings in the five tested states. The server route, partner configuration, enquiry component, metadata, robots and sitemap files were compared by hash against their original versions.

The app was reviewed in Chrome and mobile emulation. Verification did not include physical devices, other engines, a live CRM, real ad tracking, playback in every country, or accessibility certification. The project remains local. Partner identity, contact details, domain, CRM and measurement settings remain pending, with indexing and live lead delivery disabled. No deployment, commit or push was performed.
