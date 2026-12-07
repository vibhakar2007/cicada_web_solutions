(function (global) {
  "use strict";

  const DATA_URL = "data/interns.json";
  const PRODUCTION_INTERN_URL = "https://cicadawebsolutions.in/verify/intern.html";
  const WHATSAPP_URL = "https://wa.me/+918778688185";
  const CERT_ID_PATTERN = /^[A-Z0-9][A-Z0-9-]{2,39}$/;
  const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

  /**
   * Detect whether the user prefers reduced motion.
   */
  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  /**
   * Normalize a Certificate ID by trimming, removing whitespace, and uppercasing.
   */
  function normalizeCertificateId(raw) {
    if (typeof raw !== "string") {
      return "";
    }
    return raw.trim().replace(/\s+/g, "").toUpperCase();
  }

  /**
   * Validate normalized Certificate ID characters and length.
   */
  function isValidCertificateId(normalizedId) {
    return CERT_ID_PATTERN.test(normalizedId);
  }

  /**
   * Fetch and validate the central intern records array from interns.json.
   */
  async function fetchInternRecords() {
    const response = await fetch(DATA_URL, {
      method: "GET",
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} while loading credential records`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("Invalid credential registry format");
    }

    return data;
  }

  /**
   * Find an intern record matching a normalized Certificate ID.
   */
  function findInternById(records, normalizedId) {
    if (!Array.isArray(records) || !normalizedId) {
      return null;
    }

    return (
      records.find((entry) => {
        if (!entry || typeof entry !== "object") {
          return false;
        }
        return normalizeCertificateId(entry.certificateId) === normalizedId;
      }) || null
    );
  }

  /**
   * Validate external project URLs (strictly http/https only).
   */
  function sanitizeExternalUrl(rawUrl) {
    if (typeof rawUrl !== "string") {
      return null;
    }
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      return null;
    }

    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.href;
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Validate certificate PDF URLs (allows safe relative paths under certificates/ or http/https).
   */
  function sanitizeCertificateUrl(rawUrl) {
    if (typeof rawUrl !== "string") {
      return null;
    }
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      return null;
    }

    // Allow relative paths inside verify/certificates/ without directory traversal
    if (
      !trimmed.startsWith("//") &&
      !trimmed.includes("..") &&
      /^certificates\/[A-Za-z0-9._/-]+$/i.test(trimmed)
    ) {
      return trimmed;
    }

    return sanitizeExternalUrl(trimmed);
  }

  /**
   * Parse a strict YYYY-MM-DD date string into a UTC timestamp (ms), or null if invalid.
   */
  function parseUtcDateMs(isoDate) {
    if (typeof isoDate !== "string") {
      return null;
    }
    const match = ISO_DATE_PATTERN.exec(isoDate.trim());
    if (!match) {
      return null;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const utcMs = Date.UTC(year, month - 1, day);
    const check = new Date(utcMs);

    if (
      check.getUTCFullYear() !== year ||
      check.getUTCMonth() !== month - 1 ||
      check.getUTCDate() !== day
    ) {
      return null;
    }

    return utcMs;
  }

  /**
   * Format YYYY-MM-DD as a clean readable UTC date (e.g. "01 Nov 2026").
   */
  function formatDate(isoDate) {
    const utcMs = parseUtcDateMs(isoDate);
    if (utcMs === null) {
      return "";
    }

    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(utcMs));
  }

  /**
   * Calculate inclusive calendar-day duration between YYYY-MM-DD start and end dates.
   */
  function calculateCalendarDuration(startDate, endDate) {
    const startMs = parseUtcDateMs(startDate);
    const endMs = parseUtcDateMs(endDate);
    if (startMs === null || endMs === null || endMs < startMs) {
      return "";
    }

    const days = Math.round((endMs - startMs) / 86400000) + 1;
    return days === 1 ? "1 Day" : `${days} Days`;
  }

  /**
   * Build the permanent verification URL for a given Certificate ID.
   */
  function getPermanentVerifyUrl(certificateId) {
    const encodedId = encodeURIComponent(certificateId);
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      const basePath = window.location.pathname.replace(/[^/]*$/, "intern.html");
      return `${window.location.origin}${basePath}?id=${encodedId}`;
    }
    return `${PRODUCTION_INTERN_URL}?id=${encodedId}`;
  }

  /**
   * Run a non-blocking GSAP entrance animation when GSAP is loaded and motion is allowed.
   */
  function animateReveal(targets, options) {
    if (prefersReducedMotion() || typeof global.gsap === "undefined") {
      return;
    }

    const config = Object.assign(
      {
        opacity: 0,
        y: 16,
        duration: 0.5,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform,opacity",
      },
      options || {}
    );

    global.gsap.from(targets, config);
  }

  /**
   * Initialize shared navigation, contact buttons, and scrollbar behavior.
   */
  function initSharedChrome() {
    const menuBtn = document.getElementById("menuBtn");
    const mobileMenu = document.getElementById("mobileMenu");
    const contactButtons = [
      document.getElementById("contactButton"),
      document.getElementById("pcContactButton"),
    ];

    contactButtons.forEach((btn) => {
      if (btn) {
        btn.addEventListener("click", () => {
          window.location.href = WHATSAPP_URL;
        });
      }
    });

    if (menuBtn && mobileMenu) {
      const setMenuState = (open) => {
        mobileMenu.classList.toggle("active", open);
        document.body.classList.toggle("no-scroll", open);
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute(
          "aria-label",
          open ? "Close navigation menu" : "Open navigation menu"
        );

        const svg = menuBtn.querySelector("svg");
        if (svg) {
          svg.replaceChildren();
          if (open) {
            const l1 = document.createElementNS("http://www.w3.org/2000/svg", "line");
            l1.setAttribute("x1", "18");
            l1.setAttribute("y1", "6");
            l1.setAttribute("x2", "6");
            l1.setAttribute("y2", "18");
            const l2 = document.createElementNS("http://www.w3.org/2000/svg", "line");
            l2.setAttribute("x1", "6");
            l2.setAttribute("y1", "6");
            l2.setAttribute("x2", "18");
            l2.setAttribute("y2", "18");
            svg.append(l1, l2);
          } else {
            [6, 12, 18].forEach((y) => {
              const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
              line.setAttribute("x1", "3");
              line.setAttribute("y1", String(y));
              line.setAttribute("x2", "21");
              line.setAttribute("y2", String(y));
              svg.appendChild(line);
            });
          }
        }
      };

      menuBtn.addEventListener("click", () => {
        setMenuState(!mobileMenu.classList.contains("active"));
      });

      mobileMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setMenuState(false));
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && mobileMenu.classList.contains("active")) {
          setMenuState(false);
          menuBtn.focus();
        }
      });
    }

    // Match main site scrollbar glow on scroll
    let scrollTimer;
    window.addEventListener(
      "scroll",
      () => {
        document.body.classList.add("scrolling");
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          document.body.classList.remove("scrolling");
        }, 800);
      },
      { passive: true }
    );
  }

  global.CicadaVerify = {
    prefersReducedMotion,
    normalizeCertificateId,
    isValidCertificateId,
    fetchInternRecords,
    findInternById,
    sanitizeExternalUrl,
    sanitizeCertificateUrl,
    formatDate,
    calculateCalendarDuration,
    getPermanentVerifyUrl,
    animateReveal,
    initSharedChrome,
  };
})(window);
