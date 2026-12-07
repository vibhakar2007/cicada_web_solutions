# Cicada Web Solutions — Internship Verification Portal

Static credential verification portal integrated into the Cicada Web Solutions website (`/verify/`). All candidate verification records are stored centrally in [`data/interns.json`](data/interns.json) and rendered dynamically via [`intern.html`](intern.html) without duplicating HTML files.

> **Privacy Notice:** `data/interns.json` is publicly accessible. Never store private personal information such as email addresses, phone numbers, residential addresses, dates of birth, or government identification numbers in this file.

---

## Directory Structure

```text
verify/
├── index.html             # Public verification lookup page (/verify/)
├── intern.html            # Dynamic individual verification template (/verify/intern.html?id=...)
├── css/
│   └── verification.css   # Portal-specific styles, responsive rules, and print stylesheet
├── js/
│   ├── common.js          # Shared chrome, URL/ID sanitization, date/duration helpers, data loader
│   ├── verification.js    # Lookup form validation, loading state, and redirect/error handling
│   └── intern.js          # Dynamic credential rendering and status handling
├── data/
│   └── interns.json       # Central JSON registry of internship records
├── certificates/          # Issued PDF certificates (e.g. CWS-INT-2026-0001.pdf)
└── README.md              # Operational guide
```

---

## 1. How to Add a New Intern

Open `verify/data/interns.json` and append a new JSON object to the top-level array:

```json
{
  "certificateId": "CWS-INT-2026-0004",
  "name": "Candidate Full Name",
  "designation": "Web Development Intern",
  "domain": "Web Development",
  "institution": "",
  "startDate": "2026-12-01",
  "endDate": "2026-12-31",
  "issuedDate": "2027-01-02",
  "mode": "Remote",
  "completionStatus": "Successfully Completed",
  "certificateStatus": "valid",
  "description": "Concise summary of the internship programme completed by the candidate.",
  "responsibilities": [
    "Responsibility or task 1",
    "Responsibility or task 2"
  ],
  "skills": [
    "HTML5",
    "CSS3",
    "JavaScript"
  ],
  "certificateUrl": "certificates/CWS-INT-2026-0004.pdf",
  "authorizedSignatory": ""
}
```

### Field Notes

- **Dates (`startDate`, `endDate`, `issuedDate`)**: Must use ISO `YYYY-MM-DD` format. Duration is calculated automatically using inclusive calendar days.
- **Optional fields**: Leave `"institution"`, `"certificateUrl"`, or `"authorizedSignatory"` as `""` when unavailable. Empty fields are automatically hidden.

---

## 2. How to Assign a Unique Certificate ID

Use the sequential format:

```text
CWS-INT-<YEAR>-<4-DIGIT-NUMBER>
```

Example:
- `CWS-INT-2026-1101`

Rules:
- Use uppercase alphanumeric characters and hyphens only (`A-Z`, `0-9`, `-`).
- Never reuse a Certificate ID, even if an earlier certificate was revoked.
- Print the Certificate ID below the QR code in the **bottom-right corner** of the issued certificate PDF so holders can locate it easily.

---

## 3. How to Obtain the Permanent Verification URL

Every intern record automatically gets a permanent, shareable verification URL using its `certificateId`:

```text
https://cicadawebsolutions.in/verify/intern.html?id=<CERTIFICATE_ID>
```

Current record:
- **Hari Krishna** — `https://cicadawebsolutions.in/verify/intern.html?id=CWS-INT-2026-1101`

You can also click **Copy Verification Link** on any candidate's verification page to copy their exact URL.

---

## 4. How to Generate a QR Code Using That URL

1. Copy the permanent verification URL (`https://cicadawebsolutions.in/verify/intern.html?id=CWS-INT-2026-0004`).
2. Generate a static QR code pointing to that exact URL (without URL shorteners so the printed certificate stays permanently traceable).
3. Test the QR code with a mobile phone camera before printing or exporting the certificate PDF—scanning it should open the intern's verification page directly without requiring manual ID entry.

---

## 5. How to Attach a PDF Certificate

1. Export the issued certificate as a PDF named after the Certificate ID, e.g. `CWS-INT-2026-0004.pdf`.
2. Place the file inside `verify/certificates/`:
   ```text
   verify/certificates/CWS-INT-2026-0004.pdf
   ```
3. Set `"certificateUrl"` in `verify/data/interns.json`:
   ```json
   "certificateUrl": "certificates/CWS-INT-2026-0004.pdf"
   ```
4. Once configured, the **View Certificate** button appears on the candidate's verification page and opens their PDF certificate directly.

---

## 6. How to Update or Revoke a Certificate

### Update Details
Edit the corresponding object in `verify/data/interns.json` and redeploy. Do not change `certificateId` if a certificate with a QR code has already been distributed.

### Revoke a Certificate
Locate the record in `verify/data/interns.json` and change `"certificateStatus"` from `"valid"` to `"revoked"`:

```json
"certificateStatus": "revoked"
```

When revoked:
- Searching for or scanning the QR code will show a clear **Credential Revoked — This Certificate Is No Longer Valid** notice.
- No verified badge or candidate internship details are displayed.

---

## 7. How to Deploy the Changes

1. Validate `verify/data/interns.json` to ensure valid JSON syntax (no trailing commas or unescaped quotes).
2. Test locally using a static HTTP server (because `fetch("data/interns.json")` requires `http://` or `https://`, not `file://`):
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000/verify/`.
3. Commit and push the updated `verify/` files (including `verify/data/interns.json` and PDFs in `verify/certificates/`) to your static hosting repository / deployment target so they are served at `https://cicadawebsolutions.in/verify/`.
