# Crown at Aquaview · Final QA

The local production build passed on Windows with Node 24.12, Next.js 16.5.3 and Chrome. No public deployment was made. Lead delivery was exercised with an isolated local receiver. A separate run with the delivered blank partner configuration confirmed the site returns 200, disallows indexing and returns 503 on an unconfigured lead POST.

[Restored hero and measurements](audit/RESTORATION.md) · [Earlier visual report](audit/REPORT.md) · [Desktop and mobile comparison](audit/index.html) · [Interaction results](audit/journey.json)

## Contact and footer update

[Desktop footer](audit/contact/footer-1440.png) · [Tablet footer](audit/contact/footer-768.png) · [Mobile footer](audit/contact/footer-390.png) · [Full desktop page](audit/screens/contact-update-desktop.jpg) · [Full mobile page](audit/screens/contact-update-mobile.jpg)

The current contact configuration is in [data/partner.ts](data/partner.ts). [Contact checks](audit/contact/verification.json) covered 31 phone and WhatsApp link pairs and 14 widths from 320 to 1920 px. Chrome opened the credit in a separate tab. The buttons were checked by inspecting their destinations and decoded messages. No calls or messages were sent. The architecture section leads directly into construction updates. Earlier restoration reports show the previous footer and development partners section.

## Verification results

| Check | Result |
| --- | --- |
| npm run lint | Passed |
| npm run typecheck | Passed |
| npm run build | Passed. Homepage and enquiry route rendered by the server, robots and sitemap generated |
| npm run qa | Passed. No app console errors, uncaught page errors, failed page resource responses or missing fragment targets recorded |
| Responsive review | Passed on all eight widths. No page-level horizontal overflow or header overlap with the location line. Desktop and mobile full-page renders reviewed |
| Accessibility | No violations in the automated axe WCAG A/AA rule sets tested on the 390 and 1440 px page, enquiry dialog and viewer. Contrast, anti-spam field visibility and zoom labelling were corrected and retested |
| Forms | Required fields, consent gate, phone rejection, selected configuration, intent, mock delivery, success state, duplicate rejection and campaign attribution passed. No customer information used |
| Plans | Master plan plus 41 tower and unit sheets. All five towers and their filters exercised. The three offers link to their corresponding drawings. Zoom and image download paths checked |
| Gallery and amenities | Category switching, keyboard navigation, Escape, mobile navigation, swipe and two-finger zoom passed. Construction month selection and FAQ expansion passed |
| Film and map | Initial page had zero embedded frames. Clicks created muted video and map frames. Test responses for these external frames were substituted locally. All seven YouTube metadata endpoints responded under Sugam Homes. Exterior tour returned 200 |
| SEO and inventory | Starting price in page title and JSON-LD, sitemap, robots and social JPEG checked. All recorded local paths exist. All files in the public and archive directories map to inventory records |

## Screenshots

| Viewport | Width of rendered content | Capture |
| --- | --- | --- |
| 320 × 640 | 320 | [Phone](qa/qa320.jpg) |
| 360 × 800 | 360 | [Phone](qa/qa360.jpg) |
| 390 × 844 | 390 | [Phone](qa/qa390.jpg) |
| 430 × 932 | 430 | [Phone](qa/qa430.jpg) |
| 768 × 1024 | 768 | [Tablet](qa/qa768.jpg) |
| 1024 × 768 | 1024 | [Tablet](qa/qa1024.jpg) |
| 1440 × 900 | 1440 | [Desktop](qa/qa1440.jpg) |
| 1920 × 1080 | 1920 | [Desktop](qa/qa1920.jpg) |

[Full desktop](qa/full1440.jpg) · [Full phone](qa/full390.jpg) · [Machine-readable test report](qa/qa.json)

Screenshots are reduced-size review copies. The QA server supplies a local test receiver, so its forms look enabled. The delivered preview leaves them unavailable until a partner webhook is set.

## Scope and launch checks

- Chrome viewports and synthetic touch input were used. Physical iOS and Android, Safari, Firefox, screen-reader testing and real-world Core Web Vitals were not measured. All seven external films played muted in a separate Chrome check. Simulated Lighthouse results and interaction timings describe local lab runs. The automated checks are not accessibility certification.
- Supply the operator’s name, registration where applicable, email if available, destination webhook and domain. Confirm optional marketing tag settings and privacy disclosures. Perform a real authorised delivery and cross-device check before advertising. The partner must confirm the external tour and film content, which can reference broader project offerings.
- The [source and exception register](SOURCES.md) documents conflicting area figures, tower heights, marketing claims, image usage, project status and missing materials. Recheck live prices, regulatory status, agent authority and unit availability before publishing. See [setup and deployment](README.md).

