/* =========================================
   rEKANS Labs — Advertising Configuration
   =========================================

   THIS IS THE ONLY FILE YOU NEED TO EDIT FOR:

   1. Prices and package durations
   2. The form delivery endpoint
   3. The advertiser contact address

   After changing prices or the endpoint, open advertise.html and bump the
   version on the advertise.js script tag so browsers fetch the new file.

   ─────────────────────────────────────────────────────────────────────────
   1. PACKAGES  —  edit prices here only
   ─────────────────────────────────────────────────────────────────────────
   price:      number, in Kenyan Shillings (KSh). No currency symbol.
   durationDays: how long the advertisement stays live once activated.

   ─────────────────────────────────────────────────────────────────────────
   2. FORM ENDPOINT  —  REQUIRED before the form can send anything
   ─────────────────────────────────────────────────────────────────────────
   The site is static (GitHub Pages), so it has no server of its own.
   Submissions are sent to a form service that you create and control.

   Leave endpoint as "" until you have a real one. While it is empty the
   form will refuse to send and will say so plainly instead of pretending
   the submission worked.

   See docs/ADVERTISING_SETUP.md for step-by-step connection instructions.
   ========================================= */

"use strict";

window.REKANS_ADVERTISING = {
    /* ---------- 1. Packages ---------- */

    packages: [
        {
            id: "basic",
            name: "Basic",
            durationDays: 7,
            price: 500,
            currency: "KSh",
            summary: "A short test run for a single product or announcement.",
            features: [
                "1 sponsored placement",
                "7 days live",
                "Link with sponsored disclosure",
                "Basic placement report"
            ]
        },
        {
            id: "standard",
            name: "Standard",
            durationDays: 14,
            price: 1000,
            currency: "KSh",
            summary: "Enough time to measure interest before committing.",
            features: [
                "1 sponsored placement",
                "14 days live",
                "Link with sponsored disclosure",
                "Placement report on request"
            ]
        },
        {
            id: "premium",
            name: "Premium",
            durationDays: 30,
            price: 2500,
            currency: "KSh",
            popular: true,
            summary: "The usual choice for a product launch.",
            features: [
                "Homepage placement",
                "30 days live",
                "Priority review",
                "Placement report on request"
            ]
        },
        {
            id: "extended",
            name: "Extended",
            durationDays: 60,
            price: 4000,
            currency: "KSh",
            summary: "For campaigns that need steady, longer exposure.",
            features: [
                "Homepage placement",
                "60 days live",
                "Priority review",
                "Placement report on request"
            ]
        },
        {
            id: "longterm",
            name: "Long-term",
            durationDays: 90,
            price: 6000,
            currency: "KSh",
            summary: "Best value per day for sustained visibility.",
            features: [
                "Homepage placement",
                "90 days live",
                "Priority review",
                "Placement report on request"
            ]
        }
    ],

    /* ---------- 2. Form delivery ---------- */

    form: {
        /* Paste your form service endpoint here, e.g.
           "https://formspree.io/f/xxxxxxxx"
           Leave as "" to disable sending. */
        endpoint: "",

        /* Human-readable name of the service, used in the UI. */
        serviceName: "Formspree",

        /* Where advertisers can reach you if the form is unavailable. */
        contactEmail: "amisiklvn@gmail.com"
    },

    /* ---------- 3. Categories ---------- */

    categories: [
        { id: "android-app", label: "Android application" },
        { id: "desktop-software", label: "Desktop software" },
        { id: "website", label: "Website" },
        { id: "online-tool", label: "Online tool" },
        { id: "physical-product", label: "Physical product" },
        { id: "digital-product", label: "Digital product" },
        { id: "business-service", label: "Business service" },
        { id: "event", label: "Event" },
        { id: "other", label: "Other legitimate product or service" }
    ],

    /* ---------- 4. Placements ---------- */

    placements: [
        {
            id: "homepage-card",
            label: "Homepage sponsored card",
            description: "Shown in the sponsored section on the homepage."
        },
        {
            id: "advertise-page",
            label: "Advertise page spotlight",
            description: "Shown on this advertising page."
        }
    ],

    /* ---------- 5. Payment methods ---------- */

    payments: [
        { id: "mpesa", label: "M-PESA (Kenya)" },
        { id: "paypal", label: "PayPal (international)" }
    ]
};
