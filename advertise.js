/* =========================================
   rEKANS Labs — Advertising Page
   =========================================

   Reads configuration from advertise.config.js.

   SECURITY NOTES
   - All content is inserted with textContent / createElement.
   - No innerHTML is used anywhere in this file.
   - Destination and image URLs must be HTTPS.
   - The form never reports success unless the configured form service
     returns a successful response.
   ========================================= */

(() => {
    "use strict";

    const config = window.REKANS_ADVERTISING;

    if (!config) return;

    /* ---------- shared helpers ---------- */

    function el(tag, className, text) {
        const node = document.createElement(tag);

        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;

        return node;
    }

    function clear(node) {
        while (node.firstChild) node.removeChild(node.firstChild);
    }

    function formatPrice(amount, currency) {
        try {
            return (
                currency +
                " " +
                Number(amount).toLocaleString("en-KE")
            );
        } catch (error) {
            return currency + " " + amount;
        }
    }

    function isHttpsUrl(value) {
        if (typeof value !== "string" || !value.trim()) return false;

        const raw = value.trim();

        if (/[\s<>"']/.test(raw)) return false;

        try {
            const url = new URL(raw);

            return (
                url.protocol === "https:" &&
                Boolean(url.hostname) &&
                !url.username &&
                !url.password
            );
        } catch (error) {
            return false;
        }
    }

    /* ---------- pricing cards ---------- */

    const priceGrid = document.getElementById("package-grid");

    if (priceGrid) {
        config.packages.forEach((pack) => {
            const card = el("article", "package-card");
            card.id = "package-" + pack.id;

            if (pack.popular) card.classList.add("package-card--popular");

            if (pack.popular) {
                card.appendChild(el("p", "package-flag", "Most chosen"));
            }

            card.appendChild(el("h3", "package-name", pack.name));
            card.appendChild(
                el(
                    "p",
                    "package-price",
                    formatPrice(pack.price, pack.currency)
                )
            );
            card.appendChild(
                el(
                    "p",
                    "package-duration",
                    pack.durationDays + " days of placement"
                )
            );

            if (pack.summary) {
                card.appendChild(el("p", "package-summary", pack.summary));
            }

            if (Array.isArray(pack.features) && pack.features.length) {
                const list = el("ul", "package-features");

                pack.features.forEach((feature) => {
                    list.appendChild(el("li", "", feature));
                });

                card.appendChild(list);
            }

            const choose = el("button", "package-choose", "Choose " + pack.name);
            choose.type = "button";
            choose.setAttribute("data-choose-package", pack.id);

            card.appendChild(choose);
            priceGrid.appendChild(card);
        });
    }

    /* ---------- form select options ---------- */

    function fillSelect(select, items, placeholder) {
        if (!select) return;

        if (placeholder) {
            const option = el("option", "", placeholder);
            option.value = "";
            select.appendChild(option);
        }

        items.forEach((item) => {
            const option = el("option", "", item.label);
            option.value = item.id;
            select.appendChild(option);
        });
    }

    const packageSelect = document.getElementById("ad-package");
    const categorySelect = document.getElementById("ad-category");
    const placementSelect = document.getElementById("ad-placement");
    const paymentSelect = document.getElementById("ad-payment");

    const packageItems = config.packages.map((pack) => ({
        id: pack.id,
        label:
            pack.name +
            " — " +
            pack.durationDays +
            " days — " +
            formatPrice(pack.price, pack.currency)
    }));

    fillSelect(packageSelect, packageItems, "Choose a package");
    fillSelect(categorySelect, config.categories, "Choose a category");
    fillSelect(placementSelect, config.placements, "Choose a placement");
    fillSelect(paymentSelect, config.payments, "Choose a payment method");

    /* Choosing a package from the card grid fills in the form. */
    document.querySelectorAll("[data-choose-package]").forEach((button) => {
        button.addEventListener("click", () => {
            const id = button.getAttribute("data-choose-package");

            if (packageSelect) {
                packageSelect.value = id;
                packageSelect.dispatchEvent(
                    new Event("change", { bubbles: true })
                );
            }

            const target = document.getElementById("advertise-form");

            if (target) {
                target.scrollIntoView({ behavior: "smooth", block: "start" });

                const first = document.getElementById("ad-brand");
                if (first) first.focus({ preventScroll: true });
            }
        });
    });

    /* ---------- live package summary ---------- */

    const summary = document.getElementById("package-summary");

    function updatePackageSummary() {
        if (!summary || !packageSelect) return;

        const selected = config.packages.find(
            pack => pack.id === packageSelect.value
        );

        clear(summary);

        if (!selected) {
            summary.hidden = true;
            return;
        }

        summary.hidden = false;

        summary.appendChild(
            el(
                "span",
                "summary-strong",
                formatPrice(selected.price, selected.currency)
            )
        );
        summary.appendChild(
            el(
                "span",
                "",
                " · " +
                    selected.durationDays +
                    " days · " +
                    "Payment instructions are sent after your advertisement is reviewed and approved."
            )
        );
    }

    if (packageSelect) {
        packageSelect.addEventListener("change", updatePackageSummary);
        updatePackageSummary();
    }

    /* ---------- form validation ---------- */

    const form = document.getElementById("advertise-form");
    const statusBox = document.getElementById("ad-form-status");

    if (!form) return;

    const fields = {
        brand: {
            input: document.getElementById("ad-brand"),
            label: "Advertiser or business name",
            required: true,
            max: 120
        },
        contact: {
            input: document.getElementById("ad-contact"),
            label: "Contact person's name",
            required: true,
            max: 120
        },
        email: {
            input: document.getElementById("ad-email"),
            label: "Email address",
            required: true,
            max: 160,
            type: "email"
        },
        phone: {
            input: document.getElementById("ad-phone"),
            label: "Phone number",
            required: true,
            max: 40,
            type: "tel"
        },
        category: {
            input: categorySelect,
            label: "Advertising category",
            required: true
        },
        product: {
            input: document.getElementById("ad-product"),
            label: "Product or service name",
            required: true,
            max: 120
        },
        description: {
            input: document.getElementById("ad-description"),
            label: "Advertisement description",
            required: true,
            max: 1200,
            min: 40
        },
        url: {
            input: document.getElementById("ad-url"),
            label: "Destination URL",
            required: true,
            type: "url"
        },
        image: {
            input: document.getElementById("ad-image"),
            label: "Promotional image URL",
            required: false,
            type: "url"
        },
        placement: {
            input: placementSelect,
            label: "Preferred placement",
            required: true
        },
        package: {
            input: packageSelect,
            label: "Selected package",
            required: true
        },
        payment: {
            input: paymentSelect,
            label: "Preferred payment method",
            required: true
        }
    };

    function errorNodeFor(input) {
        if (!input) return null;

        const id = input.getAttribute("data-error-for");
        return id ? document.getElementById(id) : null;
    }

    function setFieldError(key, message) {
        const field = fields[key];

        if (!field || !field.input) return;

        const errorNode = errorNodeFor(field.input);

        if (message) {
            field.input.setAttribute("aria-invalid", "true");

            if (errorNode) {
                errorNode.textContent = message;
                errorNode.hidden = false;
            }
        } else {
            field.input.removeAttribute("aria-invalid");

            if (errorNode) {
                errorNode.textContent = "";
                errorNode.hidden = true;
            }
        }
    }

    function validateField(key) {
        const field = fields[key];

        if (!field || !field.input) return true;

        const raw = String(field.input.value || "").trim();

        if (field.required && raw === "") {
            setFieldError(key, field.label + " is required.");
            return false;
        }

        if (raw === "") {
            setFieldError(key, "");
            return true;
        }

        if (field.max && raw.length > field.max) {
            setFieldError(
                key,
                field.label + " must be " + field.max + " characters or fewer."
            );
            return false;
        }

        if (field.min && raw.length < field.min) {
            setFieldError(
                key,
                field.label +
                    " must be at least " +
                    field.min +
                    " characters so we can review it properly."
            );
            return false;
        }

        if (field.type === "email") {
            const valid = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(raw);

            if (!valid) {
                setFieldError(key, "Enter a valid email address.");
                return false;
            }
        }

        if (field.type === "tel") {
            const digits = raw.replace(/[^\d]/g, "");

            if (digits.length < 7 || !/^[+\d\s()-]+$/.test(raw)) {
                setFieldError(key, "Enter a valid phone number.");
                return false;
            }
        }

        if (field.type === "url" && !isHttpsUrl(raw)) {
            setFieldError(
                key,
                "Enter a full HTTPS address, for example https://example.com/page"
            );
            return false;
        }

        setFieldError(key, "");
        return true;
    }

    Object.keys(fields).forEach((key) => {
        const input = fields[key].input;

        if (!input) return;

        input.addEventListener("blur", () => validateField(key));
        input.addEventListener("input", () => {
            if (input.getAttribute("aria-invalid") === "true") {
                validateField(key);
            }
        });
    });

    /* ---------- status messages ---------- */

    function setStatus(kind, message) {
        if (!statusBox) return;

        clear(statusBox);
        statusBox.hidden = false;
        statusBox.className = "form-status form-status--" + kind;
        statusBox.textContent = message;
    }

    function setStatusWithLink(kind, message, href, linkText) {
        if (!statusBox) return;

        clear(statusBox);
        statusBox.hidden = false;
        statusBox.className = "form-status form-status--" + kind;

        statusBox.appendChild(document.createTextNode(message + " "));

        const link = el("a", "", linkText);
        link.href = href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        statusBox.appendChild(link);
    }

    /* ---------- submission ---------- */

    const submitButton = form.querySelector('[type="submit"]');

    function collectPayload() {
        const value = (key) => {
            const field = fields[key];
            const input = field && field.input;

            return input ? String(input.value || "").trim() : "";
        };

        const pack = config.packages.find(p => p.id === value("package"));
        const category = config.categories.find(c => c.id === value("category"));
        const placement = config.placements.find(p => p.id === value("placement"));
        const payment = config.payments.find(p => p.id === value("payment"));

        return {
            "Advertiser / business": value("brand"),
            "Contact person": value("contact"),
            email: value("email"),
            phone: value("phone"),
            "Advertising category": category ? category.label : value("category"),
            "Product or service": value("product"),
            "Advertisement description": value("description"),
            "Destination URL": value("url"),
            "Promotional image URL": value("image") || "Not provided",
            "Preferred placement": placement
                ? placement.label
                : value("placement"),
            "Selected package": pack
                ? pack.name +
                  " — " +
                  pack.durationDays +
                  " days — " +
                  formatPrice(pack.price, pack.currency)
                : value("package"),
            "Preferred payment method": payment
                ? payment.label
                : value("payment"),
            "Additional information": value("notes") || "None",
            "Submitted at": new Date().toISOString(),
            _subject:
                "Sponsored advertising request — " + value("brand"),
            _gotcha: ""
        };
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        /* Honeypot: real people never fill this hidden field. */
        const honeypot = form.querySelector('[name="_gotcha"]');

        if (honeypot && honeypot.checked) return;

        let firstInvalid = null;

        Object.keys(fields).forEach((key) => {
            const ok = validateField(key);

            if (!ok && !firstInvalid) firstInvalid = fields[key].input;
        });

        if (firstInvalid) {
            setStatus(
                "error",
                "Please fix the highlighted fields before sending."
            );

            firstInvalid.focus();
            firstInvalid.scrollIntoView({ block: "center" });
            return;
        }

        const endpoint = String(config.form.endpoint || "").trim();

        if (!isHttpsUrl(endpoint)) {
            setStatusWithLink(
                "notice",
                "Online submission is not connected yet, so this form cannot send. " +
                    "Your details have not been sent anywhere. Please email your request to " +
                    config.form.contactEmail +
                    ", or check back later.",
                "mailto:" + config.form.contactEmail,
                "Email rEKANS Labs"
            );

            return;
        }

        const payload = collectPayload();

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Sending…";
        }

        setStatus("pending", "Sending your request…");

        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            let confirmed = false;

            if (response.ok) {
                /* Prefer an explicit JSON confirmation from the service. */
                const type = response.headers.get("content-type") || "";

                if (type.includes("application/json")) {
                    try {
                        const result = await response.json();
                        confirmed = !result || !result.errors;
                    } catch (error) {
                        confirmed = true;
                    }
                } else {
                    confirmed = true;
                }
            }

            if (!confirmed) {
                throw new Error("not-confirmed");
            }

            setStatus(
                "success",
                "Request received. Your advertisement is now pending review. " +
                    "Payment instructions are sent by email only after we review " +
                    "and approve the placement. Nothing is published or charged " +
                    "automatically."
            );

            form.reset();

            if (packageSelect) updatePackageSummary();

            Object.keys(fields).forEach((key) => setFieldError(key, ""));
        } catch (error) {
            setStatus(
                "error",
                "The request was not confirmed as delivered. Please try again, " +
                    "or email " +
                    config.form.contactEmail +
                    " directly so your request is not lost."
            );
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Send advertising request";
            }
        }
    });

    /* ---------- character counter for the description ---------- */

    const description = document.getElementById("ad-description");
    const counter = document.getElementById("ad-description-count");

    if (description && counter) {
        const updateCounter = () => {
            const used = description.value.length;
            const max = Number(description.getAttribute("maxlength")) || 1200;

            counter.textContent = used + " / " + max + " characters";
        };

        description.addEventListener("input", updateCounter);
        updateCounter();
    }
})();
