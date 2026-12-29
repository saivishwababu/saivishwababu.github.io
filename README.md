# Sai Vishwa Babu — Portfolio

An editorial AI engineering portfolio built with Next.js, TypeScript and CSS. The site exports as static HTML for the account’s root GitHub Pages site.

## Local development

Use Node.js 22 or newer:

~~~bash
npm ci
npm run dev
~~~

Open http://localhost:3000/.

## Production build

~~~bash
npm run typecheck
npm run build
~~~

The static export is in `out/`. The GitHub Actions workflow in `.github/workflows/deploy.yml` builds and deploys it on pushes to `main`. In **Settings → Pages**, select **GitHub Actions** as the source. The root site is https://saivishwababu.github.io/.

For a separate project site, set `NEXT_PUBLIC_BASE_PATH` to `/<repository-name>` during the build. Both Next.js and the public asset helper use this value.

## Content and artwork

- Edit `data/portfolio.ts` for personal details, projects, skills, experience and education.
- Replace `public/Sai_Vishwa_Babu_CV.pdf` to update the downloadable CV.
- The About section uses `public/Sai_Vishwa_Babu.webp`. Replace that file to update the portrait.
- The interactive hero sculpture is drawn by `components/LiquidSculpture.tsx` with a static fallback in `public/glass-sculpture.png`. Cursor parallax is in `components/useHeroParallax.ts`.
- The social preview and favicon are `public/og-card.png` and `public/monogram.svg`.

Project details use native disclosure elements. The featured project filters, mobile menu and back-to-top control work without a backend. The site uses a single dark color theme.

## Research notes

The RAG repository includes six handbooks totaling 343 pages and 32 test functions. Its README retains an older chunk count, so no chunk count is displayed. DermNet results are research results, not clinical validation; limitations are included in the case study. The Copilot link identifies the Streamlit sign-in gate.

## Browser checks

Build and serve the static export with `npm run build` and
`python3 -m http.server 4175 --directory out`. Start Chrome with a separate
temporary profile and remote debugging on port 9224, then run
`node scripts/audit-browser.mjs` with Node.js 22 or newer.

The checks cover responsive widths, section navigation, filters, disclosures,
the CV, portrait, keyboard sculpture controls and reduced motion. Set
`PORTFOLIO_URL` or `CHROME_DEBUG_URL` to change the defaults. Set
`AUDIT_REPORT` to a file path to save the results as JSON.
