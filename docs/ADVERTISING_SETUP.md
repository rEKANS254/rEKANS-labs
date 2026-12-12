# Sponsored advertising — setup and maintenance

This document explains how the sponsored advertising system works, what still
needs configuring, and how to manage listings safely.

The site is static (GitHub Pages). There is no server, no database and no
admin dashboard, by design. Nothing private belongs in this repository.

---

## 1. Files

| File | Purpose |
| --- | --- |
| `advertise.html` | The public advertising page: benefits, categories, placements, pricing, process, payment, FAQ and the submission form. |
| `advertise.css` | Styles for that page. Builds on the variables in `style.css`. |
| `advertise.js` | Page behaviour: renders packages, fills the selects, validates the form, sends it. |
| `advertise.config.js` | **The one file to edit.** Prices, packages, categories, placements, payment methods and the form endpoint. |
| `sponsors.js` | Renders approved sponsored listings on the homepage and the advertise page. |
| `data/partners.json` | **The approved listings file.** Public data, plain text only. |

Shared sponsor-card styles live at the end of `style.css`, because the homepage
does not load `advertise.css`.

---

## 2. Changing prices

Open `advertise.config.js` and edit the `packages` array. Prices are plain
numbers in Kenyan Shillings and the page formats them automatically.

```js
{
    id: "premium",
    name: "Premium",
    durationDays: 30,
    price: 2500,          // <-- change this
    currency: "KSh",
    summary: "The usual choice for a product launch.",
    features: ["Homepage placement", "30 days live"]
}
```

After editing, bump the version on the script tag in `advertise.html` so
returning visitors are not served a cached copy:

```html
<script src="advertise.config.js?v=2"></script>
<script src="advertise.js?v=2" defer></script>
```

Changing `id` is a breaking change: the form stores the package id, so keep
existing ids stable and add new packages instead.

---

## 3. Connecting the form service (required before the form works)

The form is intentionally **not connected** yet. Until you set an endpoint, the
form refuses to send and tells the visitor plainly that nothing was sent,
offering your email address instead. It will never pretend a submission
succeeded.

### Steps with Formspree (free tier is enough to start)

1. Create an account at <https://formspree.io>.
2. Create a new form. Formspree gives you an endpoint like
   `https://formspree.io/f/abcdwxyz`.
3. Open `advertise.config.js` and paste it in:

   ```js
   form: {
       endpoint: "https://formspree.io/f/abcdwxyz",
       serviceName: "Formspree",
       contactEmail: "amisiklvn@gmail.com"
   }
   ```

4. In the Formspree dashboard, set the notification email to the address that
   should receive advertising requests.
5. Bump the version on the two script tags in `advertise.html` (see above).
6. Submit one test request through the live page and confirm it arrives by
   email before advertising the page.

### Using a different service

Any service that accepts a JSON `POST` and returns `2xx` on success works —
Netlify Forms, Basin, Getform, or your own handler. The payload is a flat JSON
object with readable keys such as `"Advertiser / business"` and
`"Selected package"`, plus `_subject` and `_gotcha` (honeypot) fields.

If a service needs a different field shape, edit `collectPayload()` in
`advertise.js`.

### Endpoint requirements enforced by the code

- Must be an absolute `https://` URL. Anything else is treated as unconfigured.
- A submission is only reported as successful when the service returns a
  successful response, and — if the response is JSON — when it contains no
  `errors`.
- On any failure the page says the request was not confirmed and gives the
  contact email. It never claims delivery it cannot prove.

---

## 4. Approving and publishing a listing

Only listings marked `active` **and** inside their date range are ever shown.
Everything else is skipped silently.

1. Receive the request by email from the form service.
2. Review it against the rules on `advertise.html` (no malware, scams,
   deceptive offers, counterfeit goods, adult content, and so on).
3. Reply to the advertiser with a decision. Payment instructions are sent only
   after approval.
4. Confirm the payment actually arrived. **A screenshot is not confirmation.**
5. Add an entry to `data/partners.json`:

```json
{
  "listings": [
    {
      "id": "acme-notes-2026-12",
      "advertiserName": "Acme Tools",
      "title": "Acme Notes",
      "description": "A short, offline note-taking app for Android.",
      "category": "Android application",
      "url": "https://example.com/acme-notes",
      "image": "https://example.com/acme-notes-banner.png",
      "placement": "homepage-card",
      "status": "active",
      "startDate": "2026-12-12",
      "endDate": "2027-01-11"
    }
  ]
}
```

6. Commit and push. The listing appears on the next page load.

`image` is optional. Without it the card renders as text only.

### Status values

| Status | Used when | Visible publicly |
| --- | --- | --- |
| `pending` | Just received, not yet assessed | No |
| `approved` | Accepted, waiting for payment | No |
| `payment_pending` | Payment arranged, not yet confirmed | No |
| `active` | Paid and confirmed | **Yes**, within the date range |
| `rejected` | Declined | No |
| `expired` | Paid period ended | No |

Because expiry is date-based, a listing hides itself when `endDate` passes —
no follow-up edit is needed. To stop a campaign early, set `status` to
`expired` or move `endDate` into the past.

There is no need to delete an expired entry; keeping it is a useful record.

---

## 5. Security rules the code enforces

- Advertiser text is inserted with `textContent`. There is no `innerHTML`
  anywhere in `sponsors.js` or `advertise.js`, so submitted HTML cannot run.
- Destination and image URLs must be `https://`. `http://`, `javascript:`,
  `data:` and URLs with embedded credentials are discarded.
- Every paid link is rendered with `rel="sponsored nofollow noopener noreferrer"`
  and `target="_blank"`.
- Every card carries a visible **Sponsored** label.
- Private advertiser details (contact person, email, phone) are never rendered
  publicly. Only the public fields are used.
- A promotional image that fails to load removes its media block instead of
  showing a broken frame.
- At most three listings are rendered per placement.

---

## 6. Privacy note

`privacy.html` describes the website's data practices. Once the form service is
connected, it processes submissions on your behalf, so review that policy: the
advertising form sends the advertiser's name, email, phone and product details
to that service. Formspree and similar providers hold data under their own
terms. Consider adding a sentence to `privacy.html` naming the provider once
one is chosen.

---

## 7. Local checks

```bash
node --check advertise.js
node --check advertise.config.js
node --check sponsors.js
python3 -c "c=open('advertise.css').read();print(c.count('{')-c.count('}'))"
node ~/rekans-hero-tests/test-advertising.cjs
```

The test suite covers configuration, page rendering, validation, endpoint
behaviour, confirmation handling and listing visibility.
