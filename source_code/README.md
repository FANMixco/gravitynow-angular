# Gravity Now! GitHub Pages build

Use Node.js 24 LTS (24.15 or newer). From `source_code`, run these commands in PowerShell.

```powershell
npm ci
npm run build -- --configuration production --base-href /gravitynow-angular/
```

After the build succeeds, copy its contents to the repository root, where GitHub Pages serves the app.

```powershell
Copy-Item -Path .\dist\GravityNow\* -Destination .. -Recurse -Force
git -C .. status --short
```

Remove old hashed bundles and other generated files that are absent from `dist/GravityNow`. Review the changes, then commit and push them to the publishing branch shown under **Settings → Pages**.

To preview locally, run `npm start` from `source_code`. Add `?isApp=true` to the URL for the compact edition.
