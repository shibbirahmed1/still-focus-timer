# Deploying Still to GitHub Pages

Still is a static Next.js export (`output: 'export'`) deployed automatically by GitHub Actions on every push to `main`.

## One-time repository setup

1. Push this repository to GitHub (default branch `main`).
2. Go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. (Optional) Under **Settings → Actions → General → Workflow permissions**, ensure workflows can read repository contents (default is fine).

That's it — the next push to `main` triggers `.github/workflows/deploy.yml`, which runs lint + tests + build and publishes `out/` to Pages.

## How the base path works

GitHub Pages project sites live at `https://<owner>.github.io/<repo>/`, so assets must be served from `/<repo>/`.

`next.config.ts` derives this automatically:

- In Actions, `GITHUB_REPOSITORY` is `owner/repo`; if `repo` does not end in `.github.io`, `basePath = /repo`.
- Local development and user/org sites (`owner.github.io`) resolve to an empty base path.
- The resolved value is exposed as `NEXT_PUBLIC_BASE_PATH` for any runtime asset URLs (e.g. a future PWA manifest/icon).

## What the workflow does

```
checkout → setup-node (Node 22, cached) → npm ci → npm run lint → npm test -- --run
→ configure-pages → npm run build → touch out/.nojekyll → upload-pages-artifact → deploy-pages
```

- **`.nojekyll`** is required so GitHub Pages does not strip the `_next/` asset folder.
- A failing lint or test stops the deploy, so broken builds never publish.

## Local verification

```bash
npm run build            # emits ./out
npx serve out            # preview the static site locally
```

To simulate a project sub-path build:

```bash
GITHUB_ACTIONS=true GITHUB_REPOSITORY=owner/repo npm run build
```

Then serve `out/` from a folder named `repo` one level up and open `/repo/` to confirm CSS and JS load under the sub-path.

## Troubleshooting

- **Blank page / 404 on assets:** confirm `.nojekyll` was uploaded and `basePath` matches the repo name.
- **Styles missing after deploy:** verify the workflow ran the latest `next.config.ts`; cached builds can be re-run from **Actions → Deploy → Re-run**.
- **Custom domain:** add the domain in **Settings → Pages → Custom domain**; since the site is then served from the root, set `basePath` to `''` by treating it as a user site or overriding `NEXT_PUBLIC_BASE_PATH`.
