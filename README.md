# Isomerica Labs — n8n Workflow Templates

Import-ready n8n workflow templates connecting B2B compliance, EU e-invoicing, bank statement reconciliation, telemetry gateways, and zero-custody webhook reliability APIs to standard n8n nodes (Google Drive, Google Sheets, Slack, Gmail, Stripe).

Every template is validated to include:
- Top-left yellow overview sticky notes (*How it works*, *Setup*, *Customization*)
- Clean left-to-right node layout and descriptive node names
- Zero hardcoded API keys (standard n8n Bearer Auth / OAuth2 credential stubs)
- Error branches for balance, schema, and signature failures

---

## Wave 1 — Flagship Multi-Stage Pipeline & High-Demand Finance

0. **Fault-Tolerant Multi-Provider Webhook Pipeline (`sievehook.dev` + `maphook.dev` + `spoolhook.dev`)** *(Featured Flagship — 33 functional nodes)*
   - File: [`wave1/04-fault-tolerant-multi-provider-webhook-pipeline.json`](wave1/04-fault-tolerant-multi-provider-webhook-pipeline.json)
   - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave1/04-fault-tolerant-multi-provider-webhook-pipeline.json`
   - Includes one-click 3-stage edge provisioning (`SieveHook → MapHook → SpoolHook`), live HMAC verification, CRM Google Sheet enrichment, 4-way revenue/refund/dispute/lifecycle routing, VIP Slack + Gmail receipt branching, retry-aware `200`/`500` responses, and hourly DLQ monitoring + one-click replay.
1. **Automated BAI2, MT940 & `camt.053` Bank Statement Reconciliation (`record88.dev`)**
   - File: [`wave1/02-bank-statement-reconciliation-mt940-camt053-record88.json`](wave1/02-bank-statement-reconciliation-mt940-camt053-record88.json)
   - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave1/02-bank-statement-reconciliation-mt940-camt053-record88.json`
2. **Stripe Invoice to ZUGFeRD 2.5.2 / Factur-X Auto-Archiver (`zughook.dev`)**
   - File: [`wave1/03-stripe-to-zugferd-2-5-auto-archiver-zughook.json`](wave1/03-stripe-to-zugferd-2-5-auto-archiver-zughook.json)
   - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave1/03-stripe-to-zugferd-2-5-auto-archiver-zughook.json`
3. **Zero-Duplicate Payment & Lead Webhook Router (`sievehook.dev` + `spoolhook.dev`)**
   - File: [`wave1/01-zero-duplicate-webhook-router-sievehook-spoolhook.json`](wave1/01-zero-duplicate-webhook-router-sievehook-spoolhook.json)
   - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave1/01-zero-duplicate-webhook-router-sievehook-spoolhook.json`

---

## Wave 2 — B2B EDI & Procurement Intake

4. **EDI X12 850 PO to Google Sheets & 997 Ack (`x12hook.dev`)**
   - File: [`wave2/04-x12-850-po-to-sheets-and-997-ack-x12hook.json`](wave2/04-x12-850-po-to-sheets-and-997-ack-x12hook.json)
   - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave2/04-x12-850-po-to-sheets-and-997-ack-x12hook.json`
5. **Ariba & Coupa cXML PO Approval Router (`cxmlhook.dev`)**
   - File: [`wave2/05-ariba-coupa-cxml-po-approval-router-cxmlhook.json`](wave2/05-ariba-coupa-cxml-po-approval-router-cxmlhook.json)
   - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave2/05-ariba-coupa-cxml-po-approval-router-cxmlhook.json`
6. **AS2 Trading Partner Document Intake & MDN Audit Trail (`as2hook.dev`)**
   - File: [`wave2/06-as2-trading-partner-intake-and-mdn-audit-as2hook.json`](wave2/06-as2-trading-partner-intake-and-mdn-audit-as2hook.json)
   - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave2/06-as2-trading-partner-intake-and-mdn-audit-as2hook.json`
7. **UN/EDIFACT ORDERS & INVOIC Parser + CONTRL Ack (`edifacthook.dev`)**
   - File: [`wave2/07-edifact-orders-invoic-warehouse-router-edifacthook.json`](wave2/07-edifact-orders-invoic-warehouse-router-edifacthook.json)
   - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave2/07-edifact-orders-invoic-warehouse-router-edifacthook.json`

---

## Wave 3 — Logistics, Legal & Construction

8. **Air Cargo FWB/FSU Milestone Tracker & ICS2 Alerting (`cargohook.dev`)**
   - File: [`wave3/08-air-cargo-fwb-fsu-milestone-alerts-cargohook.json`](wave3/08-air-cargo-fwb-fsu-milestone-alerts-cargohook.json)
   - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave3/08-air-cargo-fwb-fsu-milestone-alerts-cargohook.json`
9. **LEDES 1998B Legal e-Billing Pre-Flight Auditor & Rejector (`ledeshook.dev`)**
   - File: [`wave3/09-ledes-1998b-legal-ebilling-preflight-auditor-ledeshook.json`](wave3/09-ledes-1998b-legal-ebilling-preflight-auditor-ledeshook.json)
   - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave3/09-ledes-1998b-legal-ebilling-preflight-auditor-ledeshook.json`
10. **Primavera P6 `.xer` DCMA 14-Point Health Check (`xerhook.dev`)**
    - File: [`wave3/10-primavera-p6-xer-dcma-14-point-health-check-xerhook.json`](wave3/10-primavera-p6-xer-dcma-14-point-health-check-xerhook.json)
    - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave3/10-primavera-p6-xer-dcma-14-point-health-check-xerhook.json`
11. **Fleet GPS Geofence & Speeding Alert Pipeline (`gpshook.dev`)**
    - File: [`wave3/11-fleet-gps-geofence-and-speeding-alerts-gpshook.json`](wave3/11-fleet-gps-geofence-and-speeding-alerts-gpshook.json)
    - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave3/11-fleet-gps-geofence-and-speeding-alerts-gpshook.json`

---

## Wave 4 — EV Charging, ZFS Infrastructure & Edge Dedupe

12. **EV Charger OCPP Session Billing & Fault Triage (`ocpphook.dev`)**
    - File: [`wave4/12-ev-charger-ocpp-session-billing-and-fault-triage-ocpphook.json`](wave4/12-ev-charger-ocpp-session-billing-and-fault-triage-ocpphook.json)
    - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave4/12-ev-charger-ocpp-session-billing-and-fault-triage-ocpphook.json`
13. **ZFS Replication Dead-Man's Switch & Dual-WAN Alerts (`zpoolzebra.net`)**
    - File: [`wave4/13-zfs-replication-dead-man-switch-alerting-zpoolzebra.json`](wave4/13-zfs-replication-dead-man-switch-alerting-zpoolzebra.json)
    - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave4/13-zfs-replication-dead-man-switch-alerting-zpoolzebra.json`
14. **GCS File Upload Content-Hash Deduplicator (`sievehook.dev` 0-Byte CRC32C)**
    - File: [`wave4/14-gcs-file-upload-content-hash-deduplicator-sievehook.json`](wave4/14-gcs-file-upload-content-hash-deduplicator-sievehook.json)
    - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave4/14-gcs-file-upload-content-hash-deduplicator-sievehook.json`
15. **Cross-Protocol 3-Way Match Reconciler (`joinhook.dev` PO + ASN + Invoice)**
    - File: [`wave4/15-cross-protocol-3way-match-reconciler-joinhook.json`](wave4/15-cross-protocol-3way-match-reconciler-joinhook.json)
    - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave4/15-cross-protocol-3way-match-reconciler-joinhook.json`
16. **EU Battery Passport Annex XIII Validation, Role Split & GS1 QR (`dpphook.dev`)**
    - File: [`wave4/16-eu-battery-passport-annex-xiii-compliance-split-and-qr-dpphook.json`](wave4/16-eu-battery-passport-annex-xiii-compliance-split-and-qr-dpphook.json)
    - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave4/16-eu-battery-passport-annex-xiii-compliance-split-and-qr-dpphook.json`
17. **DSCSA EPCIS 2.0 Aggregation Verifier & Quarantine Router (`epcishook.dev`)**
    - File: [`wave4/17-dscsa-epcis-2-0-aggregation-verifier-and-quarantine-epcishook.json`](wave4/17-dscsa-epcis-2-0-aggregation-verifier-and-quarantine-epcishook.json)
    - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave4/17-dscsa-epcis-2-0-aggregation-verifier-and-quarantine-epcishook.json`
18. **Rail CLM Demurrage Exposure & AEI Telemetry Alerts (`railhook.dev`)**
    - File: [`wave4/18-rail-clm-demurrage-and-aei-telemetry-alerts-railhook.json`](wave4/18-rail-clm-demurrage-and-aei-telemetry-alerts-railhook.json)
    - Import URL: `https://raw.githubusercontent.com/dnoe/isomerica-n8n-templates/main/wave4/18-rail-clm-demurrage-and-aei-telemetry-alerts-railhook.json`

---

## Quick Import & Local Validation

1. In n8n, choose **Workflow menu (`...`) → Import from URL...** and paste any `raw.githubusercontent.com` link above.
2. Follow the yellow top-left **Workflow Overview Note** to attach your sandbox credentials and destination sheet/folder IDs.
3. Validate locally:
   ```bash
   python3 scripts/validate_templates.py
   ```

## SDKs, API Collections & Other No-Code Connectors

- **TypeScript & Python SDKs + Make.com & Zapier Connectors:** [`github.com/dnoe/isomerica-sdks`](https://github.com/dnoe/isomerica-sdks) (zero-dependency typed SDKs for all 15 services with HMAC webhook verification, 16 Make.com blueprints, and 15 Zapier Platform CLI apps).
- **Postman v2.1 & Bruno v1 Collections:** Available directly on every service at `https://<service>.dev/postman.json` and `https://<service>.dev/bruno.json` (`?download=1` for attachment download).

## License

[MIT](LICENSE)
