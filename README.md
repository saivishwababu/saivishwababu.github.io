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
- The About section currently uses `public/portrait-placeholder.svg`. To add your photo, place it in `public/` and update the image source, dimensions and alt text in the `About` component in `components/PortfolioSite.tsx`. Update the figure caption there as well.
- The hero sculpture is generated in WebGL by `components/LiquidSculpture.tsx`. Its static fallback is `public/liquid-sculpture.png`. Cursor parallax is implemented in `components/useHeroParallax.ts` and respects reduced-motion and pointer preferences.
- The social preview and favicon are `public/og-card.png` and `public/monogram.svg`.

Project details use native disclosure elements. The featured project filters, mobile menu and back-to-top control work without a backend. The site uses a single dark color theme.

## Research notes

The RAG repository includes six handbooks totaling 343 pages and 32 test functions. Its README retains an older chunk count, so no chunk count is displayed. DermNet results are research results, not clinical validation; limitations are included in the case study. The Copilot link identifies the Streamlit sign-in gate.
