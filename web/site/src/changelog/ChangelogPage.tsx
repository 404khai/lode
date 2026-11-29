import { Fragment, useEffect, useState } from 'react'
import { Ore, type OreKind } from '../docs/Ore'
import '../docs/docs.css'
import './changelog.css'

const REPO = 'https://github.com/404khai/lode'
const PR = `${REPO}/pull/`

type Tag = 'Hardening' | 'Agents' | 'Durability' | 'Storage' | 'S3' | 'Site' | 'Foundation'

type Entry = {
  /** the release that shipped it */
  release: string
  date: string // ISO, the day the PR merged
  title: string
  tag: Tag
  lede: string
  items: { title: string; body: string; pr: number }[]
  art?: OreKind
}

/** Newest first. Dates are when each release was tagged. */
const RELEASES = [{ version: '0.1.0', date: '2026-11-29' }]

// From the merged PRs on main.
const ENTRIES: Entry[] = [
  {
    release: '0.1.0',
    date: '2026-11-29',
    title: 'Hardened for release, and signed',
    tag: 'Hardening',
    lede: 'Fuzzing, kill -9 crash tests, TLS everywhere, a benchmark gate and signed artifacts: the work that makes v0.1.0 something you can run.',
    items: [
      { title: 'TLS and mutual TLS', body: 'HTTPS for the S3 API, Foreman and Lantern; mutual TLS between Adit and veins. Certificates are re-read when their files change, so they rotate without a restart.', pr: 14 },
      { title: 'Fuzzing', body: 'Range headers, SigV4 credentials, aws-chunked bodies, erasure-coded shards, chunking and the vein index are fuzzed on every PR. Decoding returns the original bytes or an error, never wrong bytes.', pr: 14 },
      { title: 'Crash consistency', body: 'A writing vein is killed with SIGKILL five times at random points; every nugget whose write was acknowledged reads back intact, and writes and compaction carry on.', pr: 14 },
      { title: 'Benchmarks with a gate', body: 'warp measured 411 MiB/s PUT and 651 MiB/s GET on one 4-vCPU runner. Hot-path benchmarks run on the base and head of every PR; a regression over 30% fails CI.', pr: 14 },
      { title: 'Published S3 compatibility', body: 'A full ceph/s3-tests run, by area: 286 of 744 cases pass, 265 of 463 outside the features Lode does not implement yet. Every passing case is pinned in CI.', pr: 14 },
      { title: 'Signed releases', body: 'Linux and macOS binaries and multi-arch GHCR images, signed with cosign keyless signing, with SBOMs and build provenance. Compose can run the release images directly.', pr: 14 },
    ],
    art: 'crystal',
  },
  {
    release: '0.1.0',
    date: '2026-11-29',
    title: 'Documentation',
    tag: 'Site',
    lede: 'Sixteen pages at /docs, from a six-vein quickstart to every config key and metric.',
    items: [
      { title: 'Docs at /docs', body: 'Quickstart, architecture, durability, consistency, repair, placement, operating a cluster, the S3 matrix, Foreman tools, the CLI, configuration and metrics, with search on ⌘K.', pr: 12 },
      { title: 'A new mark', body: 'The new logo in the navbar, favicon and docs, and a GitHub icon beside the GitHub link.', pr: 13 },
    ],
  },
  {
    release: '0.1.0',
    date: '2026-11-28',
    title: 'Lantern, the cluster explorer',
    tag: 'Agents',
    lede: 'Watch the cluster live in the browser: topology by health, where every shard lives, and repairs flowing between veins.',
    items: [
      { title: 'Live topology', body: 'Zones, hosts and veins coloured healthy, suspect, down or draining, with capacity bars and per-bucket fault tolerance.', pr: 11 },
      { title: 'Shard placement map', body: 'Search a key and see its manifest, nuggets and which vein holds each shard.', pr: 11 },
      { title: 'Repair flows and a timeline', body: 'Events from Adit and every vein reach Lantern over Postgres LISTEN/NOTIFY and SSE; repairs animate as flows, and the timeline records failures, repairs and sweeps.', pr: 11 },
      { title: 'Ask Foreman', body: "Foreman's tools inside Lantern over an in-process MCP session, behind the same access keys.", pr: 11 },
    ],
    art: 'lantern',
  },
  {
    release: '0.1.0',
    date: '2026-11-28',
    title: 'A homepage',
    tag: 'Site',
    lede: 'The Lode homepage: a live-looking cluster panel, the storage ideas drawn as line art, and the agent story.',
    items: [
      { title: 'web/site', body: 'Built with bun, Vite and React, in aqua and gold on near-black, with no gradients.', pr: 10 },
    ],
  },
  {
    release: '0.1.0',
    date: '2026-11-28',
    title: 'Foreman: agents can run the cluster',
    tag: 'Agents',
    lede: 'An MCP server that answers the questions operators actually ask, with destructive actions behind an explicit flag.',
    items: [
      { title: 'stdio and streamable HTTP', body: 'lode-foreman speaks MCP over stdio for local agents or over HTTP with bearer access keys.', pr: 9 },
      { title: 'objects_at_risk', body: "What a vein's loss would make unreadable or leave without redundancy, right now.", pr: 9 },
      { title: 'locate_object and explain_repair', body: 'Where each shard of an object lives and how much fault tolerance is left; why a repair exists and when it will finish.', pr: 9 },
      { title: 'Write tools, opt-in', body: 'drain_vein, trigger_scrub, set_quota, put_lifecycle_rule and retry_repair exist only with -allow-write, and are marked destructive.', pr: 9 },
    ],
    art: 'pick',
  },
  {
    release: '0.1.0',
    date: '2026-11-28',
    title: 'Quotas and lifecycle rules',
    tag: 'Storage',
    lede: 'Limits that hold under concurrent writes, and S3 lifecycle rules that clean up after themselves.',
    items: [
      { title: 'Claim', body: 'Per-bucket and per-key byte and object quotas, checked inside the write transaction so concurrent uploads cannot overshoot. An overrun returns QuotaExceeded.', pr: 8 },
      { title: 'Strata', body: 'Expiration, noncurrent-version expiration, abandoned multipart cleanup, and transitions between replication and erasure coding.', pr: 8 },
    ],
    art: 'cart',
  },
  {
    release: '0.1.0',
    date: '2026-11-28',
    title: 'Erasure coding and pluggable placement',
    tag: 'Durability',
    lede: 'Choose Reed–Solomon per bucket: a 4+2 bucket survives any two veins down at 1.5× storage instead of 3×.',
    items: [
      { title: 'ec:K+M buckets', body: 'Each nugget becomes K data and M parity shards on distinct veins; writes acknowledge at K+1 durable shards.', pr: 7 },
      { title: 'Degraded reads', body: 'Reads reconstruct from parity on the fly when shards are missing or corrupt, and Smelter rebuilds what was lost.', pr: 7 },
      { title: 'Placement strategies', body: 'hrw, zone-spread, capacity-weighted and pinned, and a rebalancer that moves about 1/N of the data when a vein joins.', pr: 7 },
    ],
    art: 'shards',
  },
  {
    release: '0.1.0',
    date: '2026-11-28',
    title: 'Copy, tagging and checksums',
    tag: 'S3',
    lede: 'The S3 gaps that real clients hit, closed.',
    items: [
      { title: 'Metadata-only CopyObject', body: 'A copy shares the source nuggets, with COPY/REPLACE metadata and copy-source conditions. UploadPartCopy re-chunks so overlaps dedup.', pr: 6 },
      { title: 'Tagging and owner ACLs', body: 'Object and bucket tagging. Public ACLs and policies return NotImplemented instead of being silently ignored.', pr: 6 },
    ],
  },
  {
    release: '0.1.0',
    date: '2026-11-28',
    title: 'Self-healing',
    tag: 'Durability',
    lede: 'Lode notices failures, repairs what matters most first, and finds corruption before a client does.',
    items: [
      { title: 'Canary', body: 'A phi-accrual detector over heartbeats: suspect veins stop taking writes, down veins are repaired around.', pr: 5 },
      { title: 'Repair queue and Smelter', body: 'Leased jobs in Postgres, fewest healthy copies first, with throttled, idempotent repair workers.', pr: 5 },
      { title: 'Assay and draining', body: 'Continuous scrubbing re-hashes every nugget on disk; draining moves a vein\'s data off before decommissioning it.', pr: 5 },
    ],
    art: 'rock',
  },
  {
    release: '0.1.0',
    date: '2026-11-28',
    title: 'Many veins',
    tag: 'Durability',
    lede: 'Storage goes distributed: three copies across zones, and uploads that survive a node dying mid-transfer.',
    items: [
      { title: 'lode-vein over gRPC', body: 'Storage nodes stream shards, register in the Ledger and heartbeat every two seconds.', pr: 4 },
      { title: 'Survey', body: 'Rendezvous hashing that spreads replicas across zones, then hosts; removing a vein moves only what ranked it first.', pr: 4 },
      { title: 'Write quorum', body: 'Writes go to every ranked vein in parallel and acknowledge at W durable copies; reads use the fastest healthy one.', pr: 4 },
    ],
    art: 'vein',
  },
  {
    release: '0.1.0',
    date: '2026-11-27',
    title: 'Dedup, multipart and versioning',
    tag: 'Storage',
    lede: 'Content-defined chunks mean identical data is stored once, across keys, versions and part boundaries.',
    items: [
      { title: 'FastCDC chunking', body: 'Chunks of 1 to 8 MiB cut by content; the same 1 GiB file uploaded twice uses about 1 GiB on disk.', pr: 3 },
      { title: 'Safe garbage collection', body: 'The Ledger owns refcounts; uploads touch nuggets before writing them and a 24 h grace window protects in-flight data.', pr: 3 },
      { title: 'Multipart and versioning', body: 'The full multipart API with S3-style ETags, version IDs, null versions and delete markers.', pr: 3 },
    ],
    art: 'nugget',
  },
  {
    release: '0.1.0',
    date: '2026-11-27',
    title: 'A single-node object store',
    tag: 'Storage',
    lede: 'aws s3 cp, ls and rm work, and a corrupted chunk on disk is an error, never wrong bytes.',
    items: [
      { title: 'Vein', body: 'Append-only segment files indexed by Pebble; bytes are fsynced before their index entry, and every read is hash-verified.', pr: 2 },
      { title: 'Ledger and Adit', body: 'Buckets, objects and manifests in Postgres, served by an S3 gateway with SigV4, range reads and MD5 and SHA-256 checksums.', pr: 2 },
    ],
    art: 'shard',
  },
  {
    release: '0.1.0',
    date: '2026-11-27',
    title: 'The first shaft',
    tag: 'Foundation',
    lede: 'A Go module, CI, config, logging and metrics, and an Adit that answers every request with a polite 501.',
    items: [
      { title: 'Skeleton', body: 'Makefile, golangci-lint and buf, YAML plus LODE_* env config, slog logging, Prometheus metrics and a compose file with Postgres.', pr: 1 },
      { title: 'AGENTS.md', body: 'The contract every agent working in the repo follows: vocabulary, phases, and graft instead of worktrees for parallel work.', pr: 1 },
    ],
  },
]

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' })
const monthKey = (iso: string) => iso.slice(0, 7)
const releaseId = (v: string) => `v${v.replaceAll('.', '-')}`
const MONTHS = [...new Set(ENTRIES.map((e) => monthKey(e.date)))]

export function Changelog() {
  const [month, setMonth] = useState(MONTHS[0])
  useEffect(() => {
    document.body.classList.add('docs-body-bg')
    document.title = 'Changelog · Lode'
    const onScroll = () => {
      let current = MONTHS[0]
      for (const el of document.querySelectorAll<HTMLElement>('[data-month]')) {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.3) current = el.dataset.month!
      }
      setMonth(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      document.body.classList.remove('docs-body-bg')
    }
  }, [])

  return (
    <div className="docs-theme cl">
      <header className="cl-top">
        <a className="docs-brand" href="/">
          <img className="docs-brand-logo" src="/logo.png" alt="" />
          lode
        </a>
        <nav>
          <a href="/docs">Docs</a>
          <a href="/changelog" aria-current="page">Changelog</a>
          <a href={REPO}>GitHub</a>
        </nav>
      </header>

      <header className="cl-head">
        <div className="cl-head-art" aria-hidden="true">
          <img className="cl-head-logo" src="/logo.png" alt="" />
          <Ore kind="nugget" className="cl-h-a" style={{ '--r': '-24deg' }} />
          <Ore kind="shard" className="cl-h-b" style={{ '--r': '160deg', '--d': '-3s' }} />
        </div>
        <div className="cl-head-copy">
          <h1>What's new?</h1>
          <p>Everything that has landed in Lode, newest first.</p>
        </div>
        <Ore kind="cart" className="cl-h-cart" sway={false} />
      </header>

      <div className="cl-body">
        <nav className="cl-months" aria-label="Months">
          <b>2026</b>
          {MONTHS.map((m) => (
            <a key={m} href={`#${m}`} aria-current={m === month ? 'true' : undefined}>
              <i />
              {fmt(`${m}-01`, { month: 'long' })}
            </a>
          ))}
          <b className="cl-releases-head">Releases</b>
          {RELEASES.map((r) => (
            <a key={r.version} href={`#${releaseId(r.version)}`}>
              <i />
              {r.version}
            </a>
          ))}
        </nav>

        <main className="cl-entries">
          {ENTRIES.map((e, i) => {
            const firstOfMonth = ENTRIES.findIndex((x) => monthKey(x.date) === monthKey(e.date)) === i
            const release =
              ENTRIES.findIndex((x) => x.release === e.release) === i
                ? RELEASES.find((r) => r.version === e.release)
                : undefined
            // Entries from the same day share one date and no divider.
            const sameDay = i > 0 && ENTRIES[i - 1].date === e.date
            const continues = ENTRIES[i + 1]?.date === e.date
            const cls = ['cl-entry', sameDay && 'same-day', continues && 'continues'].filter(Boolean).join(' ')
            return (
              <Fragment key={e.title}>
                {release && (
                  <div className="cl-release" id={releaseId(release.version)}>
                    <h2>Lode {release.version}</h2>
                    <span>Released {fmt(release.date, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                    <a href={`${REPO}/releases/tag/v${release.version}`}>Release notes and downloads →</a>
                  </div>
                )}
                <article
                  className={cls}
                  id={firstOfMonth ? monthKey(e.date) : undefined}
                  data-month={firstOfMonth ? monthKey(e.date) : undefined}
                >
                  {e.art && (
                    <Ore
                      kind={e.art}
                      className={`cl-peek ${i % 2 ? 'left' : 'right'}`}
                      style={{ '--r': i % 2 ? '18deg' : '-18deg', '--d': `-${i}s` }}
                    />
                  )}
                  {!sameDay && (
                    <time dateTime={e.date}>{fmt(e.date, { month: 'long', day: 'numeric', year: 'numeric' })}</time>
                  )}
                  <h2>{e.title}</h2>
                  <span className={`cl-tag tag-${e.tag.toLowerCase()}`}>{e.tag}</span>
                  <span className="cl-tag tag-release">{e.release}</span>
                  <p className="cl-lede">{e.lede}</p>
                  <div className="cl-items">
                    {e.items.map((it) => (
                      <div key={it.title} className="cl-item">
                        <h3>{it.title}</h3>
                        <p>{it.body}</p>
                        <p className="cl-shipped">
                          <a href={`${PR}${it.pr}`}>
                            Shipped in <span>#{it.pr}</span>
                          </a>
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              </Fragment>
            )
          })}
        </main>
      </div>

      <footer className="cl-foot">
        <span>Lode · Apache 2.0</span>
        <a href={REPO}>github.com/404khai/lode</a>
      </footer>
    </div>
  )
}
