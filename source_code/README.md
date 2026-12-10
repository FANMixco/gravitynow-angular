# Gravity Now! GitHub Pages build

## Automatic deployment

In the GitHub repository, open **Settings → Pages** and set **Source** to **GitHub Actions**. The **Deploy Gravity Now to GitHub Pages** workflow builds the Angular source on pushes to `master` and publishes `dist/GravityNow` with the root `README.md`, `LICENSE`, and `CONTRIBUTING.md`. You can also run it from the **Actions** tab on `master`.

The workflow publishes a fresh build artifact each time. The repository root stays available for source files, documentation, and project notices.

## Local build

Use Node.js 24 LTS (24.15 or newer). From `source_code`, run these commands in PowerShell.

```powershell
npm ci
npm run build -- --configuration production --base-href /gravitynow-angular/
```

The build is written to `dist/GravityNow`.

To preview locally, run `npm start` from `source_code`. Add `?isApp=true` to the URL for the compact edition.
