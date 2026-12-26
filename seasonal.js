/* =========================================
   rEKANS Labs — SEASONAL EVENTS SYSTEM
   Vanilla JavaScript. No external libraries.
   ========================================= */

(function () {
    "use strict";

    // ── Event identifiers ──────────────────────────────────────────
    const EVENT_NEW_YEAR = "new-year";
    const EVENT_NEW_YEAR_EVE = "new-year-eve";
    const EVENT_VALENTINE = "valentine";
    const EVENT_EASTER = "easter";
    const EVENT_HALLOWEEN = "halloween";
    const EVENT_CHRISTMAS = "christmas";
    const EVENT_NONE = "none";

    const ALL_EVENTS = [
        EVENT_NEW_YEAR,
        EVENT_NEW_YEAR_EVE,
        EVENT_VALENTINE,
        EVENT_EASTER,
        EVENT_HALLOWEEN,
        EVENT_CHRISTMAS
    ];

    // ── Modes ──────────────────────────────────────────────────────
    const MODE_AUTOMATIC = "automatic";
    const MODE_MANUAL = "manual";
    const MODE_OFF = "off";

    // ── Storage keys ───────────────────────────────────────────────
    const STORAGE_MODE = "rekans-seasonal-mode";
    const STORAGE_MANUAL_EVENT = "rekans-seasonal-manual-event";
    const STORAGE_OVERRIDE_AUTO = "rekans-seasonal-override-auto";

    // ── DOM elements ───────────────────────────────────────────────
    let htmlEl = null;
    let decorationsEl = null;
    let modeSelectorEl = null;
    let greetingEl = null;

    // ── State ──────────────────────────────────────────────────────
    let currentMode = MODE_AUTOMATIC;
    let manualEvent = EVENT_NONE;
    let overrideAuto = false;
    let activeEvent = EVENT_NONE;
    let dateCheckTimer = null;

    // ── Date utilities ─────────────────────────────────────────────

    function getToday() {
        return new Date();
    }

    function isSameMonthDay(date, month, day) {
        return date.getMonth() + 1 === month && date.getDate() === day;
    }

    function isDateRange(date, startMonth, startDay, endMonth, endDay) {
        const y = date.getFullYear();
        const start = new Date(y, startMonth - 1, startDay);
        const end = new Date(y, endMonth - 1, endDay);
        return date >= start && date <= end;
    }

    /* Calculate Easter Sunday using the Anonymous Gregorian Computus.
       Returns a Date object for the given year. */
    function computeEaster(year) {
        const a = year % 19;
        const b = Math.floor(year / 100);
        const c = year % 100;
        const d = Math.floor(b / 4);
        const e = b % 4;
        const f = Math.floor((b + 8) / 25);
        const g = Math.floor((b - f + 1) / 3);
        const h = (19 * a + b - d - g + 15) % 30;
        const i = Math.floor(c / 4);
        const k = c % 4;
        const l = (32 + 2 * e + 2 * i - h - k) % 7;
        const m = Math.floor((a + 11 * h + 22 * l) / 451);
        const month = Math.floor((h + l - 7 * m + 114) / 31);
        const day = ((h + l - 7 * m + 114) % 31) + 1;
        return new Date(year, month - 1, day);
    }

    function isEasterPeriod(date) {
        const y = date.getFullYear();
        const easter = computeEaster(y);
        const start = new Date(easter.getTime() - 2 * 24 * 60 * 60 * 1000);
        const end = new Date(easter.getTime() + 1 * 24 * 60 * 60 * 1000);
        return date >= start && date <= end;
    }

    // ── Event detection ────────────────────────────────────────────

    function detectAutomaticEvent(date) {
        // Christmas: December 1–30
        if (isDateRange(date, 12, 1, 12, 30)) return EVENT_CHRISTMAS;
        // New Year's Eve: December 31
        if (isSameMonthDay(date, 12, 31)) return EVENT_NEW_YEAR_EVE;
        // New Year's Day: January 1
        if (isSameMonthDay(date, 1, 1)) return EVENT_NEW_YEAR;
        // Halloween: October 31
        if (isSameMonthDay(date, 10, 31)) return EVENT_HALLOWEEN;
        // Valentine's Day: February 14
        if (isSameMonthDay(date, 2, 14)) return EVENT_VALENTINE;
        // Easter period
        if (isEasterPeriod(date)) return EVENT_EASTER;
        return EVENT_NONE;
    }

    function getActiveEvent() {
        if (currentMode === MODE_OFF) return EVENT_NONE;
        if (currentMode === MODE_MANUAL && manualEvent !== EVENT_NONE) {
            return manualEvent;
        }
        if (currentMode === MODE_AUTOMATIC && !overrideAuto) {
            return detectAutomaticEvent(getToday());
        }
        if (currentMode === MODE_AUTOMATIC && overrideAuto && manualEvent !== EVENT_NONE) {
            return manualEvent;
        }
        return EVENT_NONE;
    }

    // ── Storage ────────────────────────────────────────────────────

    function loadPreferences() {
        let mode = MODE_AUTOMATIC;
        let event = EVENT_NONE;
        let override = false;

        try {
            const stored = localStorage.getItem(STORAGE_MODE);
            if (stored === MODE_MANUAL || stored === MODE_OFF || stored === MODE_AUTOMATIC) {
                mode = stored;
            }
        } catch (error) {
            // Storage unavailable; use defaults.
        }

        try {
            const storedEvent = localStorage.getItem(STORAGE_MANUAL_EVENT);
            if (ALL_EVENTS.includes(storedEvent)) {
                event = storedEvent;
            }
        } catch (error) {
            // Ignore.
        }

        try {
            const storedOverride = localStorage.getItem(STORAGE_OVERRIDE_AUTO);
            override = storedOverride === "true";
        } catch (error) {
            // Ignore.
        }

        return { mode, event, override };
    }

    function savePreference(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (error) {
            // Storage unavailable; preference applies for this session only.
        }
    }

    // ── Decoration injection ───────────────────────────────────────

    function clearDecorations() {
        if (!decorationsEl) return;
        decorationsEl.innerHTML = "";
        decorationsEl.hidden = true;

        if (greetingEl) {
            greetingEl.hidden = true;
            greetingEl.textContent = "";
        }

        htmlEl.removeAttribute("data-seasonal-event");
        htmlEl.removeAttribute("data-seasonal-mode");
    }

    function setGreeting(text) {
        if (!greetingEl) return;
        greetingEl.textContent = text;
        greetingEl.hidden = false;
    }

    function createSnowflake() {
        const flake = document.createElement("div");
        flake.className = "snowflake";
        flake.textContent = "❄";
        flake.style.left = Math.random() * 100 + "vw";
        flake.style.animationDuration = (Math.random() * 3 + 2) + "s";
        flake.style.opacity = Math.random();
        flake.style.fontSize = (Math.random() * 10 + 10) + "px";
        flake.style.animationDelay = Math.random() * 5 + "s";
        return flake;
    }

    function startSnow() {
        if (!decorationsEl) return;
        const flakeCount = window.innerWidth < 768 ? 15 : 30;
        for (let i = 0; i < flakeCount; i++) {
            decorationsEl.appendChild(createSnowflake());
        }
    }

    function stopSnow() {
        if (!decorationsEl) return;
        const flakes = decorationsEl.querySelectorAll(".snowflake");
        flakes.forEach((f) => f.remove());
    }

    function createHeart() {
        const heart = document.createElement("div");
        heart.className = "floating-heart";
        heart.textContent = "❤";
        heart.style.left = Math.random() * 100 + "vw";
        heart.style.animationDuration = (Math.random() * 3 + 3) + "s";
        heart.style.opacity = Math.random() * 0.6 + 0.2;
        heart.style.fontSize = (Math.random() * 15 + 15) + "px";
        heart.style.animationDelay = Math.random() * 5 + "s";
        return heart;
    }

    function startHearts() {
        if (!decorationsEl) return;
        const heartCount = window.innerWidth < 768 ? 8 : 15;
        for (let i = 0; i < heartCount; i++) {
            decorationsEl.appendChild(createHeart());
        }
    }

    function stopHearts() {
        if (!decorationsEl) return;
        const hearts = decorationsEl.querySelectorAll(".floating-heart");
        hearts.forEach((h) => h.remove());
    }

    function createPumpkin() {
        const pumpkin = document.createElement("div");
        pumpkin.className = "halloween-pumpkin";
        pumpkin.style.left = Math.random() * 90 + "vw";
        pumpkin.style.animationDuration = (Math.random() * 4 + 4) + "s";
        pumpkin.style.animationDelay = Math.random() * 5 + "s";
        return pumpkin;
    }

    function startPumpkins() {
        if (!decorationsEl) return;
        const count = window.innerWidth < 768 ? 5 : 10;
        for (let i = 0; i < count; i++) {
            decorationsEl.appendChild(createPumpkin());
        }
    }

    function stopPumpkins() {
        if (!decorationsEl) return;
        const pumpkins = decorationsEl.querySelectorAll(".halloween-pumpkin");
        pumpkins.forEach((p) => p.remove());
    }

    function createEgg() {
        const egg = document.createElement("div");
        egg.className = "easter-egg";
        egg.style.left = Math.random() * 90 + "vw";
        egg.style.animationDuration = (Math.random() * 5 + 5) + "s";
        egg.style.animationDelay = Math.random() * 5 + "s";
        return egg;
    }

    function startEggs() {
        if (!decorationsEl) return;
        const count = window.innerWidth < 768 ? 6 : 12;
        for (let i = 0; i < count; i++) {
            decorationsEl.appendChild(createEgg());
        }
    }

    function stopEggs() {
        if (!decorationsEl) return;
        const eggs = decorationsEl.querySelectorAll(".easter-egg");
        eggs.forEach((e) => e.remove());
    }

    function createTree() {
        const tree = document.createElement("div");
        tree.className = "christmas-tree";
        tree.style.left = Math.random() * 90 + "vw";
        tree.style.bottom = "20px";
        tree.style.animationDuration = (Math.random() * 2 + 3) + "s";
        tree.style.animationDelay = Math.random() * 3 + "s";
        return tree;
    }

    function startTrees() {
        if (!decorationsEl) return;
        const count = window.innerWidth < 768 ? 3 : 6;
        for (let i = 0; i < count; i++) {
            decorationsEl.appendChild(createTree());
        }
    }

    function stopTrees() {
        if (!decorationsEl) return;
        const trees = decorationsEl.querySelectorAll(".christmas-tree");
        trees.forEach((t) => t.remove());
    }

    function createGift() {
        const gift = document.createElement("div");
        gift.className = "christmas-gift";
        gift.style.left = Math.random() * 90 + "vw";
        gift.style.bottom = "20px";
        gift.style.animationDuration = (Math.random() * 2 + 4) + "s";
        gift.style.animationDelay = Math.random() * 3 + "s";
        return gift;
    }

    function startGifts() {
        if (!decorationsEl) return;
        const count = window.innerWidth < 768 ? 3 : 6;
        for (let i = 0; i < count; i++) {
            decorationsEl.appendChild(createGift());
        }
    }

    function stopGifts() {
        if (!decorationsEl) return;
        const gifts = decorationsEl.querySelectorAll(".christmas-gift");
        gifts.forEach((g) => g.remove());
    }

    function createSnowman() {
        const snowman = document.createElement("div");
        snowman.className = "christmas-snowman";
        snowman.style.left = Math.random() * 90 + "vw";
        snowman.style.bottom = "20px";
        snowman.style.animationDuration = (Math.random() * 2 + 3) + "s";
        snowman.style.animationDelay = Math.random() * 3 + "s";
        return snowman;
    }

    function startSnowmen() {
        if (!decorationsEl) return;
        const count = window.innerWidth < 768 ? 2 : 4;
        for (let i = 0; i < count; i++) {
            decorationsEl.appendChild(createSnowman());
        }
    }

    function stopSnowmen() {
        if (!decorationsEl) return;
        const snowmen = decorationsEl.querySelectorAll(".christmas-snowman");
        snowmen.forEach((s) => s.remove());
    }

    function createCelebrationParticle() {
        const particle = document.createElement("div");
        particle.className = "celebration-particle";
        particle.style.left = Math.random() * 100 + "vw";
        particle.style.top = Math.random() * 100 + "vh";
        particle.style.animationDuration = (Math.random() * 2 + 1) + "s";
        particle.style.animationDelay = Math.random() * 3 + "s";
        return particle;
    }

    function startCelebrationParticles() {
        if (!decorationsEl) return;
        const count = window.innerWidth < 768 ? 15 : 30;
        for (let i = 0; i < count; i++) {
            decorationsEl.appendChild(createCelebrationParticle());
        }
    }

    function stopCelebrationParticles() {
        if (!decorationsEl) return;
        const particles = decorationsEl.querySelectorAll(".celebration-particle");
        particles.forEach((p) => p.remove());
    }

    // ── Event application ──────────────────────────────────────────

    function applyChristmas() {
        if (!decorationsEl) return;
        decorationsEl.hidden = false;
        htmlEl.setAttribute("data-seasonal-event", EVENT_CHRISTMAS);
        htmlEl.setAttribute("data-seasonal-mode", currentMode);

        // Lights around header
        const lights = document.createElement("div");
        lights.className = "christmas-lights";
        for (let i = 0; i < 20; i++) {
            const bulb = document.createElement("div");
            bulb.className = "light-bulb";
            bulb.style.left = (i * 5) + "%";
            bulb.style.animationDelay = (i * 0.15) + "s";
            lights.appendChild(bulb);
        }
        decorationsEl.appendChild(lights);

        // Santa hat on logo
        const logo = document.querySelector(".header-logo");
        if (logo && !logo.parentElement.querySelector(".santa-hat")) {
            const hat = document.createElement("div");
            hat.className = "santa-hat";
            hat.innerHTML = "<div class=\"hat-brim\"></div><div class=\"hat-body\"><div class=\"hat-pom\"></div></div>";
            logo.parentElement.insertBefore(hat, logo.nextSibling);
        }

        // Christmas trees, gifts, snowmen
        startTrees();
        startGifts();
        startSnowmen();

        // Greeting
        setGreeting("Merry Christmas from rEKANS Labs 🎄");

        // Snow
        startSnow();
    }

    function applyNewYearEve() {
        if (!decorationsEl) return;
        decorationsEl.hidden = false;
        htmlEl.setAttribute("data-seasonal-event", EVENT_NEW_YEAR_EVE);
        htmlEl.setAttribute("data-seasonal-mode", currentMode);

        // Fireworks canvas
        const canvas = document.createElement("canvas");
        canvas.className = "new-year-fireworks";
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        decorationsEl.appendChild(canvas);

        // Gold and red celebration particles
        const particleCount = window.innerWidth < 768 ? 15 : 30;
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement("div");
            particle.className = "nye-particle";
            particle.style.left = Math.random() * 100 + "vw";
            particle.style.top = Math.random() * 100 + "vh";
            particle.style.animationDuration = (Math.random() * 2 + 1) + "s";
            particle.style.animationDelay = Math.random() * 3 + "s";
            decorationsEl.appendChild(particle);
        }

        // Greeting
        setGreeting("Happy New Year's Eve from rEKANS Labs 🎉");
    }

    function applyNewYear() {
        if (!decorationsEl) return;
        decorationsEl.hidden = false;
        htmlEl.setAttribute("data-seasonal-event", EVENT_NEW_YEAR);
        htmlEl.setAttribute("data-seasonal-mode", currentMode);

        // Gold and cyan celebration particles
        const particleCount = window.innerWidth < 768 ? 12 : 25;
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement("div");
            particle.className = "ny-particle";
            particle.style.left = Math.random() * 100 + "vw";
            particle.style.top = Math.random() * 100 + "vh";
            particle.style.animationDuration = (Math.random() * 2 + 1) + "s";
            particle.style.animationDelay = Math.random() * 3 + "s";
            decorationsEl.appendChild(particle);
        }

        // Greeting
        setGreeting("Happy New Year! from rEKANS Labs ✨");
    }

    function applyValentine() {
        if (!decorationsEl) return;
        decorationsEl.hidden = false;
        htmlEl.setAttribute("data-seasonal-event", EVENT_VALENTINE);
        htmlEl.setAttribute("data-seasonal-mode", currentMode);

        setGreeting("Happy Valentine's Day from rEKANS Labs ❤️");

        startHearts();
    }

    function applyEaster() {
        if (!decorationsEl) return;
        decorationsEl.hidden = false;
        htmlEl.setAttribute("data-seasonal-event", EVENT_EASTER);
        htmlEl.setAttribute("data-seasonal-mode", currentMode);

        setGreeting("Happy Easter from rEKANS Labs 🥚");

        startEggs();
    }

    function applyHalloween() {
        if (!decorationsEl) return;
        decorationsEl.hidden = false;
        htmlEl.setAttribute("data-seasonal-event", EVENT_HALLOWEEN);
        htmlEl.setAttribute("data-seasonal-mode", currentMode);

        setGreeting("Happy Halloween from rEKANS Labs 🎃");

        startPumpkins();
    }

    const EVENT_APPLYERS = {
        [EVENT_CHRISTMAS]: applyChristmas,
        [EVENT_NEW_YEAR_EVE]: applyNewYearEve,
        [EVENT_NEW_YEAR]: applyNewYear,
        [EVENT_VALENTINE]: applyValentine,
        [EVENT_EASTER]: applyEaster,
        [EVENT_HALLOWEEN]: applyHalloween
    };

    function applyEvent(eventId) {
        clearDecorations();
        if (eventId === EVENT_NONE) return;

        const applyer = EVENT_APPLYERS[eventId];
        if (applyer) {
            applyer();
        }
    }

    // ── Mode selector UI ───────────────────────────────────────────

    function createModeSelector() {
        if (modeSelectorEl) return;

        const container = document.createElement("div");
        container.className = "seasonal-mode-selector";
        container.hidden = true; // Hidden by default; accessible via keyboard

        const label = document.createElement("label");
        label.textContent = "Seasonal mode:";
        label.className = "seasonal-mode-label";
        container.appendChild(label);

        const select = document.createElement("select");
        select.className = "seasonal-mode-select";
        select.setAttribute("aria-label", "Seasonal decoration mode");

        const modes = [
            { value: MODE_AUTOMATIC, label: "Automatic (calendar)" },
            { value: MODE_MANUAL, label: "Manual selection" },
            { value: MODE_OFF, label: "Off" }
        ];

        modes.forEach((m) => {
            const option = document.createElement("option");
            option.value = m.value;
            option.textContent = m.label;
            select.appendChild(option);
        });

        select.value = currentMode;
        container.appendChild(select);

        // Manual event selector (shown only when manual mode)
        const eventSelect = document.createElement("select");
        eventSelect.className = "seasonal-event-select";
        eventSelect.setAttribute("aria-label", "Manual seasonal event");

        const eventOptions = [
            { value: EVENT_NONE, label: "None" },
            { value: EVENT_CHRISTMAS, label: "Christmas" },
            { value: EVENT_NEW_YEAR_EVE, label: "New Year's Eve" },
            { value: EVENT_NEW_YEAR, label: "New Year's Day" },
            { value: EVENT_VALENTINE, label: "Valentine's Day" },
            { value: EVENT_EASTER, label: "Easter" },
            { value: EVENT_HALLOWEEN, label: "Halloween" }
        ];

        eventOptions.forEach((e) => {
            const option = document.createElement("option");
            option.value = e.value;
            option.textContent = e.label;
            eventSelect.appendChild(option);
        });

        eventSelect.value = manualEvent;
        eventSelect.hidden = currentMode !== MODE_MANUAL;
        container.appendChild(eventSelect);

        // Override checkbox
        const overrideLabel = document.createElement("label");
        overrideLabel.className = "seasonal-override-label";

        const overrideInput = document.createElement("input");
        overrideInput.type = "checkbox";
        overrideInput.className = "seasonal-override-checkbox";
        overrideInput.checked = overrideAuto;

        overrideLabel.appendChild(overrideInput);
        overrideLabel.appendChild(document.createTextNode(" "));
        const overrideText = document.createElement("span");
        overrideText.textContent = "Keep manual selection during auto periods";
        overrideLabel.appendChild(overrideText);
        overrideLabel.hidden = currentMode !== MODE_MANUAL;
        container.appendChild(overrideLabel);

        select.addEventListener("change", (e) => {
            currentMode = e.target.value;
            savePreference(STORAGE_MODE, currentMode);

            eventSelect.hidden = currentMode !== MODE_MANUAL;
            overrideLabel.hidden = currentMode !== MODE_MANUAL;

            if (currentMode === MODE_OFF) {
                manualEvent = EVENT_NONE;
                savePreference(STORAGE_MANUAL_EVENT, EVENT_NONE);
            }

            refresh();
        });

        eventSelect.addEventListener("change", (e) => {
            manualEvent = e.target.value;
            savePreference(STORAGE_MANUAL_EVENT, manualEvent);
            refresh();
        });

        overrideInput.addEventListener("change", (e) => {
            overrideAuto = e.target.checked;
            savePreference(STORAGE_OVERRIDE_AUTO, overrideAuto ? "true" : "false");
            refresh();
        });

        return container;
    }

    function refresh() {
        const eventId = getActiveEvent();
        activeEvent = eventId;
        applyEvent(eventId);
    }

    // ── Cross-midnight date detection ──────────────────────────────

    function startDateWatch() {
        if (dateCheckTimer) return;
        // Check every minute whether the date/event has changed
        dateCheckTimer = setInterval(() => {
            const newEvent = detectAutomaticEvent(getToday());
            if (currentMode === MODE_AUTOMATIC && !overrideAuto && newEvent !== activeEvent) {
                refresh();
            }
        }, 60 * 1000);
    }

    function stopDateWatch() {
        if (dateCheckTimer) {
            clearInterval(dateCheckTimer);
            dateCheckTimer = null;
        }
    }

    // ── Resize handler ─────────────────────────────────────────────

    let resizeTimeout = null;
    window.addEventListener("resize", () => {
        if (resizeTimeout) clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            stopSnow();
            stopHearts();
            stopPumpkins();
            stopEggs();
            stopTrees();
            stopGifts();
            stopSnowmen();
            stopCelebrationParticles();
            if (activeEvent === EVENT_CHRISTMAS) {
                startSnow();
                startTrees();
                startGifts();
                startSnowmen();
            } else if (activeEvent === EVENT_NEW_YEAR_EVE || activeEvent === EVENT_NEW_YEAR) {
                startCelebrationParticles();
            } else if (activeEvent === EVENT_VALENTINE) {
                startHearts();
            } else if (activeEvent === EVENT_HALLOWEEN) {
                startPumpkins();
            } else if (activeEvent === EVENT_EASTER) {
                startEggs();
            }
        }, 200);
    });

    // ── Reduced motion ─────────────────────────────────────────────

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function handleReducedMotion() {
        if (reducedMotion.matches) {
            htmlEl.classList.add("seasonal-reduced-motion");
        } else {
            htmlEl.classList.remove("seasonal-reduced-motion");
        }
    }
    reducedMotion.addEventListener("change", handleReducedMotion);

    // ── Initialization ─────────────────────────────────────────────

    function init() {
        htmlEl = document.documentElement;
        decorationsEl = document.getElementById("seasonal-decorations");
        greetingEl = document.getElementById("seasonal-greeting");

        if (!decorationsEl) return; // Not on a page with seasonal container

        const prefs = loadPreferences();
        currentMode = prefs.mode;
        manualEvent = prefs.event;
        overrideAuto = prefs.override;

        htmlEl.setAttribute("data-seasonal-mode", currentMode);

        // Add reduced motion class if needed
        handleReducedMotion();

        // Start cross-midnight date watch
        startDateWatch();

        // Create mode selector (hidden by default)
        const selector = createModeSelector();
        if (selector) {
            const main = document.getElementById("main-content");
            if (main) {
                main.insertAdjacentElement("afterend", selector);
            }
        }

        refresh();
    }

    // Run when DOM is ready
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

    // Expose for testing
    window.rEKANSSeasonal = {
        getActiveEvent: () => activeEvent,
        getMode: () => currentMode,
        getManualEvent: () => manualEvent,
        getOverrideAuto: () => overrideAuto,
        refresh,
        detectAutomaticEvent,
        computeEaster,
        startDateWatch,
        stopDateWatch
    };

})();