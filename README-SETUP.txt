# SaarsGPT rebuild (frontend + GitHub Pages)

## What this rebuild fixes
- Uses a proper Vite source layout (`src/main.js`, `src/style.css`).
- Uses `/SaarsGPT/` as the GitHub Pages project-site base path.
- Deploys the built `dist/` folder through GitHub Actions.
- Keeps the AI backend separate from GitHub Pages. GitHub Pages only hosts the frontend.

## Replace these files in the repository
Upload/replace:
- `index.html`
- `package.json`
- `vite.config.js`
- `src/main.js`
- `src/style.css`
- `.github/workflows/deploy.yml`

You can leave the existing `server.js` in place. The old `public/style.css` is no longer used; it can be deleted after the new site is working. Do not upload `.env` or any API key to GitHub.

## GitHub Pages setting
After committing the files:
1. Open Settings → Pages.
2. Under Build and deployment → Source, choose **GitHub Actions** (not Deploy from a branch).
3. Open the Actions tab and wait for “Deploy SaarsGPT to GitHub Pages” to finish green.
4. Visit `https://saarsgpt.github.io/SaarsGPT/`.

## AI backend
The visual website and local character tools work on GitHub Pages. Live AI replies require a separately hosted Node/Express backend. Do not put an OpenAI API key in frontend code or in GitHub.

When the backend is hosted, configure the GitHub Actions build with a repository variable named `VITE_API_BASE_URL` containing the backend's public base URL, then add this line under the “Build website” step's `run` command or as an environment variable:
`VITE_API_BASE_URL: ${{ vars.VITE_API_BASE_URL }}`

The current `server.js` can be used as the backend on a Node.js host. Set `OPENAI_API_KEY` as a private environment variable on that host.
