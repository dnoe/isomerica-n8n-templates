# Isomerica Labs — n8n Workflow Templates

Import-ready n8n workflow templates connecting B2B finance, EU e-invoicing, bank statement parsing, and webhook reliability APIs to standard n8n nodes (Google Drive, Google Sheets, Slack, Gmail, Stripe).

Every template is validated to include:
- Top-left yellow overview sticky notes (*How it works*, *Setup*, *Customization*)
- Clean left-to-right node layout and descriptive node names
- Zero hardcoded API keys (standard n8n Bearer Auth / OAuth2 credential stubs)
- Error branches for balance/schema validation failures

---

## Wave 1 Templates

### 1. Automated BAI2, MT940 & `camt.053` Bank Statement Reconciliation (`record88.dev`)
- **File:** [`wave1/02-bank-statement-reconciliation-mt940-camt053-record88.json`](wave1/02-bank-statement-reconciliation-mt940-camt053-record88.json)
- **Import from URL:** `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave1/02-bank-statement-reconciliation-mt940-camt053-record88.json`
- **What it does:** Watches a Google Drive folder for incoming BAI2, SWIFT MT940 (`:86:`), ISO 20022 `camt.053`, or NACHA files, normalizes transactions into deterministic `int64` minor units via [`record88.dev`](https://record88.dev) with `X-Strict-Reconcile: true`, routes checksum/balance errors to Slack, upserts rows into Google Sheets matching on `idempotency_hash` (preventing duplicate rows), and alerts Finance on incoming wires `>= $10,000`.

### 2. Stripe Invoice to ZUGFeRD 2.5.2 / Factur-X Auto-Archiver (`zughook.dev`)
- **File:** [`wave1/03-stripe-to-zugferd-2-5-auto-archiver-zughook.json`](wave1/03-stripe-to-zugferd-2-5-auto-archiver-zughook.json)
- **Import from URL:** `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave1/03-stripe-to-zugferd-2-5-auto-archiver-zughook.json`
- **What it does:** Listens for Stripe `invoice.finalized`, filters EU / VAT / `Leitweg-ID` invoices, renders a KoSIT-validated ZUGFeRD 2.5.2 PDF/A-3b with embedded XML via [`zughook.dev`](https://zughook.dev) (swap `?profile=xrechnung-3.0` for B2G XML), routes EN 16931 validation errors to Slack, archives the PDF/A-3 to Google Drive, emails the customer via Gmail, and logs the Drive URL in Google Sheets.

### 3. Zero-Duplicate Payment & Lead Webhook Router (`sievehook.dev` + `spoolhook.dev`)
- **File:** [`wave1/01-zero-duplicate-webhook-router-sievehook-spoolhook.json`](wave1/01-zero-duplicate-webhook-router-sievehook-spoolhook.json)
- **Import from URL:** `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave1/01-zero-duplicate-webhook-router-sievehook-spoolhook.json`
- **What it does:** Filters sandbox/test traffic and `$0` events at the edge via [`sievehook.dev`](https://sievehook.dev) (`200 OK` with zero egress), buffers clean survivors in AES-256-GCM encrypted per-customer FIFO queues via [`spoolhook.dev`](https://spoolhook.dev), routes high-value events (`>= $500`) to Slack + Google Sheets, and replies `200 OK` to immediately crypto-shred the payload. Includes a one-time manual setup track for provisioning the queue and filter route.

---

## Quick Import Instructions

1. In n8n, open a workflow and choose **Workflow menu (`...`) → Import from URL...** (or **Import from File...**).
2. Paste one of the raw GitHub `.json` URLs above.
3. Follow the instructions inside the yellow top-left **Workflow Overview Note** to attach your sandbox credentials and destination IDs.

## Local Validation

```bash
python3 scripts/validate_templates.py
```

## License

[MIT](LICENSE)
