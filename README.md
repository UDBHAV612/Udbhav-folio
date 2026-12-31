# Udbhav Chabbra — Portfolio

The portfolio of Udbhav Chabbra, applied AI and full-stack developer. Real product screens are shown on photo-style renders, with a case study for each project.

![Next.js](https://img.shields.io/badge/Next.js-111111?style=flat-square&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-111111?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-111111?style=flat-square&logo=typescript&logoColor=3178C6)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-111111?style=flat-square&logo=tailwindcss&logoColor=06B6D4)

## Preview

![The homepage, with a laptop showing the AdStudio console](./preview-desktop.png)

![The AdStudio AI case study](./preview-case-study.png)

## What the site includes

- **A live 3D world.** 1,344 tiles carry pieces of real product screens. They stream around the headline, build each product as you scroll, react to the cursor, and sort themselves into departments for the classifier. The engine is `lib/world/engine.ts` (three.js, WebGL 2). What each section does is set in `lib/world/scenes.ts`.
- **Smooth scrolling and text motion** with Lenis and GSAP, in `components/motion.tsx`. Elements opt in with `data-split`, `data-rise` and `data-tilt`.
- **Real product screens** from AdStudio, BakeFlow, OpsTrack and QR Print. All of them show demo data, never real customer data.
- **A live classifier.** `lib/classifier.ts` trains a TF-IDF linear model in the browser on 36 example complaints. It is a small version of the project's technique, not the original model.
- **Fallback:** with reduced motion on, or without WebGL, the page shows still images from `public/renders/`.

## Run locally

Use Node.js **20.9 or newer**. Install from the lockfile and start the development server:

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To run the project checks and test a production build locally:

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

`npm start` serves the production build at [http://localhost:3000](http://localhost:3000). Stop the development server first if it is using that port.

## Content and project screenshots

Portfolio content, project status, external URLs, and screenshot captions are maintained in `lib/portfolio.ts`. Individual project repository and demo links are nullable; the site omits links that have not been supplied. Replace `public/Udbhav_Chabbra_Resume.pdf` when the resume changes.

Product screens are stored in `public/images/`. Each entry in a project's `screenshots` array needs a public path, alt text, a caption and the original pixel size. The first image leads the case study. An empty array hides the gallery.

## Project structure

| Path | Purpose |
| --- | --- |
| `app/` | Homepage, project routes, and metadata endpoints |
| `components/` | 3D layer, page motion, classifier demo and small controls |
| `lib/portfolio.ts` | Projects, experience, skills and links |
| `lib/work.ts` | Homepage projects: order and text |
| `public/renders/` | Still images for the fallback |
| `public/world/` | Product screens used on the tiles |
| `app/globals.css` | Responsive styles and reduced-motion rules |
| `public/` | Resume and image assets |

## Deployment notes

This is a Next.js project that can be imported into Vercel from a Git repository. Keep the detected Next.js preset and default build settings. Set `NEXT_PUBLIC_SITE_URL` to the verified production origin, without a trailing slash, then check the project pages, resume download, `/sitemap.xml`, and `/robots.txt`.

For local metadata checks, copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL`. Without a site URL, the sitemap intentionally returns no URLs. No backend service or secret is required for this portfolio.
