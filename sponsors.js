/* =========================================
   rEKANS Labs — Approved Sponsored Listings
   =========================================

   Renders manually approved sponsors from data/partners.json.

   SECURITY NOTES
   - Advertiser content is inserted with textContent only.
     No innerHTML, no HTML parsing, no scripts, no iframes.
   - Every promotional image is validated as an HTTPS URL.
   - Every destination link is validated as HTTPS and rendered with
     rel="sponsored nofollow noopener noreferrer".
   - Only entries with status "active" and whose date range covers today
     are ever displayed. Everything else stays hidden.
   - This file is public. It must never contain secrets.
   ========================================= */

(() => {
    "use strict";

    const DATA_URL = "data/partners.json";
    const MAX_LISTINGS = 3;
    const STATUS_ACTIVE = "active";

    const containers = document.querySelectorAll("[data-sponsored-listings]");

    if (!containers.length) return;

    /* ---------- validation helpers ---------- */

    function isHttpsUrl(value) {
        if (typeof value !== "string") return null;

        const raw = value.trim();

        if (!raw || /[\s<>"']/.test(raw)) return null;

        try {
            const url = new URL(raw);

            if (url.protocol !== "https:") return null;
            if (!url.hostname || url.username || url.password) return null;

            return url.href;
        } catch (error) {
            return null;
        }
    }

    function cleanText(value, maxLength) {
        if (typeof value !== "string") return "";

        return value.replace(/\s+/g, " ").trim().slice(0, maxLength);
    }

    function parseDate(value) {
        if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return null;
        }

        const parts = value.split("-").map(Number);
        const date = new Date(
            Date.UTC(parts[0], parts[1] - 1, parts[2], 0, 0, 0)
        );

        if (Number.isNaN(date.getTime())) return null;

        return date.getTime();
    }

    function todayUtc() {
        const now = new Date();

        return Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate()
        );
    }

    /* ---------- eligibility ---------- */

    function isPubliclyVisible(listing) {
        if (!listing || typeof listing !== "object") return false;
        if (listing.status !== STATUS_ACTIVE) return false;

        const start = parseDate(listing.startDate);
        const end = parseDate(listing.endDate);

        if (start === null || end === null) return false;
        if (end < start) return false;

        const today = todayUtc();

        return today >= start && today <= end;
    }

    function normalizeListing(listing) {
        const name = cleanText(listing.advertiserName, 80);
        const title = cleanText(listing.title, 90);
        const description = cleanText(listing.description, 240);
        const category = cleanText(listing.category, 40);
        const badge = cleanText(listing.badge, 24);
        const url = isHttpsUrl(listing.url);
        const image = isHttpsUrl(listing.image);

        if (!name || !title || !description || !url) return null;

        return {
            name,
            title,
            description,
            category,
            badge,
            url,
            image,
            placement: cleanText(listing.placement, 40)
        };
    }

    /* ---------- DOM building (textContent only) ---------- */

    function labelled(text) {
        const label = document.createElement("span");
        label.className = "sponsor-card-label";
        label.textContent = "Sponsored";
        return label;
    }

    function buildCard(listing) {
        const article = document.createElement("article");
        article.className = "sponsor-card";

        if (listing.image) {
            const figure = document.createElement("div");
            figure.className = "sponsor-card-media";

            const img = document.createElement("img");
            img.src = listing.image;
            img.alt = "";
            img.loading = "lazy";
            img.decoding = "async";
            img.width = 480;
            img.height = 270;
            img.referrerPolicy = "no-referrer";

            /* If the advertiser's image fails, drop the media block */
            img.addEventListener("error", () => {
                figure.remove();
            });

            figure.appendChild(img);
            article.appendChild(figure);
        }

        const body = document.createElement("div");
        body.className = "sponsor-card-body";

        const meta = document.createElement("p");
        meta.className = "sponsor-card-meta";
        meta.appendChild(labelled());

        if (listing.category) {
            const category = document.createElement("span");
            category.className = "sponsor-card-category";
            category.textContent = listing.category;
            meta.appendChild(category);
        }

        const title = document.createElement("h3");
        title.className = "sponsor-card-title";

        const link = document.createElement("a");
        link.href = listing.url;
        link.textContent = listing.title;
        link.rel = "sponsored nofollow noopener noreferrer";
        link.target = "_blank";
        link.setAttribute(
            "aria-label",
            listing.title + " (sponsored link, opens in a new tab)"
        );

        title.appendChild(link);

        const description = document.createElement("p");
        description.className = "sponsor-card-description";
        description.textContent = listing.description;

        const advertiser = document.createElement("p");
        advertiser.className = "sponsor-card-advertiser";
        advertiser.textContent = "By " + listing.name;

        if (listing.badge) {
            const badge = document.createElement("span");
            badge.className = "sponsor-card-badge";
            badge.textContent = listing.badge;
            meta.appendChild(badge);
        }

        body.appendChild(meta);
        body.appendChild(title);
        body.appendChild(description);
        body.appendChild(advertiser);

        article.appendChild(body);

        return article;
    }

    function render(container, listings) {
        while (container.firstChild) {
            container.removeChild(container.firstChild);
        }

        /* Reveal the wrapping section only when there is something to show. */
        const section = container.closest("[data-sponsored-section]");

        if (!listings.length) {
            container.hidden = true;
            if (section) section.hidden = true;
            return;
        }

        container.hidden = false;
        if (section) section.hidden = false;

        const grid = document.createElement("div");
        grid.className = "sponsor-grid";

        listings.forEach((listing) => {
            grid.appendChild(buildCard(listing));
        });

        container.appendChild(grid);

        const disclosure = document.createElement("p");
        disclosure.className = "sponsor-disclosure";
        disclosure.textContent =
            "Paid placements. Listings are reviewed and approved manually " +
            "by rEKANS Labs before they appear.";

        container.appendChild(disclosure);
    }

    /* ---------- load ---------- */

    async function load() {
        let data;

        try {
            const response = await fetch(DATA_URL, { cache: "no-cache" });

            if (!response.ok) return;

            data = await response.json();
        } catch (error) {
            /* Silently keep the section hidden if the file is unavailable. */
            return;
        }

        if (!data || !Array.isArray(data.listings)) return;

        const visible = data.listings
            .filter(isPubliclyVisible)
            .map(normalizeListing)
            .filter(Boolean)
            .slice(0, MAX_LISTINGS);

        containers.forEach((container) => {
            const wanted = container.getAttribute("data-sponsored-placement");

            const forContainer = wanted
                ? visible.filter(
                      listing => !listing.placement || listing.placement === wanted
                  )
                : visible;

            render(container, forContainer);
        });
    }

    load();
})();
