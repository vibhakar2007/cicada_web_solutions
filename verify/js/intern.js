(function () {
  "use strict";

  /**
   * Append a single cell to the Internship Overview grid.
   */
  function addOverviewCell(container, label, value) {
    if (!value) {
      return false;
    }

    const item = document.createElement("div");
    item.className = "overview-item";

    const labelEl = document.createElement("span");
    labelEl.className = "overview-label";
    labelEl.textContent = label;

    const valueEl = document.createElement("span");
    valueEl.className = "overview-value";
    valueEl.textContent = value;

    item.append(labelEl, valueEl);
    container.appendChild(item);
    return true;
  }

  /**
   * Copy text to clipboard with fallback for non-secure or restricted contexts.
   */
  async function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below
      }
    }

    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    document.body.removeChild(helper);
    return copied;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const utils = window.CicadaVerify;
    if (!utils) {
      return;
    }

    utils.initSharedChrome();

    const els = {
      loadingState: document.getElementById("loadingState"),
      revokedState: document.getElementById("revokedState"),
      notFoundState: document.getElementById("notFoundState"),
      unavailableState: document.getElementById("unavailableState"),
      credentialRecord: document.getElementById("credentialRecord"),
      retryLoadBtn: document.getElementById("retryLoadBtn"),

      // Revoked fields
      revokedCertId: document.getElementById("revokedCertId"),
      revokedIssuedWrap: document.getElementById("revokedIssuedWrap"),
      revokedIssuedDate: document.getElementById("revokedIssuedDate"),

      // Not found fields
      notFoundMeta: document.getElementById("notFoundMeta"),
      notFoundCertId: document.getElementById("notFoundCertId"),

      // Section A
      statusCertId: document.getElementById("statusCertId"),
      statusIssuedWrap: document.getElementById("statusIssuedWrap"),
      statusIssuedDate: document.getElementById("statusIssuedDate"),

      // Section B
      candidateName: document.getElementById("candidateName"),
      candidateDesignation: document.getElementById("candidateDesignation"),
      candidateSep: document.getElementById("candidateSep"),
      candidateDomain: document.getElementById("candidateDomain"),
      candidateCompletionWrap: document.getElementById("candidateCompletionWrap"),
      candidateCompletionStatus: document.getElementById("candidateCompletionStatus"),
      candidateInstitution: document.getElementById("candidateInstitution"),

      // Sections C - F
      overviewSection: document.getElementById("overviewSection"),
      overviewGrid: document.getElementById("overviewGrid"),
      aboutSection: document.getElementById("aboutSection"),
      aboutDescription: document.getElementById("aboutDescription"),
      responsibilitiesSection: document.getElementById("responsibilitiesSection"),
      responsibilitiesList: document.getElementById("responsibilitiesList"),
      skillsSection: document.getElementById("skillsSection"),
      skillsList: document.getElementById("skillsList"),

      // Actions
      copyLinkBtn: document.getElementById("copyLinkBtn"),
      copyLinkText: document.getElementById("copyLinkText"),
      viewCertBtn: document.getElementById("viewCertBtn"),
      printBtn: document.getElementById("printBtn"),
      printOnlyUrl: document.getElementById("printOnlyUrl"),
    };

    function showOnlyState(activeEl) {
      [
        els.loadingState,
        els.revokedState,
        els.notFoundState,
        els.unavailableState,
        els.credentialRecord,
      ].forEach((node) => {
        if (node) {
          node.hidden = node !== activeEl;
        }
      });
    }

    function showNotFound(requestedId) {
      if (requestedId && els.notFoundCertId && els.notFoundMeta) {
        els.notFoundCertId.textContent = requestedId;
        els.notFoundMeta.hidden = false;
      } else if (els.notFoundMeta) {
        els.notFoundMeta.hidden = true;
      }

      document.title = "Certificate Not Found | Cicada Web Solutions";
      showOnlyState(els.notFoundState);
      utils.animateReveal(els.notFoundState);
    }

    function showRevoked(record, normalizedId) {
      const certId = utils.normalizeCertificateId(record.certificateId) || normalizedId;
      els.revokedCertId.textContent = certId;

      const formattedIssued = utils.formatDate(record.issuedDate);
      if (formattedIssued) {
        els.revokedIssuedDate.textContent = formattedIssued;
        els.revokedIssuedWrap.hidden = false;
      } else {
        els.revokedIssuedWrap.hidden = true;
      }

      document.title = `Revoked Certificate (${certId}) | Cicada Web Solutions`;
      showOnlyState(els.revokedState);
      utils.animateReveal(els.revokedState);
    }

    function renderValidCredential(record, normalizedId) {
      const certId = utils.normalizeCertificateId(record.certificateId) || normalizedId;
      const formattedStart = utils.formatDate(record.startDate);
      const formattedEnd = utils.formatDate(record.endDate);
      const formattedIssued = utils.formatDate(record.issuedDate);
      const duration = utils.calculateCalendarDuration(record.startDate, record.endDate);

      // Section A — Verification Status
      els.statusCertId.textContent = certId;
      if (formattedIssued) {
        els.statusIssuedDate.textContent = formattedIssued;
        els.statusIssuedWrap.hidden = false;
      } else {
        els.statusIssuedWrap.hidden = true;
      }

      // Section B — Candidate Information
      const candidateName = typeof record.name === "string" ? record.name.trim() : "";
      const designation = typeof record.designation === "string" ? record.designation.trim() : "";
      const domain = typeof record.domain === "string" ? record.domain.trim() : "";
      const completionStatus =
        typeof record.completionStatus === "string" ? record.completionStatus.trim() : "";
      const institution = typeof record.institution === "string" ? record.institution.trim() : "";

      els.candidateName.textContent = candidateName || "Internship Candidate";
      els.candidateDesignation.textContent = designation;
      els.candidateDesignation.hidden = !designation;
      els.candidateDomain.textContent = domain;
      els.candidateDomain.hidden = !domain;
      els.candidateSep.hidden = !(designation && domain);

      if (completionStatus) {
        els.candidateCompletionStatus.textContent = completionStatus;
        els.candidateCompletionWrap.hidden = false;
      } else {
        els.candidateCompletionWrap.hidden = true;
      }

      if (institution) {
        els.candidateInstitution.textContent = `Institution: ${institution}`;
        els.candidateInstitution.hidden = false;
      } else {
        els.candidateInstitution.hidden = true;
      }

      // Section C — Internship Overview
      els.overviewGrid.replaceChildren();
      const mode = typeof record.mode === "string" ? record.mode.trim() : "";
      const overviewCells = [
        ["Internship Domain", domain],
        ["Start Date", formattedStart],
        ["Completion Date", formattedEnd],
        ["Duration", duration],
        ["Internship Mode", mode],
        ["Completion Status", completionStatus],
        ["Certificate ID", certId],
        ["Issued Date", formattedIssued],
      ];

      let overviewCount = 0;
      overviewCells.forEach(([label, val]) => {
        if (addOverviewCell(els.overviewGrid, label, val)) {
          overviewCount += 1;
        }
      });
      els.overviewSection.hidden = overviewCount === 0;

      // Section D — About the Internship
      const description = typeof record.description === "string" ? record.description.trim() : "";
      if (description) {
        els.aboutDescription.textContent = description;
        els.aboutSection.hidden = false;
      } else {
        els.aboutSection.hidden = true;
      }

      // Section E — Roles and Responsibilities
      els.responsibilitiesList.replaceChildren();
      const responsibilities = Array.isArray(record.responsibilities)
        ? record.responsibilities
            .map((item) => (typeof item === "string" ? item.trim() : ""))
            .filter(Boolean)
        : [];

      if (responsibilities.length > 0) {
        responsibilities.forEach((task, index) => {
          const li = document.createElement("li");
          li.className = "responsibility-item";

          const numSpan = document.createElement("span");
          numSpan.className = "responsibility-index";
          numSpan.textContent = String(index + 1).padStart(2, "0");

          const textSpan = document.createElement("span");
          textSpan.textContent = task;

          li.append(numSpan, textSpan);
          els.responsibilitiesList.appendChild(li);
        });
        els.responsibilitiesSection.hidden = false;
      } else {
        els.responsibilitiesSection.hidden = true;
      }

      // Section F — Skills and Technologies
      els.skillsList.replaceChildren();
      const skills = Array.isArray(record.skills)
        ? record.skills
            .map((skill) => (typeof skill === "string" ? skill.trim() : ""))
            .filter(Boolean)
        : [];

      if (skills.length > 0) {
        skills.forEach((skill) => {
          const li = document.createElement("li");
          li.className = "skill-tag";
          li.textContent = skill;
          els.skillsList.appendChild(li);
        });
        els.skillsSection.hidden = false;
      } else {
        els.skillsSection.hidden = true;
      }

      // Certificate PDF link
      const safeCertUrl = utils.sanitizeCertificateUrl(record.certificateUrl);
      if (safeCertUrl) {
        els.viewCertBtn.href = safeCertUrl;
        els.viewCertBtn.hidden = false;
      } else {
        els.viewCertBtn.removeAttribute("href");
        els.viewCertBtn.hidden = true;
      }

      // Permanent verification link for copy & print
      const permanentUrl = utils.getPermanentVerifyUrl(certId);
      els.printOnlyUrl.textContent = `Official Verification URL: ${permanentUrl}`;

      let copyResetTimer = null;
      els.copyLinkBtn.onclick = async () => {
        const ok = await copyToClipboard(permanentUrl);
        if (ok) {
          els.copyLinkBtn.classList.add("action-btn--copied");
          els.copyLinkText.textContent = "Verification Link Copied";
          clearTimeout(copyResetTimer);
          copyResetTimer = setTimeout(() => {
            els.copyLinkBtn.classList.remove("action-btn--copied");
            els.copyLinkText.textContent = "Copy Verification Link";
          }, 2500);
        }
      };

      els.printBtn.onclick = () => {
        window.print();
      };

      document.title = candidateName
        ? `${candidateName} — Verified Credential | Cicada Web Solutions`
        : `Verified Credential (${certId}) | Cicada Web Solutions`;

      showOnlyState(els.credentialRecord);

      if (!utils.prefersReducedMotion() && typeof window.gsap !== "undefined") {
        window.gsap.from(".status-shield", {
          scale: 0.8,
          opacity: 0,
          duration: 0.45,
          ease: "back.out(1.6)",
          clearProps: "transform,opacity",
        });
        utils.animateReveal(".gs-intern-reveal", {
          y: 18,
          duration: 0.5,
          stagger: 0.055,
        });
      }
    }

    async function loadCredential() {
      const params = new URLSearchParams(window.location.search);
      const rawId = params.get("id") || "";
      const normalizedId = utils.normalizeCertificateId(rawId);

      if (!normalizedId || !utils.isValidCertificateId(normalizedId)) {
        showNotFound(normalizedId);
        return;
      }

      showOnlyState(els.loadingState);

      try {
        const records = await utils.fetchInternRecords();
        const record = utils.findInternById(records, normalizedId);

        if (!record) {
          showNotFound(normalizedId);
          return;
        }

        const certStatus =
          typeof record.certificateStatus === "string"
            ? record.certificateStatus.trim().toLowerCase()
            : "";

        if (certStatus === "valid") {
          renderValidCredential(record, normalizedId);
        } else if (certStatus === "revoked") {
          showRevoked(record, normalizedId);
        } else {
          showNotFound(normalizedId);
        }
      } catch {
        document.title = "Verification Service Unavailable | Cicada Web Solutions";
        showOnlyState(els.unavailableState);
        utils.animateReveal(els.unavailableState);
      }
    }

    if (els.retryLoadBtn) {
      els.retryLoadBtn.addEventListener("click", loadCredential);
    }

    loadCredential();
  });
})();
