# rEKANS Labs — Project Status

Last reviewed: November 29, 2026

## 1. Project overview

rEKANS Labs is a public, static website hosted with GitHub Pages. It showcases
applications and useful tools created by rEKANS, provides defensive technology
guides, and accepts product suggestions and feedback by email.

- **Repository:** https://github.com/rEKANS254/rEKANS-labs
- **Live website:** https://rekans254.github.io/rEKANS-labs/
- **Default branch:** `main`
- **Hosting:** GitHub Pages (built-in deployment, no custom server)

## 2. Repository state at review time

- Public repository, default branch `main`.
- Reviewed commit: `3706365` — “Update GitHub username references to rEKANS254”.
- Commit count on `main` at that commit: **22** (verified through the GitHub API).
- The working tree was clean before the local enhancement pass.
- The changes described in this document were made **locally** and are
  **uncommitted and unpushed**. CI results below apply to commit `3706365`,
  not to those local changes.

## 3. Current website structure

| Path | Purpose |
| --- | --- |
| `index.html` | Homepage: hero, search, app catalogue, community section, Adsterra notice, submissions, feedback, about, guide links, footer. |
| `style.css` | Shared dark-theme design, responsive layouts, accessibility styles. |
| `script.js` | Clock, welcome screen, mobile menu, search, feedback, dynamic app catalogue. |
| `apps/apps.json` | Application catalogue data. |
| `apps/password-generator.html` | Details page for Password Generator. |
| `apps/downloads/` | APK files. |
| `apps/icons/` | Application icons. |
| `guides/password-security-android.html` | Defensive Android password security guide. |
| `privacy.html` | Privacy Policy. |
| `terms.html` | Terms of Use. |
| `404.html` | Not-found page. |
| `manifest.json` | Web app manifest. |
| `robots.txt`, `sitemap.xml` | Search-engine metadata. |
| `PROJECT_STATUS.md` | This status document. |
| `README.md` | Short project overview and documentation links. |
| `docs/CONTENT_GUIDE.md` | Beginner-friendly content update instructions. |

## 4. Application listings

`apps/apps.json` currently contains **two** applications:

- **Name:** Password Generator
- **Version:** 1.1.1
- **Platform:** Android
- **APK size:** 9.9 MB
- **APK:** `apps/downloads/password-generator-v1.1.1.apk`
- **Icon:** `apps/icons/password-generator.png`
- **Details page:** `apps/password-generator.html`

- **Name:** PK Music Player
- **Version:** 2.0.1
- **Platform:** Android
- **APK size:** 3.8 MB
- **APK:** `apps/downloads/pk-music-player-v2.0.1.apk`
- **Icon:** `apps/icons/pk-music-player.png`
- **Details page:** `apps/pk-music-player.html`

The homepage does not hardcode application details. `script.js` fetches
`apps/apps.json`, validates each entry, and creates cards with safe DOM methods.
Invalid or unsafe links are rejected. An empty state is shown when there are no
valid apps, and an error panel with a retry button is shown if the catalogue
cannot be loaded.

The details pages publish SHA-256 checksums for the APKs. Visitors are advised
to verify them before installing.

## 5. Available guides

- `guides/password-security-android.html` — “Android Password Security Guide”.

The guide covers, in order:

1. understanding password security;
2. creating strong passwords;
3. using passphrases;
4. why password reuse is dangerous;
5. password managers and their security;
6. two-factor authentication;
7. recognizing phishing attacks;
8. Android privacy and security settings;
9. safe APK installation;
10. recognizing fake applications;
11. safe backup practices;
12. what to do after a password leak.

It is defensive and educational. It does not contain instructions for stealing
passwords, bypassing authentication or attacking accounts.

## 6. Website functionality

Verified in source and served locally:

- responsive homepage and shared dark theme;
- mobile navigation menu with ARIA state;
- local date and time display;
- daily rotating welcome screen with functional browser storage;
- live product search over rendered catalogue cards;
- dynamic app cards from `apps.json`;
- details and APK download links;
- email-based submissions and feedback;
- legal pages and guide links;
- 404 page;
- canonical URLs, meta descriptions, Open Graph metadata and sitemap.

## 7. GitHub Pages deployment

- Built-in GitHub Pages deployment publishes from `main` to
  `https://rekans254.github.io/rEKANS-labs/`.
- The repository contains **no custom workflow files** in `.github/workflows`.
- Latest observed Pages run: `46155997893`, conclusion **success**.
- Jobs in that run: `build`, `deploy`, `report-build-status` — all succeeded.

## 8. CI workflow status

| Workflow | Type | Latest observed result |
| --- | --- | --- |
| `pages-build-deployment` | GitHub Pages built-in workflow | ✅ Success (`46155997893`, commit `3706365`) |

No custom CI test suite or custom GitHub Actions workflow was found in the
repository. The successful result must not be assumed for local uncommitted
changes until they are committed, pushed and rebuilt.

## 9. Completed improvements

- Added the missing Android password security guide and linked it from the
  homepage navigation, guide section, legal pages, app details page and footer.
- Replaced the hardcoded homepage app listing with dynamic, validated rendering
  from `apps.json`.
- Added a proper empty state and a retryable error state for the catalogue.
- Updated `PROJECT_STATUS.md` to reflect the actual repository, deployment and
  CI state.
- Added skip links to the homepage, guide, legal pages, app details page and
  404 page.
- Added keyboard focus handling for the welcome screen and mobile menu.
- Normalized canonical/Open Graph/sitemap/robots hostnames to lowercase
  `rekans254.github.io`.
- Added the Password Generator details page and the new guide to the sitemap.
- Corrected the web manifest `start_url` for GitHub project Pages.
- Added `README.md` and `docs/CONTENT_GUIDE.md`.

## 10. Remaining tasks

1. Commit and push the local changes after explicit approval.
2. Confirm the next GitHub Pages deployment succeeds after the push.
3. Manually test mobile responsiveness on a real Android browser.
4. Manually review accessibility with a screen reader/keyboard.
5. Review external links and the Adsterra privacy disclosures periodically.
6. Continue image and page-performance optimization when needed.
7. Add more guides or applications only when real content is ready.

## 11. Known limitations

- The site is static. There is no database, account system, upload backend or
  automatic submission pipeline.
- Submissions and feedback remain email-only and manually reviewed.
- The feedback flow opens an email app or Gmail web compose; it does not store
  messages on the website.
- Third-party advertising is loaded through Adsterra and is disclosed in the
  privacy policy.
- No analytics or tracking service is configured.
- No donation link is present because no provider/account has been approved.
- Browser automation and physical-device testing were not available in the
  local development environment; those checks remain unverified.
