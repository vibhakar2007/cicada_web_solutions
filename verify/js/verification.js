(function () {
  "use strict";

  const INVALID_CERTIFICATE_MESSAGE =
    "No matching certificate was found. Please check your Certificate ID and try again.";
  const EMPTY_INPUT_MESSAGE = "Please enter a Certificate ID to verify.";
  const SERVICE_UNAVAILABLE_MESSAGE =
    "Verification service is temporarily unavailable. Unable to load credential records right now. Please try again shortly or contact support.";

  /**
   * Create a crisp inline SVG icon for the inline feedback banner.
   */
  function createFeedbackIcon(type) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("verify-feedback-icon");

    if (type === "error") {
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", "12");
      circle.setAttribute("cy", "12");
      circle.setAttribute("r", "10");
      const l1 = document.createElementNS("http://www.w3.org/2000/svg", "line");
      l1.setAttribute("x1", "15");
      l1.setAttribute("y1", "9");
      l1.setAttribute("x2", "9");
      l1.setAttribute("y2", "15");
      const l2 = document.createElementNS("http://www.w3.org/2000/svg", "line");
      l2.setAttribute("x1", "9");
      l2.setAttribute("y1", "9");
      l2.setAttribute("x2", "15");
      l2.setAttribute("y2", "15");
      svg.append(circle, l1, l2);
    } else if (type === "unavailable") {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute(
        "d",
        "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
      );
      const l1 = document.createElementNS("http://www.w3.org/2000/svg", "line");
      l1.setAttribute("x1", "12");
      l1.setAttribute("y1", "9");
      l1.setAttribute("x2", "12");
      l1.setAttribute("y2", "13");
      const l2 = document.createElementNS("http://www.w3.org/2000/svg", "line");
      l2.setAttribute("x1", "12");
      l2.setAttribute("y1", "17");
      l2.setAttribute("x2", "12.01");
      l2.setAttribute("y2", "17");
      svg.append(path, l1, l2);
    } else {
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", "12");
      circle.setAttribute("cy", "12");
      circle.setAttribute("r", "10");
      const poly = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
      poly.setAttribute("points", "12 6 12 12 16 14");
      svg.append(circle, poly);
    }

    return svg;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const utils = window.CicadaVerify;
    if (!utils) {
      return;
    }

    utils.initSharedChrome();
    utils.animateReveal(".gs-reveal");

    const form = document.getElementById("verifyForm");
    const input = document.getElementById("certificateIdInput");
    const submitBtn = document.getElementById("verifySubmitBtn");
    const btnText = submitBtn ? submitBtn.querySelector(".verify-btn-text") : null;
    const feedback = document.getElementById("verifyFeedback");

    if (!form || !input || !submitBtn || !feedback) {
      return;
    }

    let isSubmitting = false;

    function clearFeedback() {
      feedback.hidden = true;
      feedback.className = "verify-feedback";
      feedback.replaceChildren();
      input.removeAttribute("aria-invalid");
    }

    function showFeedback(type, message) {
      feedback.className = `verify-feedback verify-feedback--${type}`;
      feedback.replaceChildren();

      const icon = createFeedbackIcon(type);
      const text = document.createElement("span");
      text.textContent = message;
      feedback.append(icon, text);
      feedback.hidden = false;

      if (type === "error") {
        input.setAttribute("aria-invalid", "true");
      } else {
        input.removeAttribute("aria-invalid");
      }

      if (!utils.prefersReducedMotion() && typeof window.gsap !== "undefined") {
        window.gsap.fromTo(
          feedback,
          { opacity: 0, y: 6 },
          { opacity: 1, y: 0, duration: 0.25, ease: "power2.out", clearProps: "transform,opacity" }
        );
      }
    }

    function setLoading(loading) {
      isSubmitting = loading;
      submitBtn.disabled = loading;
      submitBtn.classList.toggle("is-loading", loading);
      form.setAttribute("aria-busy", String(loading));
      if (btnText) {
        btnText.textContent = loading ? "Verifying..." : "Verify Certificate";
      }
    }

    input.addEventListener("input", () => {
      if (!feedback.hidden || input.hasAttribute("aria-invalid")) {
        clearFeedback();
      }
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmitting) {
        return;
      }

      const normalizedId = utils.normalizeCertificateId(input.value);
      input.value = normalizedId;

      if (!normalizedId) {
        showFeedback("error", EMPTY_INPUT_MESSAGE);
        input.focus();
        return;
      }

      if (!utils.isValidCertificateId(normalizedId)) {
        showFeedback("error", INVALID_CERTIFICATE_MESSAGE);
        input.focus();
        return;
      }

      setLoading(true);
      showFeedback("loading", "Checking official Cicada Web Solutions credential records...");

      try {
        const records = await utils.fetchInternRecords();
        const match = utils.findInternById(records, normalizedId);

        if (match) {
          const targetId = utils.normalizeCertificateId(match.certificateId) || normalizedId;
          window.location.href = `intern.html?id=${encodeURIComponent(targetId)}`;
          return;
        }

        setLoading(false);
        showFeedback("error", INVALID_CERTIFICATE_MESSAGE);
        input.focus();
      } catch {
        setLoading(false);
        showFeedback("unavailable", SERVICE_UNAVAILABLE_MESSAGE);
      }
    });

    const urlId = new URLSearchParams(window.location.search).get("id");
    if (urlId) {
      input.value = utils.normalizeCertificateId(urlId);
      form.dispatchEvent(new Event("submit", { cancelable: true }));
    }
  });
})();
