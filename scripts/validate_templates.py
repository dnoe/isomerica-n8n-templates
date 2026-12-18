#!/usr/bin/env python3
"""Validate Wave 1 n8n workflow templates against Creator Portal hygiene checks."""

import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEFAULT_NODE_RE = re.compile(
    r"^(HTTP Request|IF|Code|Switch|Sticky Note|Webhook|Slack|Google Sheets|Google Drive|Gmail)\d*$",
    re.IGNORECASE,
)
SECRET_PATTERNS = [
    re.compile(r"(?:jhk|mhk|svk|sh|x12|cxl|as2|edf|ch|lds|xer|gps|ocp|zh|r88)_(?:live|test)_[A-Za-z0-9]{8,}"),
    re.compile(r"(?:zzk|zzm|zzhc)_[A-Za-z0-9_-]{8,}"),
    re.compile(r"sk_(?:live|test)_[A-Za-z0-9]{8,}"),
    re.compile(r"whsec_[A-Za-z0-9]{8,}"),
    re.compile(r"xoxb-[A-Za-z0-9-]{10,}"),
]
SIG_CHECK_RE = re.compile(r"sig_valid|x-[a-z0-9-]+-signature", re.IGNORECASE)


def validate_file(path: pathlib.Path) -> list[str]:
    errors: list[str] = []
    raw = path.read_text(encoding="utf-8")

    for pat in SECRET_PATTERNS:
        if pat.search(raw):
            errors.append(f"secret-like pattern matched {pat.pattern!r}")

    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        return [f"invalid JSON: {exc}"]

    if not isinstance(data.get("name"), str) or len(data["name"].strip()) < 10:
        errors.append("missing descriptive top-level workflow name")

    nodes = data.get("nodes")
    if not isinstance(nodes, list) or len(nodes) < 4:
        return errors + ["expected at least 4 nodes"]

    seen_ids: set[str] = set()
    node_names: set[str] = set()
    has_yellow_overview = False
    has_non_sticky = False
    has_hmac_code = False
    webhooks_missing_raw_body: list[str] = []

    for node in nodes:
        nid = str(node.get("id") or "").strip()
        nname = str(node.get("name") or "").strip()
        ntype = str(node.get("type") or "").strip()
        pos = node.get("position")

        if not nid:
            errors.append(f"node {nname!r} missing id")
        elif nid in seen_ids:
            errors.append(f"duplicate node id {nid!r}")
        seen_ids.add(nid)

        if not nname:
            errors.append(f"node id={nid!r} missing name")
        elif nname in node_names:
            errors.append(f"duplicate node name {nname!r}")
        elif DEFAULT_NODE_RE.match(nname):
            errors.append(f"default node name not allowed: {nname!r}")
        node_names.add(nname)

        if not isinstance(pos, list) or len(pos) != 2:
            errors.append(f"node {nname!r} invalid position {pos!r}")

        params = node.get("parameters", {})
        if ntype == "n8n-nodes-base.stickyNote":
            content = str(params.get("content") or "")
            if params.get("color") == 3:
                if "### How it works" in content and "### Setup" in content:
                    has_yellow_overview = True
                else:
                    errors.append(f"yellow stickyNote {nname!r} must include '### How it works' and '### Setup'")
        else:
            has_non_sticky = True

        if ntype == "n8n-nodes-base.code":
            js_code = str(params.get("jsCode") or "")
            if SIG_CHECK_RE.search(js_code):
                if "createHmac" not in js_code or "timingSafeEqual" not in js_code:
                    errors.append(
                        f"code node {nname!r} performs signature check without crypto.createHmac + crypto.timingSafeEqual"
                    )
                else:
                    has_hmac_code = True
        elif ntype == "n8n-nodes-base.webhook":
            opts = params.get("options") if isinstance(params.get("options"), dict) else {}
            if opts.get("rawBody") is not True:
                webhooks_missing_raw_body.append(nname)
        elif ntype == "n8n-nodes-base.httpRequest":
            url = str(params.get("url") or "").strip()
            if not url or not (url.startswith("http://") or url.startswith("https://") or url.startswith("=")):
                errors.append(f"httpRequest node {nname!r} missing valid url: {url!r}")

    if has_hmac_code and webhooks_missing_raw_body:
        for wname in webhooks_missing_raw_body:
            errors.append(f"webhook node {wname!r} must set options.rawBody=true when verifying HMAC signatures")

    if not has_yellow_overview:
        errors.append("missing top-level yellow overview stickyNote (color: 3)")
    if not has_non_sticky:
        errors.append("missing functional nodes")

    connections = data.get("connections")
    if not isinstance(connections, dict) or not connections:
        errors.append("missing connections map")
    else:
        for src_name, branches in connections.items():
            if src_name not in node_names:
                errors.append(f"connection source missing node {src_name!r}")
            for _, outputs in branches.items():
                for group in outputs:
                    for edge in group:
                        dst = edge.get("node")
                        if dst not in node_names:
                            errors.append(f"connection target missing node {dst!r} from {src_name!r}")

    return errors


def main() -> int:
    templates = sorted(ROOT.glob("wave*/*.json"))
    if not templates:
        print("ERROR: no templates found under wave*/*.json", file=sys.stderr)
        return 2

    failures = 0
    for tmpl in templates:
        errs = validate_file(tmpl)
        if errs:
            failures += 1
            print(f"FAIL {tmpl.relative_to(ROOT)}:")
            for e in errs:
                print(f"  - {e}")
        else:
            data = json.loads(tmpl.read_text(encoding="utf-8"))
            print(f"OK   {tmpl.relative_to(ROOT)} | nodes={len(data['nodes'])} | name={data['name']!r}")

    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
