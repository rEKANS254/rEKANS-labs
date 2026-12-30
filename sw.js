/* =========================================
   rEKANS Labs — Service Worker
   Offline shell and static asset caching.
   ========================================= */

"use strict";

const CACHE_VERSION = "rekans-labs-v24";
const OFFLINE_URL = "offline.html";

const PRECACHE_URLS = [
    "./",
    "index.html",
    "offline.html",
    "faq.html",
    "changelog.html",
    "privacy.html",
    "terms.html",
    "404.html",
    "manifest.json",
    "style.css?v=45",
    "script.js?v=21",
    "apps/apps.json?v=1.2.1",
    "data/partners.json",
    "advertise.html",
    "advertise.css?v=1",
    "advertise.config.js?v=1",
    "advertise.js?v=1",
    "sponsors.js?v=1",
    "apps/password-generator.html",
    "apps/pk-music-player.html",
    "guides/password-security-android.html",
    "assets/optimized/rekans-labs-logo.webp",
    "assets/icons/icon-192.png",
    "assets/icons/icon-512.png",
    "assets/icons/favicon-32x32.png"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches
            .open(CACHE_VERSION)
            .then((cache) =>
                Promise.allSettled(
                    PRECACHE_URLS.map((url) =>
                        cache.add(new Request(url, { cache: "reload" }))
                    )
                )
            )
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key !== CACHE_VERSION)
                        .map((key) => caches.delete(key))
                )
            )
            .then(() => self.clients.claim())
    );
});

function isCacheableRequest(request) {
    if (request.method !== "GET") return false;

    const url = new URL(request.url);

    if (url.origin !== self.location.origin) return false;
    if (request.headers.has("range")) return false;

    return true;
}

self.addEventListener("fetch", (event) => {
    const request = event.request;

    if (!isCacheableRequest(request)) return;

    const url = new URL(request.url);

    // Never intercept APK downloads.
    if (url.pathname.toLowerCase().endsWith(".apk")) return;

    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    const copy = response.clone();

                    caches
                        .open(CACHE_VERSION)
                        .then((cache) => cache.put(request, copy))
                        .catch(() => {});

                    return response;
                })
                .catch(async () => {
                    const cached = await caches.match(request, {
                        ignoreSearch: true
                    });

                    if (cached) return cached;

                    const offline = await caches.match(OFFLINE_URL);

                    if (offline) {
                        return new Response(await offline.text(), {
                            status: 200,
                            headers: {
                                "Content-Type": "text/html; charset=utf-8",
                                "Cache-Control": "no-store"
                            }
                        });
                    }

                    return new Response(
                        "<h1>Offline</h1><p>Reconnect to load this page.</p>",
                        {
                            status: 503,
                            headers: { "Content-Type": "text/html; charset=utf-8" }
                        }
                    );
                })
        );

        return;
    }

    // Always prefer fresh catalogue data when online; fall back to cache offline.
    if (url.pathname.endsWith("/apps/apps.json")) {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    if (response && response.ok) {
                        const copy = response.clone();

                        caches
                            .open(CACHE_VERSION)
                            .then((cache) => cache.put(request, copy))
                            .catch(() => {});
                    }

                    return response;
                })
                .catch(async () => {
                    const cached = (await caches.match(request)) ||
                        (await caches.match("apps/apps.json?v=1.2.1"));

                    if (cached) return cached;

                    return new Response(JSON.stringify({ apps: [] }), {
                        status: 200,
                        headers: { "Content-Type": "application/json" }
                    });
                })
        );

        return;
    }

    event.respondWith(
        caches.match(request).then((cached) => {
            const networkUpdate = fetch(request)
                .then((response) => {
                    if (response && response.ok) {
                        const copy = response.clone();

                        caches
                            .open(CACHE_VERSION)
                            .then((cache) => cache.put(request, copy))
                            .catch(() => {});
                    }

                    return response;
                })
                .catch(() => cached);

            return cached || networkUpdate;
        })
    );
});
