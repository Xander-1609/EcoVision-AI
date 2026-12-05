# GitHub upload checklist

- [ ] Review `source-files/` and restore the original folder hierarchy before expecting a build.
- [ ] Restore any missing imported modules from the original development workspace.
- [ ] Keep the repository private until security and licensing review is complete.
- [ ] Confirm no real API keys, OAuth tokens, passwords, user records, or service-account files are committed.
- [ ] Configure `GEMINI_API_KEY` in local environment / hosting secrets, never in source control.
- [ ] Configure Firebase and Google OAuth using your own project credentials.
- [ ] Replace demo authentication and plaintext demo credentials before deployment.
- [ ] Verify collection-point coordinates and impact coefficients against reliable sources.
- [ ] Run lint/build and test login, AI classification, chat, map, Sheets, admin, and PDF export.
