# Benchmarks

Numbers from the `report` workflow on a GitHub-hosted `ubuntu-latest` runner
(4 vCPUs, shared SSD), so treat them as a floor, not a ceiling. Reproduce with
`make up && make warp` and `make bench`.

## S3 throughput (warp)

[MinIO warp](https://github.com/minio/warp) against the `make up` cluster:
one Adit, six veins in two zones, replication 3 (`W=2`), all on the
same runner. 4 MiB objects, 16 concurrent clients, 1 minute per run.

| Operation | Throughput | Objects/s | p50 latency | p99 latency |
|---|---:|---:|---:|---:|
| PUT | 411 MiB/s | 103 | 152 ms | 280 ms |
| GET | 651 MiB/s | 163 | 95 ms | 193 ms |
| Mixed (45% GET, 15% PUT, 30% STAT, 10% DELETE) | 463 MiB/s | 193 | | |

PUT throughput is client bytes: each byte is chunked, hashed and written to
three veins with fsync before the ack, all on one 4-vCPU machine.

## Hot paths (Go benchmarks)

Median of 6 runs, same runner.

| Benchmark | What it measures | Throughput |
|---|---|---:|
| `BenchmarkSum4MiB` | BLAKE3 of one 4 MiB nugget | 2.4 GB/s |
| `BenchmarkChunker64MiB` | FastCDC content-defined chunking | 1.6 GB/s |
| `BenchmarkEncode4p2` | Reed–Solomon 4+2 encode of a 4 MiB nugget | 950 MB/s |
| `BenchmarkDecodeDegraded4p2` | Rebuild with two data shards missing, then verify | 1.8 GB/s |
| `BenchmarkPut1MiB` | Vein write: append, fsync, index sync | 400 MB/s |
| `BenchmarkGet1MiB` | Vein read with BLAKE3 verification | 2.0 GB/s |

## Regression gate

Every pull request runs these benchmarks on the base and the head commit,
interleaved, and fails if any median time per op grows by more than 30%
(`test/bench/regress`). Run it locally with:

```bash
git stash; make bench > base.txt; git stash pop; make bench > head.txt
make bench-compare BASE=base.txt HEAD=head.txt
```
