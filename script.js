"use strict";

/* =========================================
   rEKANS Labs — MAIN JAVASCRIPT
   ========================================= */


/* FOOTER YEAR */

const currentYear = document.getElementById("current-year");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}


/* SITE ROOT, THEME PREFERENCE, PWA INSTALL AND SERVICE WORKER */

const scriptElement = document.querySelector('script[src*="script.js"]');

const siteRootUrl = scriptElement
    ? new URL(".", scriptElement.src)
    : new URL("./", window.location.href);

const themeStorageKey = "rekans-theme";

function getCurrentTheme() {
    return document.documentElement.dataset.theme === "light"
        ? "light"
        : "dark";
}

function updateThemeControls(theme) {
    const nextTheme = theme === "light" ? "dark" : "light";

    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
        button.setAttribute("aria-label", "Switch to " + nextTheme + " theme");
        button.setAttribute("title", "Switch to " + nextTheme + " theme");
        button.setAttribute(
            "aria-pressed",
            theme === "light" ? "true" : "false"
        );
    });

    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
        meta.setAttribute("content", theme === "light" ? "#F7F4EF" : "#0A0C10");
    });
}

function applyTheme(theme, persist) {
    const safeTheme = theme === "light" ? "light" : "dark";

    document.documentElement.dataset.theme = safeTheme;
    updateThemeControls(safeTheme);

    if (!persist) return;

    try {
        localStorage.setItem(themeStorageKey, safeTheme);
    } catch (error) {
        // The theme still applies for this page view.
    }
}

let savedTheme = null;

try {
    savedTheme = localStorage.getItem(themeStorageKey);
} catch (error) {
    // Storage can be unavailable in private browsing modes.
}

if (savedTheme === "light" || savedTheme === "dark") {
    document.documentElement.dataset.theme = savedTheme;
}

updateThemeControls(getCurrentTheme());

document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
        applyTheme(getCurrentTheme() === "light" ? "dark" : "light", true);
    });
});

/* PWA INSTALL PROMPT */

const installButtons = document.querySelectorAll("[data-install-app]");

let deferredInstallPrompt = null;

function setInstallButtonsVisible(visible) {
    installButtons.forEach((button) => {
        button.hidden = !visible;
    });
}

if (
    window.matchMedia &&
    window.matchMedia("(display-mode: standalone)").matches
) {
    setInstallButtonsVisible(false);
}

window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    setInstallButtonsVisible(true);
});

installButtons.forEach((button) => {
    button.addEventListener("click", async () => {
        if (!deferredInstallPrompt) {
            window.location.href = new URL(
                "faq.html#install",
                siteRootUrl
            ).href;
            return;
        }

        deferredInstallPrompt.prompt();

        try {
            await deferredInstallPrompt.userChoice;
        } catch (error) {
            // The browser may dismiss the prompt without a choice.
        }

        deferredInstallPrompt = null;
        setInstallButtonsVisible(false);
    });
});

window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    setInstallButtonsVisible(false);
});

/* SERVICE WORKER FOR OFFLINE SUPPORT */

const serviceWorkerSupported =
    "serviceWorker" in navigator &&
    (window.location.protocol === "https:" ||
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1");

if (serviceWorkerSupported) {
    window.addEventListener("load", () => {
        navigator.serviceWorker
            .register(new URL("sw.js", siteRootUrl), {
                scope: siteRootUrl.pathname
            })
            .catch((error) => {
                console.warn("rEKANS Labs service worker:", error);
            });
    });
}


/* DAILY ROTATING VISITOR WELCOME SCREEN */

const welcomeScreen = document.getElementById("welcome-screen");
const welcomeTitle = document.getElementById("welcome-title");
const welcomeMessage = document.getElementById("welcome-message");
const welcomeButton = document.getElementById("welcome-continue");

let previouslyFocusedElement = null;

function getWelcomeFocusableElements() {
    if (!welcomeScreen || typeof welcomeScreen.querySelectorAll !== "function") {
        return [];
    }

    return Array.from(
        welcomeScreen.querySelectorAll(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
    );
}

function closeWelcome() {
    if (!welcomeScreen) return;

    welcomeScreen.hidden = true;
    document.body.classList.remove("welcome-active");

    if (
        previouslyFocusedElement &&
        typeof previouslyFocusedElement.focus === "function"
    ) {
        previouslyFocusedElement.focus();
        previouslyFocusedElement = null;
    }
}

function trapWelcomeFocus(event) {
    if (!welcomeScreen || welcomeScreen.hidden || event.key !== "Tab") return;

    const focusable = getWelcomeFocusableElements();

    if (!focusable.length) {
        event.preventDefault();
        if (welcomeButton) welcomeButton.focus();
        return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    const inside = focusable.includes(active) || active === welcomeScreen;

    if (event.shiftKey && (!inside || active === first)) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && (!inside || active === last)) {
        event.preventDefault();
        first.focus();
    }
}

const welcomeDateKey = "rekansLabsWelcomeDate";

const dailyWelcomes = [
    {
        title: "Welcome to rEKANS Labs!",
        message: "Explore digital creations from rEKANS and independent creators."
    },
    {
        title: "Discover Something New!",
        message: "Your next digital discovery could be waiting here."
    },
    {
        title: "Ideas Become Creations!",
        message: "Explore apps, software and useful digital products."
    },
    {
        title: "Welcome, Explorer!",
        message: "Discover digital products from different creators."
    },
    {
        title: "Create. Share. Discover.",
        message: "A place where digital creations can be explored and shared."
    },
    {
        title: "Technology Meets Creativity!",
        message: "Explore what developers and creators are building."
    },
    {
        title: "Your Digital Discovery Starts Here!",
        message: "Find useful digital products and interesting creations."
    },
    {
        title: "Keep Exploring!",
        message: "There is always something new to discover."
    },
    {
        title: "Welcome Back!",
        message: "Explore the latest creations featured on rEKANS Labs."
    },
    {
        title: "Discover Digital Possibilities!",
        message: "Explore products, tools and creations from independent developers."
    },
    {
        title: "A Place for Digital Creations!",
        message: "Discover ideas developed by creators."
    },
    {
        title: "Think. Build. Share.",
        message: "Every great digital product starts with an idea."
    },
    {
        title: "Explore New Creations!",
        message: "Find something useful, creative or interesting today."
    },
    {
        title: "Your Curiosity Matters!",
        message: "Explore digital products and discover new possibilities."
    },
    {
        title: "Welcome to Our Digital Space!",
        message: "Discover creations from rEKANS and the creator community."
    },
    {
        title: "Build Something Amazing!",
        message: "Every creation has a story and an idea behind it."
    },
    {
        title: "Digital Creativity Lives Here!",
        message: "Explore applications, software and other digital products."
    },
    {
        title: "Discover. Explore. Create.",
        message: "Find digital creations worth exploring."
    },
    {
        title: "New Ideas, New Possibilities!",
        message: "Explore the work of independent digital creators."
    },
    {
        title: "Thanks for Visiting!",
        message: "We appreciate your visit to rEKANS Labs."
    }
];


function getLocalDateKey() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function hasSeenWelcomeToday(today) {
    const savedDates = [];

    try {
        savedDates.push(localStorage.getItem(welcomeDateKey));
    } catch (error) {
        // Continue with cookie fallback.
    }

    try {
        const prefix = welcomeDateKey + "=";

        const cookie = document.cookie
            .split("; ")
            .find((item) => item.startsWith(prefix));

        if (cookie) {
            savedDates.push(
                decodeURIComponent(cookie.slice(prefix.length))
            );
        }
    } catch (error) {
        // Ignore unavailable or invalid cookies.
    }

    return savedDates.includes(today);
}


function saveWelcomeDate(today) {
    try {
        localStorage.setItem(welcomeDateKey, today);
    } catch (error) {
        // Cookie fallback below.
    }

    try {
        document.cookie =
            welcomeDateKey + "=" + encodeURIComponent(today) +
            "; max-age=31536000; path=/; SameSite=Lax";
    } catch (error) {
        // The welcome screen can still work without cookies.
    }
}


if (welcomeScreen && welcomeTitle && welcomeMessage && welcomeButton) {
    const today = getLocalDateKey();

    if (!hasSeenWelcomeToday(today)) {
        const now = new Date();

        const dayNumber = Math.floor(
            Date.UTC(
                now.getFullYear(),
                now.getMonth(),
                now.getDate()
            ) / 86400000
        );

        const messageIndex = dayNumber % dailyWelcomes.length;
        const welcome = dailyWelcomes[messageIndex];

        welcomeTitle.textContent = welcome.title;
        welcomeMessage.textContent = welcome.message;
        welcomeButton.textContent = "Start Exploring";

        previouslyFocusedElement = document.activeElement;
        welcomeScreen.hidden = false;
        document.body.classList.add("welcome-active");
        welcomeButton.focus();

        saveWelcomeDate(today);
    }
}


if (welcomeScreen && welcomeButton) {
    welcomeButton.addEventListener("click", closeWelcome);

    document.addEventListener("keydown", (event) => {
        if (!welcomeScreen || welcomeScreen.hidden) return;

        if (event.key === "Escape") {
            closeWelcome();
            return;
        }

        trapWelcomeFocus(event);
    });
}


/* MOBILE NAVIGATION MENU */

const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("site-navigation");
const siteHeader = menuToggle
    ? menuToggle.closest(".header")
    : null;

function closeNavigation() {
    if (!menuToggle || !navigation) return;

    navigation.classList.remove("is-open");
    menuToggle.classList.remove("is-active");

    if (siteHeader) {
        siteHeader.classList.remove("menu-open");
    }

    document.body.classList.remove("menu-open");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
}

if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
        const isOpen = !navigation.classList.contains("is-open");

        if (isOpen) {
            navigation.classList.add("is-open");
            menuToggle.classList.add("is-active");

            if (siteHeader) {
                siteHeader.classList.add("menu-open");
            }

            document.body.classList.add("menu-open");

            const firstLink = navigation.querySelector("a");
            if (firstLink) firstLink.focus();
        } else {
            closeNavigation();
        }

        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );
    });

    navigation.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeNavigation);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeNavigation();
        }
    });
}


/* LIVE PRODUCT SEARCH */

const searchForm = document.getElementById("site-search-form");
const searchInput = document.getElementById("site-search");
const clearButton = document.getElementById("clear-search");
const searchStatus = document.getElementById("search-status");
const noResults = document.getElementById("no-results");


function updateFilterSummary(totalMatches) {
    const summary = document.getElementById("filter-summary");
    const summaryText = document.getElementById("filter-summary-text");

    if (!summary || !summaryText || !searchInput) return;

    const filterInfo = typeof window.getAppFilters === "function"
        ? window.getAppFilters()
        : null;

    const rawQuery = searchInput.value.trim();
    const categoryLabel = filterInfo ? filterInfo.categoryLabel : "All Apps";
    const hasCategory = categoryLabel && categoryLabel !== "All Apps";
    const hasFilters = rawQuery !== "" || hasCategory;

    summary.hidden = !hasFilters;

    if (!hasFilters) {
        summaryText.textContent = "";
        return;
    }

    const parts = [];

    if (rawQuery) {
        parts.push("Search: “" + rawQuery + "”");
    }

    if (hasCategory) {
        parts.push("Category: " + categoryLabel);
    }

    summaryText.textContent =
        parts.join(" · ") +
        " — " +
        totalMatches +
        " result" +
        (totalMatches === 1 ? "" : "s");
}


function filterCatalog() {
    if (!searchInput || !searchStatus || !noResults) return;

    const query = searchInput.value.trim().toLowerCase();
    let appMatches = 0;

    if (typeof window.filterAppCards === "function") {
        appMatches = window.filterAppCards(query);
    }

    const cards = document.querySelectorAll("#tools-container .catalog-card");
    let toolMatches = 0;

    cards.forEach((card) => {
        const matches = card.textContent.toLowerCase().includes(query);

        card.hidden = query !== "" && !matches;

        if (matches) {
            toolMatches++;
        }
    });

    const totalMatches = appMatches + toolMatches;

    updateFilterSummary(totalMatches);

    if (query === "") {
        searchStatus.textContent = "";
        noResults.hidden = true;
        return;
    }

    searchStatus.textContent =
        `${totalMatches} result${totalMatches === 1 ? "" : "s"} found.`;

    noResults.hidden = totalMatches !== 0;
}


if (searchInput) {
    searchInput.addEventListener("input", filterCatalog);
}


if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        filterCatalog();
    });
}


if (clearButton && searchInput) {
    clearButton.addEventListener("click", () => {
        searchInput.value = "";

        filterCatalog();

        searchInput.focus();
    });
}


const clearFiltersButton = document.getElementById("clear-filters");

if (clearFiltersButton && searchInput) {
    clearFiltersButton.addEventListener("click", () => {
        searchInput.value = "";

        if (typeof window.resetAppFilters === "function") {
            window.resetAppFilters();
        }

        filterCatalog();

        searchInput.focus();
    });
}


/* LIVE SEARCH RESULTS UNDER THE BAR */

(() => {
    const list = document.getElementById("search-suggestions");

    if (!searchInput || !list) return;

    const MAX_RESULTS = 6;

    let apps = null;
    let loadingApps = false;
    let loadStarted = false;
    let activeIndex = -1;
    let renderToken = 0;

    function safeLink(value) {
        const raw = String(value || "").trim();

        if (!raw) return "";
        if (/[a-z]+:\/\//i.test(raw)) return "";
        if (raw.startsWith("/") || raw.includes("..")) return "";

        return /\.html?$/i.test(raw) ? raw : "";
    }

    function fromCatalogueApp(app) {
        return {
            name: String(app.name || ""),
            description: String(app.description || ""),
            category: String(app.category || ""),
            platform: String(app.platform || "Android"),
            fileSize: String(app.fileSize || ""),
            href: safeLink(app.details)
        };
    }

    function fromNormalizedApp(app) {
        return {
            name: String(app.name || ""),
            description: String(app.description || ""),
            category: String(app.category || ""),
            platform: String(app.platform || "Android"),
            fileSize: String(app.fileSize || ""),
            href: safeLink(app.detailsUrl)
        };
    }

    async function ensureApps() {
        if (apps) return apps;

        if (typeof window.getSearchableApps === "function") {
            const ready = window.getSearchableApps();

            if (ready && ready.length) {
                apps = ready.map(fromNormalizedApp);
            }
        }

        if (apps && apps.length) return apps;

        if (loadStarted) return apps || [];

        loadStarted = true;
        loadingApps = true;

        try {
            const response = await fetch("apps/apps.json", {
                cache: "no-cache"
            });

            if (response.ok) {
                const data = await response.json();
                const raw = data && Array.isArray(data.apps) ? data.apps : [];

                apps = raw.map(fromCatalogueApp).filter(
                    app => app.name && app.href
                );
            } else {
                apps = [];
            }
        } catch (error) {
            apps = [];
        } finally {
            loadingApps = false;
        }

        return apps;
    }

    function score(app, query) {
        const name = app.name.toLowerCase();

        if (name === query) return 4;
        if (name.startsWith(query)) return 3;
        if (name.includes(query)) return 2;

        if (app.category.toLowerCase().includes(query)) return 1;

        if (
            app.description.toLowerCase().includes(query) ||
            app.platform.toLowerCase().includes(query)
        ) {
            return 0.5;
        }

        return 0;
    }

    function closeList() {
        list.hidden = true;
        list.replaceChildren();
        list.removeAttribute("data-query");
        list._options = [];
        activeIndex = -1;
        searchInput.setAttribute("aria-expanded", "false");
        searchInput.removeAttribute("aria-activedescendant");
    }

    function setActive(nextIndex, options) {
        activeIndex = nextIndex;

        options.forEach((option, index) => {
            const isActive = index === activeIndex;
            option.classList.toggle("is-active", isActive);

            if (isActive) {
                searchInput.setAttribute("aria-activedescendant", option.id);

                if (typeof option.scrollIntoView === "function") {
                    option.scrollIntoView({ block: "nearest" });
                }
            }
        });

        if (activeIndex === -1) {
            searchInput.removeAttribute("aria-activedescendant");
        }
    }

    function render(matches, query) {
        list.replaceChildren();

        if (!matches.length) {
            closeList();
            return;
        }

        const options = [];

        matches.forEach((app, index) => {
            const link = document.createElement("a");
            link.className = "search-suggestion";
            link.id = "search-suggestion-" + index;
            link.href = app.href;
            link.setAttribute("role", "option");
            link.setAttribute("aria-selected", "false");

            const body = document.createElement("span");
            body.className = "search-suggestion-body";

            const name = document.createElement("span");
            name.className = "search-suggestion-name";
            name.textContent = app.name;

            const meta = document.createElement("span");
            meta.className = "search-suggestion-meta";
            meta.textContent = [app.category, app.platform, app.fileSize]
                .filter(Boolean)
                .join(" · ");

            body.appendChild(name);
            body.appendChild(meta);

            const arrow = document.createElement("span");
            arrow.className = "search-suggestion-arrow";
            arrow.setAttribute("aria-hidden", "true");
            arrow.textContent = "→";

            link.appendChild(body);
            link.appendChild(arrow);

            link.addEventListener("mouseenter", () => {
                setActive(index, options);
            });

            list.appendChild(link);
            options.push(link);
        });

        list.hidden = false;
        list.setAttribute("data-query", query);
        searchInput.setAttribute("aria-expanded", "true");
        activeIndex = -1;
        searchInput.removeAttribute("aria-activedescendant");

        list._options = options;
    }

    async function update() {
        const query = searchInput.value.trim().toLowerCase();

        if (query === "") {
            closeList();
            return;
        }

        const token = ++renderToken;
        const catalogue = await ensureApps();

        if (token !== renderToken) return;

        if (!catalogue.length) {
            if (loadingApps) return;
            closeList();
            return;
        }

        const matches = catalogue
            .map(app => ({ app, rank: score(app, query) }))
            .filter(entry => entry.rank > 0)
            .sort((a, b) => b.rank - a.rank)
            .slice(0, MAX_RESULTS)
            .map(entry => entry.app);

        if (token !== renderToken) return;

        render(matches, query);
    }

    searchInput.addEventListener("input", update);
    searchInput.addEventListener("focus", () => {
        if (searchInput.value.trim() !== "") update();
    });

    searchInput.addEventListener("keydown", (event) => {
        const options = list._options || [];

        if (event.key === "Escape") {
            closeList();
            return;
        }

        if (list.hidden || !options.length) {
            return;
        }

        if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((activeIndex + 1) % options.length, options);
            return;
        }

        if (event.key === "ArrowUp") {
            event.preventDefault();
            const next = activeIndex <= 0 ? options.length - 1 : activeIndex - 1;
            setActive(next, options);
            return;
        }

        if (event.key === "Enter" && activeIndex >= 0 && options[activeIndex]) {
            event.preventDefault();
            window.location.href = options[activeIndex].href;
        }
    });

    document.addEventListener("click", (event) => {
        if (event.target === searchInput) return;
        if (list.contains(event.target)) return;

        closeList();
    });

    if (clearButton) {
        clearButton.addEventListener("click", closeList);
    }
})();


/* ACTIVE NAVIGATION SECTION */

const navigationLinks = document.querySelectorAll(".navigation a");

/* Includes the new Submit section. */
const sections = document.querySelectorAll(
    "#home, #apps, #guides, #tools, #submit, #feedback, #faq, #about"
);


if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                navigationLinks.forEach((link) => {
                    const isActive =
                        link.getAttribute("href") ===
                        `#${entry.target.id}`;

                    if (isActive) {
                        link.setAttribute("aria-current", "location");
                    } else {
                        link.removeAttribute("aria-current");
                    }
                });
            });
        },
        {
            rootMargin: "-30% 0px -60% 0px"
        }
    );

    sections.forEach((section) => {
        observer.observe(section);
    });
}


/* VISITOR LOCAL CLOCK */

(() => {
    const clockElement = document.getElementById("kenya-clock");
    const dateElement = document.getElementById("kenya-date");

    if (!clockElement || !dateElement) return;

    function updateLocalClock() {
        const now = new Date();

        clockElement.textContent =
            new Intl.DateTimeFormat(undefined, {
                hour: "2-digit",
                minute: "2-digit",
                hourCycle: "h23"
            }).format(now);

        dateElement.textContent =
            new Intl.DateTimeFormat(undefined, {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric"
            }).format(now);
    }

    updateLocalClock();

    setInterval(updateLocalClock, 1000);
})();

/* REKANS FEEDBACK FEATURE V1 */

const feedbackForm = document.getElementById("feedback-form");

if (feedbackForm) {
    feedbackForm.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!feedbackForm.reportValidity()) return;

        const formData = new FormData(feedbackForm);

        const name = String(formData.get("name") || "").trim();
        const rating = String(formData.get("rating") || "");
        const category = String(formData.get("category") || "");
        const message = String(formData.get("message") || "").trim();

        const subject = "Website Feedback - rEKANS Labs";

        const body = [
            "Hello rEKANS,",
            "",
            "I would like to share feedback about rEKANS Labs.",
            "",
            "Name: " + (name || "Not provided"),
            "Rating: " + rating,
            "Category: " + category,
            "",
            "Feedback:",
            message,
            "",
            "Thank you."
        ].join("\n");

        const recipient = "amisiklvn@gmail.com";

        const query =
            "to=" + encodeURIComponent(recipient) +
            "&subject=" + encodeURIComponent(subject) +
            "&body=" + encodeURIComponent(body);

        const gmailIntent =
            "intent://compose?" + query +
            "#Intent;scheme=mailto;package=com.google.android.gm;end";

        const gmailWeb =
            "https://mail.google.com/mail/?view=cm&fs=1&" + query;

        const status = document.getElementById("feedback-status");

        if (status) {
            status.textContent =
                "Opening Gmail. If it does not open, use the fallback link below.";

            const fallback = document.createElement("a");
            fallback.href = gmailWeb;
            fallback.textContent = "Open Gmail in your browser";
            fallback.target = "_blank";
            fallback.rel = "noopener noreferrer";

            status.appendChild(document.createTextNode(" "));
            status.appendChild(fallback);
        }

        try {
            sessionStorage.setItem("rekans_feedback_waiting", "yes");
        } catch (error) {
            console.warn("Feedback session storage unavailable.");
        }
    });
}


/* REKANS FEEDBACK RESET AFTER GMAIL RETURN */

function resetFeedbackAfterGmailReturn() {
    let waiting = false;

    try {
        waiting = sessionStorage.getItem("rekans_feedback_waiting") === "yes";
    } catch (error) {
        return;
    }

    if (!waiting || document.visibilityState !== "visible") return;

    try {
        sessionStorage.removeItem("rekans_feedback_waiting");
    } catch (error) {
        console.warn("Could not clear feedback session flag:", error);
    }

    const status = document.getElementById("feedback-status");

    if (status) {
        status.textContent =
            "Welcome back. Your feedback entries have been preserved. Check your email app to confirm whether you sent the message.";
    }
}

document.addEventListener(
    "visibilitychange",
    resetFeedbackAfterGmailReturn
);

window.addEventListener(
    "pageshow",
    resetFeedbackAfterGmailReturn
);



/* REKANS APP CATALOGUE SYSTEM V3 - HORIZONTAL BROWSER */

(() => {
    const container = document.getElementById("apps-container");
    const statusText = document.getElementById("apps-status-text");
    const categoryBar = document.getElementById("app-categories");
    const previousButton = document.getElementById("apps-prev");
    const nextButton = document.getElementById("apps-next");

    if (!container) return;

    const cataloguePath = "apps/apps.json";
    const safeSegment = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
    const reducedMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const state = {
        category: "all",
        query: "",
        visible: 0,
        entries: [],
        categories: [{ id: "all", label: "All Apps", match: () => true }]
    };

    const initialParams = new URLSearchParams(window.location.search);
    const initialQuery = (initialParams.get("q") || "").trim();
    const initialCategory = (initialParams.get("category") || "all").trim();

    state.category = initialCategory || "all";
    state.query = initialQuery;

    if (searchInput && initialQuery) {
        searchInput.value = initialQuery;
    }

    function syncCatalogUrl() {
        if (
            !window.history ||
            typeof window.history.replaceState !== "function"
        ) {
            return;
        }

        const url = new URL(window.location.href);
        const visibleQuery = searchInput
            ? searchInput.value.trim()
            : state.query;

        if (visibleQuery) {
            url.searchParams.set("q", visibleQuery);
        } else {
            url.searchParams.delete("q");
        }

        if (state.category && state.category !== "all") {
            url.searchParams.set("category", state.category);
        } else {
            url.searchParams.delete("category");
        }

        window.history.replaceState(
            null,
            "",
            url.pathname + url.search + url.hash
        );
    }

    function setStatus(message) {
        if (statusText) statusText.textContent = message;
    }

    function cleanString(value, maxLength) {
        if (typeof value !== "string") return null;

        const trimmed = value.trim();

        if (!trimmed || trimmed.length > maxLength) return null;

        return trimmed;
    }

    function safeLocalPath(value, extensions) {
        if (typeof value !== "string") return null;

        const path = value.trim();
        const segments = path.split("/");

        if (
            segments.length < 2 ||
            segments[0] !== "apps" ||
            path.includes("\\") ||
            path.includes("?") ||
            path.includes("#") ||
            path.includes("%") ||
            path.includes("..") ||
            segments.slice(1).some(part => !safeSegment.test(part)) ||
            !extensions.some(extension => path.toLowerCase().endsWith(extension))
        ) {
            return null;
        }

        return path;
    }

    function safeHttpsUrl(value) {
        if (typeof value !== "string") return null;

        const raw = value.trim();

        if (!raw || !/^https:\/\//i.test(raw) || /[\s<>"']/.test(raw)) {
            return null;
        }

        try {
            const parsed = new URL(raw);

            if (
                parsed.protocol !== "https:" ||
                !parsed.hostname ||
                parsed.username ||
                parsed.password
            ) {
                return null;
            }

            return parsed.href;
        } catch (error) {
            return null;
        }
    }

    function safeResourceUrl(value, extensions) {
        return safeLocalPath(value, extensions) || safeHttpsUrl(value);
    }

    function createTextElement(tag, className, value) {
        const element = document.createElement(tag);

        if (className) element.className = className;

        element.textContent = String(value);

        return element;
    }

    function createIconPlaceholder(name) {
        const placeholder = createTextElement(
            "span",
            "app-card-icon app-card-icon-placeholder",
            name.charAt(0).toUpperCase()
        );

        placeholder.setAttribute("aria-hidden", "true");

        return placeholder;
    }

    function createEmptyState(title, message) {
        const panel = document.createElement("div");
        panel.className = "empty-state";
        panel.setAttribute("role", "status");

        const icon = createTextElement("span", "empty-state-icon", "✦");
        icon.setAttribute("aria-hidden", "true");

        panel.appendChild(icon);
        panel.appendChild(createTextElement("h3", "", title));
        panel.appendChild(createTextElement("p", "", message));

        return panel;
    }

    function normalizeApp(app) {
        if (!app || typeof app !== "object") return null;

        const name = cleanString(app.name, 120);
        const version = cleanString(app.version, 40);
        const description = cleanString(app.description, 500);
        const fileSize = cleanString(app.fileSize, 40);
        const platform = cleanString(app.platform || "Android", 40) || "Android";
        const category = cleanString(app.category, 60);

        if (!name || !version || !description || !fileSize) return null;

        const apkUrl = safeResourceUrl(app.apk, [".apk"]);
        const detailsUrl = safeResourceUrl(app.details, [".html", ".htm"]);
        const iconUrl = safeResourceUrl(
            app.icon,
            [".png", ".webp", ".jpg", ".jpeg", ".svg"]
        );

        if (!apkUrl || !detailsUrl) return null;

        return {
            name,
            version,
            description,
            fileSize,
            platform,
            category,
            /* "plain" = icon artwork already has a transparent background. */
            iconStyle: app.iconStyle === "plain" ? "plain" : "tile",
            apkUrl,
            detailsUrl,
            iconUrl
        };
    }

    function createAppCard(info) {
        const card = document.createElement("article");
        card.className = "catalog-card app-catalog-card";

        const header = document.createElement("div");
        header.className = "app-card-header";

        if (info.iconUrl) {
            const icon = document.createElement("img");
            icon.className = info.iconStyle === "plain"
                ? "app-card-icon app-card-icon--plain"
                : "app-card-icon";
            icon.src = info.iconUrl;
            icon.alt = info.name + " icon";
            icon.loading = "lazy";
            icon.width = 72;
            icon.height = 72;
            icon.addEventListener("error", () => {
                icon.replaceWith(createIconPlaceholder(info.name));
            }, { once: true });
            header.appendChild(icon);
        } else {
            header.appendChild(createIconPlaceholder(info.name));
        }

        const heading = document.createElement("div");
        heading.className = "app-card-heading";
        heading.appendChild(createTextElement("h3", "", info.name));
        heading.appendChild(
            createTextElement("p", "app-card-version", "Version " + info.version)
        );

        header.appendChild(heading);
        card.appendChild(header);

        card.appendChild(
            createTextElement("p", "app-card-description", info.description)
        );
        card.appendChild(
            createTextElement("p", "app-card-metadata", info.platform + " · " + info.fileSize)
        );

        const actions = document.createElement("div");
        actions.className = "app-card-actions";

        const details = document.createElement("a");
        details.className = "app-download-button app-details-button";
        details.href = info.detailsUrl;
        details.textContent = "View details";
        details.setAttribute("aria-label", "View details for " + info.name);
        details.rel = "noopener noreferrer";
        actions.appendChild(details);

        const download = document.createElement("a");
        download.className = "app-download-button";
        download.href = info.apkUrl;
        download.download = "";
        download.textContent = "Download APK";
        download.setAttribute("aria-label", "Download " + info.name + " APK");
        download.rel = "noopener noreferrer";
        actions.appendChild(download);

        card.appendChild(actions);

        return card;
    }

    function slug(value) {
        const result = String(value)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");

        return result || "other";
    }

    function buildCategories(entries) {
        const categories = [{
            id: "all",
            label: "All Apps",
            match: () => true
        }];
        const seen = new Set(["all"]);

        function addCategory(id, label, match) {
            if (!id || seen.has(id)) return;

            const hasMatch = entries.some(entry => match(entry.app));

            if (!hasMatch) return;

            seen.add(id);
            categories.push({ id, label, match });
        }

        entries.forEach(({ app }) => {
            if (app.platform) {
                addCategory(
                    "platform-" + slug(app.platform),
                    app.platform + " Apps",
                    item => item.platform === app.platform
                );
            }

            if (app.category) {
                addCategory(
                    "category-" + slug(app.category),
                    app.category,
                    item => item.category === app.category
                );
            }
        });

        return categories;
    }

    function renderCategories() {
        if (!categoryBar) return;

        const buttons = state.categories.map((category) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "app-category-button";
            button.textContent = category.label;
            button.setAttribute(
                "aria-pressed",
                category.id === state.category ? "true" : "false"
            );

            button.addEventListener("click", () => {
                state.category = category.id;
                container.scrollLeft = 0;
                renderCategories();
                filterCatalog();
                updateControls();
            });

            return button;
        });

        categoryBar.replaceChildren(...buttons);
        categoryBar.hidden = buttons.length <= 1;
    }

    function updateControls() {
        if (!previousButton || !nextButton) return;

        const scrollWidth = container.scrollWidth || 0;
        const clientWidth = container.clientWidth || 0;
        const maxScroll = Math.max(0, scrollWidth - clientWidth);
        const left = container.scrollLeft || 0;

        previousButton.disabled = maxScroll <= 1 || left <= 1;
        nextButton.disabled = maxScroll <= 1 || left >= maxScroll - 1;
    }

    function scrollByPage(direction) {
        const width = container.clientWidth || 280;
        const distance = Math.max(240, width * 0.8) * direction;
        const behavior = reducedMotion ? "auto" : "smooth";

        if (typeof container.scrollBy === "function") {
            container.scrollBy({ left: distance, behavior });
        } else {
            container.scrollLeft = (container.scrollLeft || 0) + distance;
        }

        updateControls();
    }

    function updateVisibility(query) {
        state.query = String(query || "").toLowerCase().trim();

        const activeCategory = state.categories.find(
            category => category.id === state.category
        ) || state.categories[0];

        let visible = 0;

        state.entries.forEach(({ card, app }) => {
            const categoryMatch = !activeCategory || activeCategory.match(app);
            const searchMatch =
                state.query === "" ||
                card.textContent.toLowerCase().includes(state.query);

            card.hidden = !(categoryMatch && searchMatch);

            if (!card.hidden) visible++;
        });

        state.visible = visible;
        syncCatalogUrl();
        updateControls();
        return visible;
    }

    function setupInteractions() {
        if (previousButton) {
            previousButton.addEventListener("click", () => scrollByPage(-1));
        }

        if (nextButton) {
            nextButton.addEventListener("click", () => scrollByPage(1));
        }

        container.addEventListener("scroll", updateControls, { passive: true });

        if (typeof window.addEventListener === "function") {
            window.addEventListener("resize", updateControls);
        }

        container.addEventListener("keydown", (event) => {
            if (event.key === "ArrowRight") {
                event.preventDefault();
                scrollByPage(1);
            } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                scrollByPage(-1);
            } else if (event.key === "Home") {
                event.preventDefault();
                container.scrollLeft = 0;
                updateControls();
            } else if (event.key === "End") {
                event.preventDefault();
                container.scrollLeft = container.scrollWidth || 0;
                updateControls();
            }
        });
    }

    window.filterAppCards = updateVisibility;

    window.getSearchableApps = () =>
        state.entries.map(({ app }) => app);

    window.getAppFilters = () => {
        const activeCategory = state.categories.find(
            (category) => category.id === state.category
        ) || state.categories[0];

        return {
            query: state.query,
            categoryId: state.category,
            categoryLabel: activeCategory ? activeCategory.label : "All Apps",
            visible: state.visible
        };
    };

    window.resetAppFilters = () => {
        state.category = "all";
        renderCategories();
        updateVisibility(searchInput ? searchInput.value : "");
    };

    function applyFiltersFromUrl() {
        const params = new URLSearchParams(window.location.search);
        const nextQuery = (params.get("q") || "").trim();
        let nextCategory = (params.get("category") || "all").trim() || "all";

        if (
            !state.categories.some(
                (category) => category.id === nextCategory
            )
        ) {
            nextCategory = "all";
        }

        state.category = nextCategory;

        if (searchInput) {
            searchInput.value = nextQuery;
        }

        renderCategories();
        filterCatalog();
    }

    window.addEventListener("popstate", applyFiltersFromUrl);

    async function loadApps() {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);

        setStatus("Loading apps...");

        try {
            const response = await fetch(cataloguePath, {
                cache: "no-cache",
                signal: controller.signal
            });

            if (!response.ok) {
                throw new Error("Catalogue request failed: " + response.status);
            }

            const catalogue = await response.json();

            if (!catalogue || !Array.isArray(catalogue.apps)) {
                throw new Error("Invalid app catalogue format.");
            }

            const entries = catalogue.apps
                .map((app) => {
                    const info = normalizeApp(app);
                    return info ? { app: info, card: createAppCard(info) } : null;
                })
                .filter(entry => entry && entry.card);

            state.entries = entries;
            state.categories = buildCategories(entries);

            if (!state.categories.some(category => category.id === state.category)) {
                state.category = "all";
            }

            container.replaceChildren(...entries.map(entry => entry.card));
            renderCategories();

            if (entries.length === 0) {
                const panel = createEmptyState(
                    "No apps available yet",
                    "New creations will appear here when they are published."
                );
                panel.classList.add("app-carousel-state");
                container.replaceChildren(panel);

                if (categoryBar) categoryBar.hidden = true;

                setStatus("No apps available");
            } else {
                setStatus(
                    entries.length +
                    (entries.length === 1 ? " app available" : " apps available")
                );
            }

            if (typeof filterCatalog === "function") {
                filterCatalog();
            }

            updateControls();

        } catch (error) {
            console.error("rEKANS Labs app catalogue:", error);

            state.entries = [];
            state.categories = [{
                id: "all",
                label: "All Apps",
                match: () => true
            }];

            const panel = createEmptyState(
                "App listings unavailable",
                "We could not load apps/apps.json. Check your connection and try again."
            );
            panel.setAttribute("role", "alert");
            panel.classList.add("app-carousel-state");

            const retry = document.createElement("button");
            retry.type = "button";
            retry.className = "hero-button";
            retry.textContent = "Try again";
            retry.addEventListener("click", () => {
                panel.replaceChildren();
                loadApps();
            });

            panel.appendChild(retry);
            container.replaceChildren(panel);

            if (categoryBar) categoryBar.hidden = true;

            setStatus("Could not load apps");

        } finally {
            clearTimeout(timeoutId);
        }
    }

    setupInteractions();
    loadApps();
})();


/* FLOATING BACKGROUND MUSIC CONTROLLER
   Plays a single MP3 on demand. No autoplay. One audio element only.
   Designed so additional songs can be added later via the songs array. */

(function () {
    const button = document.getElementById("music-control");
    if (!button) return; // Only present on homepage

    // Future expansion: add more songs here. Only one is active initially.
    const songs = [
        {
            src: "assets/music/im-god-slowed.mp3",
            label: "Background music"
        }
    ];

    let currentIndex = 0;
    let audio = null;
    let isPlaying = false;
    let hasErrored = false;

    // Restore playback state across internal navigation (sessionStorage)
    const stored = sessionStorage.getItem("rekans-music-state");
    let resumeState = null;
    if (stored) {
        try { resumeState = JSON.parse(stored); } catch (e) {}
    }

    function createAudio() {
        if (audio) return audio;
        const el = new Audio(songs[currentIndex].src);
        el.preload = "metadata"; // do not download the entire 12 MB file upfront
        el.volume = 1.0;

        el.addEventListener("loadedmetadata", () => {
            if (resumeState && audio === el) {
                el.currentTime = resumeState.currentTime || 0;
                if (resumeState.playing) {
                    el.play().catch(() => {});
                }
                resumeState = null; // consumed
            }
        });

        el.addEventListener("error", () => {
            console.warn("rEKANS Labs music failed to load:", el.error);
            hasErrored = true;
            updateIcons(false);
        });

        el.addEventListener("play", () => {
            isPlaying = true;
            updateIcons(true);
            saveState();
        });

        el.addEventListener("pause", () => {
            isPlaying = false;
            updateIcons(false);
            saveState();
        });

        el.addEventListener("ended", () => {
            isPlaying = false;
            updateIcons(false);
            saveState();
        });

        audio = el;
        return el;
    }

    function updateIcons(playing) {
        const playIcon = button.querySelector(".music-icon-play");
        const pauseIcon = button.querySelector(".music-icon-pause");
        if (!playIcon || !pauseIcon) return;
        if (playing) {
            playIcon.hidden = true;
            pauseIcon.hidden = false;
            button.setAttribute("aria-label", "Pause background music");
            button.setAttribute("title", "Pause background music");
        } else {
            playIcon.hidden = false;
            pauseIcon.hidden = true;
            button.setAttribute("aria-label", "Play background music");
            button.setAttribute("title", "Play background music");
        }
    }

    function saveState() {
        try {
            sessionStorage.setItem("rekans-music-state", JSON.stringify({
                playing: isPlaying && audio && !audio.paused,
                currentTime: audio ? audio.currentTime : 0,
                songIndex: currentIndex
            }));
        } catch (e) {}
    }

    function play() {
        if (hasErrored) {
            hasErrored = false;
            audio = null;
        }
        const el = createAudio();
        const promise = el.play();
        if (promise) {
            promise.then(() => {
                isPlaying = true;
                updateIcons(true);
                saveState();
            }).catch((error) => {
                console.warn("rEKANS Labs music playback blocked:", error);
                hasErrored = true;
                isPlaying = false;
                updateIcons(false);
            });
        }
    }

    function pause() {
        if (!audio) return;
        audio.pause();
        isPlaying = false;
        updateIcons(false);
        saveState();
    }

    function toggle() {
        if (isPlaying) {
            pause();
        } else {
            play();
        }
    }

    button.addEventListener("click", toggle);
    updateIcons(false);
})();

