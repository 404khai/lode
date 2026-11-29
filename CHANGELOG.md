# Changelog

## 0.1.0

The first release of Lode: a self-hostable, S3-compatible distributed object
store with an MCP server for agents.

- **S3 API (Adit):** buckets, objects, range and conditional reads, multipart
  uploads, versioning and delete markers, copy, tagging, lifecycle rules and
  SigV4 (header and presigned). Passes the ceph/s3-tests cases listed in
  [docs/s3-compat.md](docs/s3-compat.md).
- **Storage (Vein):** content-defined chunks (FastCDC) addressed by BLAKE3,
  deduplicated cluster-wide; append-only segments with a Pebble index; every
  read re-hashed so corruption is an error, never wrong bytes.
- **Durability:** replication with a write quorum, or Reed–Solomon erasure
  coding per bucket (e.g. 4+2); failure-domain-aware placement (hrw,
  zone-spread, capacity-weighted, pinned) and rebalancing.
- **Self-healing:** phi-accrual failure detection (Canary), a leased repair
  queue in Postgres, throttled repair (Smelter), background scrubbing (Assay),
  vein draining, garbage collection with a 24 h grace window (Tailings).
- **Quotas and lifecycle (Claim, Strata):** per-bucket and per-key byte and
  object limits; expiration, noncurrent-version expiry, abandoned multipart
  cleanup and transitions between replication and erasure coding.
- **Foreman:** an MCP server (stdio and streamable HTTP) for agents to inspect
  and operate the cluster; write tools need `-allow-write`.
- **Lantern:** a live cluster explorer: topology, shard placement, repair
  flows and an event timeline.
- **Hardening:** TLS for every listener and mutual TLS between Adit and veins,
  with certificates reloaded on change; fuzz tests for the S3 request parsers,
  erasure-coded shard decoding, chunking and the vein index; kill -9 crash
  consistency tests for the vein store; benchmarks with a regression gate in CI.
- **Release:** binaries for Linux and macOS (amd64, arm64) and multi-arch images
  on GHCR, signed with cosign (keyless) and shipped with SBOMs and provenance.
