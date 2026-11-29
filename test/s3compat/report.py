#!/usr/bin/env python3
"""Turn a ceph/s3-tests JUnit XML run into docs/s3-compat.md.

usage: report.py junit.xml commit > docs/s3-compat.md
"""
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict

# Feature areas, matched in order against the test name.
AREAS = [
    ("Object Lock / retention", ["object_lock", "retention", "legal_hold"]),
    ("Server-side encryption", ["sse", "encryption", "encrypted"]),
    ("Bucket policy", ["policy"]),
    ("ACLs and grants", ["acl", "grant", "_access_", "owner"]),
    ("Lifecycle", ["lifecycle", "expiration"]),
    ("Versioning", ["versioning", "version", "delete_marker"]),
    ("Multipart upload", ["multipart", "_part"]),
    ("CORS", ["cors"]),
    ("Tagging", ["tagging", "_tags", "tag_"]),
    ("POST object (browser forms)", ["post_object"]),
    ("Presigned URLs", ["presign"]),
    ("Checksums and Content-MD5", ["checksum", "md5", "crc"]),
    ("Conditional requests", ["if_match", "ifmatch", "if_none", "ifnonematch", "modified", "condition"]),
    ("Copy", ["copy"]),
    ("Ranged reads", ["range"]),
    ("Listing", ["list", "prefix", "delimiter", "marker", "continuation", "max_keys", "key_count", "encoding"]),
    ("Logging and notifications", ["logging", "notification", "bucket_log"]),
    ("Bucket operations", ["bucket"]),
    ("Object operations", ["object", "atomic", "put", "get", "head", "delete"]),
]


def area(name):
    n = name.lower()
    for label, keys in AREAS:
        if any(k in n for k in keys):
            return label
    return "Other"


def main():
    path, commit = sys.argv[1], sys.argv[2]
    root = ET.parse(path).getroot()
    results = defaultdict(lambda: {"pass": [], "fail": [], "skip": []})
    for tc in root.iter("testcase"):
        name = tc.get("name").split("[")[0]
        if tc.find("skipped") is not None:
            kind = "skip"
        elif tc.find("failure") is not None or tc.find("error") is not None:
            kind = "fail"
        else:
            kind = "pass"
        results[area(name)][kind].append(name)

    tot = {k: sum(len(r[k]) for r in results.values()) for k in ("pass", "fail", "skip")}
    run = tot["pass"] + tot["fail"]
    out = []
    w = out.append
    w("# S3 compatibility")
    w("")
    w("Lode is tested against [ceph/s3-tests](https://github.com/ceph/s3-tests), the suite Ceph and")
    w(f"other S3 implementations use, at commit `{commit[:12]}`. This page is generated from a full run")
    w("of `s3tests/functional/test_s3.py` by `make s3compat-report`; the passing cases are pinned in")
    w("`test/s3compat/tests.txt` and run on every pull request, so a regression fails CI.")
    w("")
    w(f"**{tot['pass']} of {run} cases pass** ({100 * tot['pass'] / max(run, 1):.0f}%). "
      f"{tot['skip']} more are skipped by the suite itself (features it marks as optional or AWS-only).")
    w("")
    unsupported = {"Object Lock / retention", "Server-side encryption", "Bucket policy", "ACLs and grants",
                   "CORS", "POST object (browser forms)", "Logging and notifications"}
    sp = sum(len(r["pass"]) for a, r in results.items() if a not in unsupported)
    sf = sum(len(r["fail"]) for a, r in results.items() if a not in unsupported)
    w(f"Leaving out the areas Lode does not implement yet (listed below), **{sp} of {sp + sf} pass** "
      f"({100 * sp / max(sp + sf, 1):.0f}%).")
    w("")
    w("| Area | Pass | Fail | Pass rate |")
    w("|---|---:|---:|---:|")
    order = [a for a, _ in AREAS] + ["Other"]
    for a in order:
        r = results.get(a)
        if not r or not (r["pass"] or r["fail"]):
            continue
        n = len(r["pass"]) + len(r["fail"])
        w(f"| {a} | {len(r['pass'])} | {len(r['fail'])} | {100 * len(r['pass']) / n:.0f}% |")
    w("")
    w("## Not supported in v0.1.0")
    w("")
    w("These areas fail by design in this release; requests return `NotImplemented` or are ignored:")
    w("")
    w("- Server-side encryption (SSE-S3, SSE-KMS, SSE-C). Use encrypted disks or client-side encryption.")
    w("- Bucket policies, Object Lock, CORS, website hosting, logging and notifications.")
    w("- ACLs beyond canned `private`: every authenticated key owns every bucket.")
    w("- POST object (browser form uploads).")
    w("")
    w("## Every case by area")
    w("")
    for a in order:
        r = results.get(a)
        if not r or not (r["pass"] or r["fail"]):
            continue
        w(f"<details><summary><b>{a}</b>: {len(r['pass'])} pass, {len(r['fail'])} fail</summary>")
        w("")
        for name in sorted(r["pass"]):
            w(f"- ✅ `{name}`")
        for name in sorted(r["fail"]):
            w(f"- ❌ `{name}`")
        w("")
        w("</details>")
        w("")
    print("\n".join(out))


if __name__ == "__main__":
    main()
