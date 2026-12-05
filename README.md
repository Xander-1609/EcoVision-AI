# EcoVision AI — Source Code Package

EcoVision AI is an AI-assisted waste identification and environmental education platform. The supplied source snapshot includes React/TypeScript UI modules, an Express/Gemini server file, Google Sheets integration, Firebase initialization, environmental impact analytics, collection-point mapping, quizzes, gamification, and admin interfaces.

## Important: this is a source snapshot, not a verified deployable release

The files uploaded for this package were received as individual files and have been preserved in `source-files/`. Their original directory hierarchy was not included with the uploads. Several imports in the source refer to additional modules that were not present in the uploaded set (for example, some admin managers, library modules, and app utilities). Therefore, **do not assume `npm install && npm run dev` will run successfully from this archive without restoring the original project structure and missing files**.

The `package.json`, `server.ts`, `main.tsx`, `index.html`, and config files are included as supplied or minimally renamed for repository readability. `source-files/` contains the individual source files as received.

## Upload to GitHub

1. Create a new repository on GitHub.
2. Extract this ZIP file.
3. Upload the contents of this folder (not the ZIP itself) to the repository.
4. Commit with a message such as `Add EcoVision AI source snapshot`.
5. Keep the repository **Private** until you have reviewed credentials, user data, licenses, and third-party assets.

## Local setup (after restoring the original project layout)

Prerequisites: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env
# Fill in GEMINI_API_KEY and any deployment-specific settings
npm run dev
```

The commands above are a setup guide only. The supplied snapshot is not yet verified to build because the original folder structure and some imported modules were not included.

## Environment variables

See `.env.example`. Never commit real API keys, OAuth secrets, access tokens, or service-account credentials.

## Security and data handling

- Do not commit `users.json`, real user records, `waste_logs.json`, access tokens, `.env` files, or private Firebase/service-account credentials. These were intentionally excluded from this package.
- `firebase-applet-config.json` was not copied. If the restored project imports it, create it locally from your Firebase project's web configuration and keep deployment secrets out of Git. A placeholder template is provided as `firebase-applet-config.json.example`.
- The supplied server source contains demo login accounts and a simple, non-production authentication/token implementation. Replace this before public deployment; do not use the demo credentials in a live service.
- Review all sample collection-point records and leaderboard/demo values before presenting them as verified real-world data.
- Review third-party images, fonts, map tiles, and libraries for licensing and attribution requirements.

## Included structure

- `source-files/` — uploaded React/TypeScript source files, preserved by filename.
- `server.ts` — Express/Gemini backend source supplied in the upload set.
- `package.json`, `bun.lock`, `vite.config.ts`, `tsconfig.json` — project configuration supplied in the upload set.
- `DATABASE_DESIGN.md` — database design document.
- `collection_points.json` — sample collection point data.

## Known limitations of this package

- Original source directory paths were not supplied, so files are grouped in `source-files/` rather than reconstructed into assumed paths.
- Some imported source modules are absent from the uploaded set.
- Firebase config and potentially sensitive local JSON data are intentionally excluded.
- No successful production build, backend deployment, security audit, or live API test is claimed.
