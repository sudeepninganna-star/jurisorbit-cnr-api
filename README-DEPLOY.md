# JurisOrbit — deployment package

## GitHub Pages
1. Upload the contents of this ZIP to the repository root (not the enclosing folder).
2. Keep `.github/workflows/deploy-pages.yml` at that exact path.
3. In GitHub: Settings → Pages → Build and deployment → Source: GitHub Actions.
4. Open Actions and confirm “Deploy JurisOrbit Pages” completes successfully.

The website can run as an installable PWA after Pages is deployed.

## Live CNR lookup
The included `worker.js` is a separate Cloudflare Worker. Deploy it separately and configure:
- Secret: `ECOURTSINDIA_API_KEY`
- Variable: `ALLOWED_ORIGIN=https://sudeepninganna-star.github.io`

Then set `WORKER_URL` in `index.html` to the deployed Worker URL. Until this is configured, CNR search deliberately displays DEMO data, not actual court records.

Do not put the API key in `index.html` or commit it to GitHub.
