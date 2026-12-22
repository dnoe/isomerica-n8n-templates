import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');

function loadTemplate(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

function getNode(d, id) {
  const n = d.nodes.find((x) => x.id === id);
  assert.ok(n, `missing node ${id}`);
  return n;
}

async function runCode(jsCode, items, env) {
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  const fn = new AsyncFunction('require', '$input', '$env', jsCode);
  const ctx = {
    helpers: {
      async getBinaryDataBuffer(idx, prop) {
        const b = items[idx]?.binary?.[prop]?.data;
        if (!b) throw new Error('no binary');
        return Buffer.from(b, 'base64');
      },
    },
  };
  return fn.call(ctx, require, { all: () => items }, env);
}

function signTS(secret, rawBuf, tsSec) {
  const hex = crypto
    .createHmac('sha256', secret)
    .update(Buffer.concat([Buffer.from(`${tsSec}.`, 'utf8'), rawBuf]))
    .digest('hex');
  return `t=${tsSec},v1=${hex}`;
}

function signZebra(secret, rawBuf) {
  return 'sha256=' + crypto.createHmac('sha256', secret).update(rawBuf).digest('hex');
}

const nowSec = Math.floor(Date.now() / 1000);
const secret = 'test-signing-key-for-ci-only-0123456789';

const tsTemplates = [
  {
    rel: 'wave1/01-zero-duplicate-webhook-router-sievehook-spoolhook.json',
    wh: 'wh-receive-01',
    code: 'code-verify-01',
    envVar: 'SPOOLHOOK_WEBHOOK_SECRET',
    sigHeader: 'x-spoolhook-signature',
    payload: { type: 'invoice.paid', data: { object: { amount_paid: 60000, currency: 'usd' } } },
    okCheck: (res) => res[0].json.sig_valid === true && res[0].json.tier === 'high_value',
    badCheck: (res) => res[0].json.sig_valid === false && res[0].json.tier === 'invalid',
  },
  {
    rel: 'wave1/04-fault-tolerant-multi-provider-webhook-pipeline.json',
    wh: 'wh-receive-04',
    code: 'code-verify-04',
    envVar: 'SPOOLHOOK_WEBHOOK_SECRET',
    sigHeader: 'x-spoolhook-signature',
    payload: { event_id: 'evt_1', event_type: 'payment.succeeded', amount_cents: 5000 },
    okCheck: (res) => res[0].json.sig_valid === true,
    badCheck: (res) => res[0].json.sig_valid === false,
  },
  {
    rel: 'wave2/06-as2-trading-partner-intake-and-mdn-audit-as2hook.json',
    wh: 'wh-as2-06',
    code: 'code-as2-06',
    envVar: 'AS2HOOK_WEBHOOK_SECRET',
    sigHeader: 'x-as2hook-signature',
    payload: { event: 'as2.message.received', message_id: 'm1', disposition: 'automatic-action/MDN-sent-automatically; processed', signature_verified: true, payload_type: 'application/edi-x12' },
    okCheck: (res) => res[0].json.sig_ok === true && res[0].json.verified === true,
    badCheck: (res) => res[0].json.sig_ok === false && res[0].json.verified === false,
  },
  {
    rel: 'wave3/11-fleet-gps-geofence-and-speeding-alerts-gpshook.json',
    wh: 'wh-gps-11',
    code: 'code-gps-11',
    envVar: 'GPSHOOK_WEBHOOK_SECRET',
    sigHeader: 'x-gpshook-signature',
    payload: [{ imei: '12345', speed_kmh: 130 }],
    okCheck: (res) => res.length === 1 && res[0].json.sig_ok === true && res[0].json.is_violation === true,
    badCheck: (res) => res.length === 1 && res[0].json.sig_ok === false && res[0].json.is_violation === false,
  },
  {
    rel: 'wave4/12-ev-charger-ocpp-session-billing-and-fault-triage-ocpphook.json',
    wh: 'wh-ocpp-12',
    code: 'code-ocpp-12',
    envVar: 'OCPPHOOK_WEBHOOK_SECRET',
    sigHeader: 'x-ocpphook-signature',
    payload: [{ event_type: 'session.stopped', charge_point_id: 'CP-1', metrics: { session_energy_wh: 4200 } }],
    okCheck: (res) => res.length === 1 && res[0].json.sig_ok === true && res[0].json.route === 'billing',
    badCheck: (res) => res.length === 1 && res[0].json.sig_ok === false && res[0].json.route === 'invalid',
  },
  {
    rel: 'wave4/14-gcs-file-upload-content-hash-deduplicator-sievehook.json',
    wh: 'wh-gcs-14',
    code: 'code-gcs-14',
    envVar: 'SIEVEHOOK_WEBHOOK_SECRET',
    sigHeader: 'x-sievehook-signature',
    payload: { file_url: 'https://storage.googleapis.com/b/f.pdf' },
    okCheck: (res) => res[0].json.sig_valid === true,
    badCheck: (res) => res[0].json.sig_valid === false,
  },
];

for (const tc of tsTemplates) {
  const d = loadTemplate(tc.rel);
  assert.equal(getNode(d, tc.wh).parameters.options?.rawBody, true, `${tc.rel} must enable rawBody: true`);
  const js = getNode(d, tc.code).parameters.jsCode;
  const rawBuf = Buffer.from(JSON.stringify(tc.payload), 'utf8');
  const env = { [tc.envVar]: secret };

  // Valid signature passes
  const okItem = {
    json: { headers: { [tc.sigHeader]: signTS(secret, rawBuf, nowSec) }, body: tc.payload },
    binary: { data: { data: rawBuf.toString('base64') } },
  };
  assert.ok(tc.okCheck(await runCode(js, [okItem], env)), `${tc.rel} failed valid HMAC`);

  // Forged t=0,v1=0000... rejected
  const forged = {
    json: { headers: { [tc.sigHeader]: 't=0,v1=' + '0'.repeat(64) }, body: tc.payload },
    binary: { data: { data: rawBuf.toString('base64') } },
  };
  assert.ok(tc.badCheck(await runCode(js, [forged], env)), `${tc.rel} accepted forged signature`);

  // Stale timestamp (>300s) rejected
  const stale = {
    json: { headers: { [tc.sigHeader]: signTS(secret, rawBuf, nowSec - 600) }, body: tc.payload },
    binary: { data: { data: rawBuf.toString('base64') } },
  };
  assert.ok(tc.badCheck(await runCode(js, [stale], env)), `${tc.rel} accepted stale timestamp`);

  // Tampered body rejected
  const tamperedBuf = Buffer.from(JSON.stringify(tc.payload) + ' ', 'utf8');
  const tampered = {
    json: { headers: { [tc.sigHeader]: signTS(secret, rawBuf, nowSec) }, body: tc.payload },
    binary: { data: { data: tamperedBuf.toString('base64') } },
  };
  assert.ok(tc.badCheck(await runCode(js, [tampered], env)), `${tc.rel} accepted tampered body`);

  // Missing secret fails closed
  assert.ok(tc.badCheck(await runCode(js, [okItem], {})), `${tc.rel} failed open without secret`);
}

// wave4/13 ZpoolZebra raw HMAC (sha256=<hex>)
{
  const d = loadTemplate('wave4/13-zfs-replication-dead-man-switch-alerting-zpoolzebra.json');
  assert.equal(getNode(d, 'wh-zz-13').parameters.options?.rawBody, true);
  const js = getNode(d, 'code-zz-13').parameters.jsCode;
  const payload = { kind: 'pool_degraded', severity: 'critical', tenant: 'acme' };
  const rawBuf = Buffer.from(JSON.stringify(payload), 'utf8');
  const env = { ZPOOLZEBRA_WEBHOOK_SECRET: secret };
  const ok = await runCode(js, [{ json: { headers: { 'x-zpoolzebra-signature': signZebra(secret, rawBuf) }, body: payload }, binary: { data: { data: rawBuf.toString('base64') } } }], env);
  assert.equal(ok[0].json.sig_valid, true);
  assert.equal(ok[0].json.critical, true);
  const bad = await runCode(js, [{ json: { headers: { 'x-zpoolzebra-signature': 'sha256=' + '0'.repeat(64) }, body: payload }, binary: { data: { data: rawBuf.toString('base64') } } }], env);
  assert.equal(bad[0].json.sig_valid, false);
  assert.equal(bad[0].json.critical, false);
  assert.equal(d.connections['Verify ZpoolZebra HMAC Signature'].main[1][0].node, 'Respond 401 Invalid Signature');
}

// wave2/05 headerAuth
{
  const d = loadTemplate('wave2/05-ariba-coupa-cxml-po-approval-router-cxmlhook.json');
  assert.equal(getNode(d, 'wh-cxml-05').parameters.authentication, 'headerAuth');
}

// wave2/06 false HMAC branch skips Slack and goes straight to 401; MDN failure alerts Slack then returns 200
{
  const d = loadTemplate('wave2/06-as2-trading-partner-intake-and-mdn-audit-as2hook.json');
  assert.equal(d.connections['Verify Webhook HMAC Signature'].main[1][0].node, 'Respond 401 Verification Error');
  assert.equal(d.connections['Alert EDI Team on AS2 Failure'].main[0][0].node, 'Respond 200 Failure Alerted');
  assert.equal(getNode(d, 'resp-alerted-06').parameters.options?.responseCode, 200);
  const js = getNode(d, 'code-as2-06').parameters.jsCode;
  assert.ok(!js.includes('body.mdn_status'), 'wave2/06 must not inspect non-existent body.mdn_status');

  const env = { AS2HOOK_WEBHOOK_SECRET: secret };
  for (const tc of [
    {
      name: 'negative disposition',
      headers: { 'x-as2hook-event': 'as2.message.received' },
      body: { message_id: 'm-err', disposition: 'processed/Error: authentication-failed', signature_verified: false, payload_type: 'application/edi-x12' },
      wantVerified: false,
    },
    {
      name: 'async mdn mic mismatch',
      headers: { 'x-as2hook-event': 'as2.mdn.received' },
      body: { original_message_id: 'm-orig', received_mic: 'AAA=, sha-256', mic_matched: false, signature_verified: true, disposition: 'processed' },
      wantVerified: false,
    },
    {
      name: 'async mdn verified',
      headers: { 'x-as2hook-event': 'as2.mdn.received' },
      body: { original_message_id: 'm-ok', received_mic: 'AAA=, sha-256', mic_matched: true, signature_verified: true, disposition: 'automatic-action/MDN-sent-automatically; processed' },
      wantVerified: true,
    },
  ]) {
    const rawBuf = Buffer.from(JSON.stringify(tc.body), 'utf8');
    const item = {
      json: { headers: { ...tc.headers, 'x-as2hook-signature': signTS(secret, rawBuf, nowSec) }, body: tc.body },
      binary: { data: { data: rawBuf.toString('base64') } },
    };
    const res = await runCode(js, [item], env);
    assert.equal(res[0].json.sig_ok, true, `${tc.name} sig_ok`);
    assert.equal(res[0].json.verified, tc.wantVerified, `${tc.name} verified`);
  }
}

// NIT-1010 wave4/14 uses uri_jsonpath + allowed_buckets
{
  const d = loadTemplate('wave4/14-gcs-file-upload-content-hash-deduplicator-sievehook.json');
  const body = getNode(d, 'http-create-gcs-14').parameters.jsonBody;
  assert.ok(body.includes('"uri_jsonpath"'), 'wave4/14 must use uri_jsonpath');
  assert.ok(!body.includes('"url_jsonpath"'), 'wave4/14 must not use invalid url_jsonpath');
  assert.ok(body.includes('"allowed_buckets"'), 'wave4/14 must include allowed_buckets');
  assert.equal(d.connections['Verify SieveHook HMAC Signature'].main[1][0].node, 'Respond 401 Invalid Signature');
}

// NIT-1030 wave1/01 & wave1/04
{
  const d1 = loadTemplate('wave1/01-zero-duplicate-webhook-router-sievehook-spoolhook.json');
  assert.ok(getNode(d1, 'http-create-sieve-01').parameters.jsonBody.includes('{{ $json.ingest_url }}'));

  const d4 = loadTemplate('wave1/04-fault-tolerant-multi-provider-webhook-pipeline.json');
  assert.equal(getNode(d4, 'sheets-crm-04').alwaysOutputData, true);
  assert.ok(getNode(d4, 'http-create-map-04').parameters.jsonBody.includes('{{ $json.ingest_url }}'));
  const sum = getNode(d4, 'set-summary-04').parameters.assignments.assignments.find((a) => a.id === 'sum-spool-id');
  assert.ok(sum.value.includes('.queue.id'));
  const dlqJs = getNode(d4, 'code-dlq-sum-04').parameters.jsCode;
  assert.ok(dlqJs.includes('last_status') && !dlqJs.includes('status_code'));
}

// NIT-CMK wave1/04 hardening (single responder, retryOnFail: false, executionTimeout < 15s, minor-unit currency, X-SpoolHook-Event-Id & X-SpoolHook-Replay)
{
  const d4 = loadTemplate('wave1/04-fault-tolerant-multi-provider-webhook-pipeline.json');

  // 1. Single deterministic Respond to Webhook node and no continueErrorOutput on Sheets nodes
  const responders = d4.nodes.filter((n) => n.type === 'n8n-nodes-base.respondToWebhook');
  assert.equal(responders.length, 1, 'wave1/04 must have exactly 1 Respond to Webhook node');
  const sheetsNodes = d4.nodes.filter((n) => n.type === 'n8n-nodes-base.googleSheets');
  assert.ok(sheetsNodes.length >= 5, 'wave1/04 expected 5 Google Sheets nodes');
  for (const s of sheetsNodes) {
    assert.equal(s.retryOnFail, false, `Sheets node ${s.id} must explicitly set retryOnFail: false`);
    assert.notEqual(s.onError, 'continueErrorOutput', `Sheets node ${s.id} must not use continueErrorOutput`);
  }

  // 2. Explicit workflow executionTimeout strictly below SpoolHook's 15s delivery timeout
  assert.equal(typeof d4.settings?.executionTimeout, 'number', 'wave1/04 must set numeric settings.executionTimeout');
  assert.ok(d4.settings.executionTimeout > 0 && d4.settings.executionTimeout < 15, 'wave1/04 executionTimeout must be < 15s');

  // 3. Minor-unit currency (USD 2-dec, JPY 0-dec, KWD 3-dec) + X-SpoolHook-Event-Id + X-SpoolHook-Replay
  const js = getNode(d4, 'code-verify-04').parameters.jsCode;
  const env = { SPOOLHOOK_WEBHOOK_SECRET: secret };
  for (const tc of [
    { amount_minor: 5000, currency: 'usd', wantFmt: '50.00 USD', wantDecimals: 2, wantHigh: false },
    { amount_minor: 50000, currency: 'usd', wantFmt: '500.00 USD', wantDecimals: 2, wantHigh: true },
    { amount_minor: 5000, currency: 'jpy', wantFmt: '5000 JPY', wantDecimals: 0, wantHigh: true },
    { amount_minor: 1250, currency: 'kwd', wantFmt: '1.250 KWD', wantDecimals: 3, wantHigh: false },
  ]) {
    const payload = { event_id: 'evt_src', event_type: 'payment_succeeded', amount_minor: tc.amount_minor, currency: tc.currency };
    const rawBuf = Buffer.from(JSON.stringify(payload), 'utf8');
    const item = {
      json: {
        headers: {
          'x-spoolhook-signature': signTS(secret, rawBuf, nowSec),
          'x-spoolhook-event-id': 'evt_spool_123',
          'x-spoolhook-replay': 'true',
          'x-spoolhook-replay-count': '2',
        },
        body: payload,
      },
      binary: { data: { data: rawBuf.toString('base64') } },
    };
    const res = await runCode(js, [item], env);
    const out = res[0].json;
    assert.equal(out.sig_valid, true);
    assert.equal(out.amount_minor, tc.amount_minor);
    assert.equal(out.currency, tc.currency.toUpperCase());
    assert.equal(out.currency_minor_units, tc.wantDecimals);
    assert.equal(out.amount_formatted, tc.wantFmt);
    assert.equal(out.is_high_value, tc.wantHigh);
    assert.equal(out.spoolhook_event_id, 'evt_spool_123');
    assert.equal(out.idempotency_key, 'evt_spool_123');
    assert.equal(out.is_replay, true);
    assert.equal(out.replay_count, 2);
  }
}

console.log('ALL N8N TEMPLATE SECURITY & CONTRACT CHECKS PASSED');
