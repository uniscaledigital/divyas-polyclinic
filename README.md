# Dr. Divya’s Polyclinic

Responsive clinic website for Hanamkonda. TypeScript builds static pages. The local server and Vercel share an appointment enquiry handler.

[View website](https://divyas-polyclinic.vercel.app) · [Uni Scale Digital](https://github.com/uniscaledigital)

## Local development

Use Node.js 24 and run these commands from the repository root.

```sh
npm ci
npm run build
npm test
npm start
```

Open http://localhost:3000 and rebuild after editing the site.

## Project layout

- src/clinic.ts holds clinic settings, services, hours and validation.
- src/static contains CSS, browser JavaScript and clinic images.
- assets contains the source artwork.
- scripts contains the page builder, logo generator and local server.
- api/enquiry.ts handles appointment requests on Vercel.
- tests checks page links, SEO metadata and enquiry validation.
- docs includes the client brief and [launch checklist](docs/LAUNCH.md).
- public is generated during the build and excluded from Git.

## Deploy to Vercel

Import this repository with the root directory set to the repository root, framework Other and Node.js 24. The included vercel.json sets the build command, static output directory and clean URLs. Vercel deploys the API separately from the static pages.

Leave PUBLISHED unset for previews. Sample requests are validated and discarded, and pages are marked noindex. Keep previews private while reviewing the supplied portrait and clinic details.

Before going live, complete the launch checklist. Configure SITE_URL, ENQUIRY_URL, ENQUIRY_TOKEN and PUBLISHED=true only in the production environment. Redeploy and verify delivery to the approved receiver. Keep credentials out of Git.
