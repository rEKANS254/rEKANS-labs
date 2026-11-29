# rEKANS Labs content guide

This guide explains how to change the website content without changing the
design. The site is a static GitHub Pages website: no database, no backend and
no paid service is required.

## Table of contents

- [Add an application](#add-an-application)
- [Required `apps.json` fields](#required-appsjson-fields)
- [How APK downloads are linked](#how-apk-downloads-are-linked)
- [Add a guide](#add-a-guide)
- [Update the sitemap](#update-the-sitemap)
- [How GitHub Pages deployment works](#how-github-pages-deployment-works)
- [Local checks](#local-checks)

## Add an application

1. Put the APK in `apps/downloads/`.
2. Put the icon in `apps/icons/`.
3. Create a details page in `apps/`, for example `apps/my-app.html`.
4. Open `apps/apps.json` and add an object to the `apps` array.

Use only file names that contain letters, numbers, dots, dashes or underscores.
Paths must start with `apps/`. The homepage reads this file with JavaScript and
creates the cards automatically. Do not paste app details directly into
`index.html`.

Example using the existing Password Generator entry:

```json
{
  "apps": [
    {
      "name": "Password Generator",
      "version": "1.1.1",
      "description": "Generate customizable passwords with adjustable length, character options, strength feedback and passphrase generation.",
      "platform": "Android",
      "fileSize": "9.9 MB",
      "icon": "apps/icons/password-generator.png",
      "apk": "apps/downloads/password-generator-v1.1.1.apk",
      "details": "apps/password-generator.html"
    }
  ]
}
```

After saving, refresh the homepage. The card should appear in **rEKANS
Creations**. If the JSON is invalid or the file cannot load, the page shows an
error message instead of a broken card.

## Required `apps.json` fields

| Field | Required | Meaning |
| --- | --- | --- |
| `name` | Yes | App name shown on the card. |
| `version` | Yes | Version shown under the name. |
| `description` | Yes | Short explanation of the app. |
| `platform` | No | Defaults to `Android` when missing. |
| `fileSize` | Yes | Display size, for example `9.9 MB`. |
| `icon` | Yes | Image path starting with `apps/` and ending in `.png`, `.webp`, `.jpg`, `.jpeg` or `.svg`. |
| `apk` | Yes | APK path starting with `apps/` and ending in `.apk`, or an `https://` URL. |
| `details` | Yes | Details page starting with `apps/` and ending in `.html`, or an `https://` URL. |

The website accepts only:

- relative paths that start with `apps/`, contain safe file-name characters and
  end in the required extension; or
- absolute `https://` URLs.

It rejects `http://`, `javascript:`, `data:`, `file:`, protocol-relative URLs,
URLs with embedded credentials, paths containing `..`, `%`, `?`, `#` or
backslashes, and malformed URLs. This prevents unsafe links from being inserted
into the page.

## How APK downloads are linked

Use a relative path from the website root:

```text
apps/downloads/password-generator-v1.1.1.apk
```

The card's **Download APK** button points to that file. GitHub Pages serves the
file over HTTPS, so the browser downloads it with the site's address. Keep the
APK inside the repository under `apps/downloads/`.

If you link to an external `https://` APK URL instead, only use a location you
control and trust. The site validates the URL before creating the link;
`http://` links are rejected.

## Add a guide

1. Create a folder named `guides` if it does not already exist.
2. Create a new HTML file there, for example `guides/my-guide.html`.
3. Copy the structure of `guides/password-security-android.html`:
   - use `class="legal-page guide-page"` on `<body>`;
   - use `../style.css`, `../manifest.json` and relative links with `../`;
   - include a skip link, a header with a Home link, a table of contents and a
     “Back to homepage” link.
4. Add the guide to the navigation and the guide links in `index.html`.
5. Add the guide to `sitemap.xml`.
6. Update `PROJECT_STATUS.md` with the new guide and the date.

Keep advice defensive. Do not publish instructions for stealing passwords,
bypassing authentication or attacking accounts.

## Update the sitemap

Open `sitemap.xml` and add one entry per public page:

```xml
<url>
  <loc>https://rekans254.github.io/rEKANS-labs/guides/my-guide.html</loc>
  <lastmod>2026-11-29</lastmod>
</url>
```

Use the lowercase hostname `rekans254.github.io` and the real date you changed
the page. Remove entries for pages that no longer exist.

## How GitHub Pages deployment works

- The website is published from the `main` branch at
  <https://rekans254.github.io/rEKANS-labs/>.
- GitHub Pages uses its built-in `pages-build-deployment` workflow. There is no
  custom workflow file in this repository.
- A push to `main` triggers a build. The latest observed run was
  `46155997893`, conclusion `success`.
- After a successful build, refresh the live site. Browser caches may keep an
  older copy for a short time.

## Local checks

From Termux, inside the repository folder:

```bash
python3 -m http.server 8765
```

Then open `http://127.0.0.1:8765/` on the device. Check the homepage, the app
card, the details page and the guide. Stop the server with `Ctrl + C`.

Before sharing changes, check that:

- `apps/apps.json` is valid JSON;
- every internal link points to a real file;
- every image path exists;
- the sitemap has no missing pages;
- the app card loads from `apps.json`, not from hardcoded HTML.
