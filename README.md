# Sai Vishwa Babu — Portfolio

A responsive, dark editorial portfolio for AI engineering and machine-learning research. Built with Next.js, TypeScript and CSS, then exported as static HTML for GitHub Pages. It uses no backend, API keys, analytics, or runtime data requests.

## Run locally

Requires Node.js 22 or newer.

```bash
npm ci
npm run dev
```

Open <http://localhost:3000/sai-vishwa-portfolio/>. Next.js serves the configured project-site base path locally as well.

## Production build

```bash
npm run typecheck
npm run build
```

The static site is written to `out/`. To build for a different GitHub Pages repository name, set `NEXT_PUBLIC_BASE_PATH` to `/<repository-name>` for the build and deployment workflow. The helper in `data/portfolio.ts` applies the base path to public files such as the CV and custom PNG social preview.

## Publish with GitHub Pages

1. Create a new GitHub repository named `sai-vishwa-portfolio` under `saivishwababu`.
2. From this folder, initialize and push the source:

```bash
git init -b main
git add .
git commit -m "Build static AI portfolio"
git remote add origin https://github.com/saivishwababu/sai-vishwa-portfolio.git
git push -u origin main
```

3. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
4. The included `.github/workflows/deploy.yml` builds the static export and deploys `out/` on every push to `main`. After the first successful workflow, GitHub Pages serves the site at `https://saivishwababu.github.io/sai-vishwa-portfolio/`.

If you choose another repository name, update `NEXT_PUBLIC_BASE_PATH` in `.github/workflows/deploy.yml` to the matching `/<repository-name>` before publishing.

## Update content

Edit `data/portfolio.ts` for personal details, featured and additional projects, skills, experience, education and certifications. Project cards have keyboard-accessible native disclosure details and the featured section has working category filters.

Replace `public/Sai_Vishwa_Babu_CV.pdf` with the latest CV using the same filename. The CV is linked with a relative-to-base-path URL so downloads work under a GitHub Pages project subpath.

## Project facts

The RAG repository currently includes six handbooks totaling 343 pages and 32 test functions. Its README still contains an older one-handbook chunk count, so no chunk total is published. DermNet retrieval results are shown with the stated 230-query evaluation and limitations; the project is presented as research, not a clinical diagnostic tool. The DermNet dashboard is live at the CV-listed Pages URL. The Copilot URL from the CV redirects to Streamlit sign-in, so its project link identifies that access gate; no airline demo is linked because its availability could not be confirmed.
