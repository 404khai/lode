import type { ReactNode } from 'react'
import type { OreKind } from './Ore'

export const GH = 'https://github.com/404khai/lode'

export function Code({ children, lang = 'sh' }: { children: string; lang?: string }) {
  return (
    <pre className="doc-code" data-lang={lang}>
      <code>
        {children.split('\n').map((line, i) => {
          const comment = line.indexOf('  #')
          const [cmd, note] = comment >= 0 && lang === 'sh' ? [line.slice(0, comment), line.slice(comment)] : [line, '']
          return (
            <span key={i} className="doc-code-line">
              {lang === 'sh' && cmd.trim() && !cmd.startsWith(' ') && <span className="prompt">$ </span>}
              {cmd}
              {note && <span className="doc-code-note">{note}</span>}
              {'\n'}
            </span>
          )
        })}
      </code>
    </pre>
  )
}

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="doc-table-wrap">
      <table className="doc-table">
        <thead>
          <tr>{head.map((h) => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const ok = <span className="tag ok">supported</span>
const part = (s: string) => <span className="tag part">{s}</span>
const no = (s = 'not yet') => <span className="tag no">{s}</span>

export const GROUPS = ['Get started', 'Concepts', 'Operate', 'Reference'] as const
export type DocSection = { title: string; body: ReactNode }
export type DocPage = {
  id: string
  title: string
  group: (typeof GROUPS)[number]
  summary: string
  keywords?: string
  /** Illustration for the page's tile and header. */
  art: OreKind
  sections: DocSection[]
}

export const PAGES: DocPage[] = [
  // ------------------------------------------------------------------ Get started
  {
    id: 'quickstart',
    art: 'crystal',
    title: 'Quickstart',
    group: 'Get started',
    summary: 'Run a six-vein Lode cluster with Docker Compose and store your first object in a few minutes.',
    keywords: 'install docker compose aws cli',
    sections: [
      {
        title: 'Start a cluster',
        body: (
          <>
            <p>
              The repository ships a Compose file with Postgres, six veins in two zones, Adit (the S3 gateway),
              Foreman (the MCP server) and Lantern (the explorer). You need Docker with Compose v2.
            </p>
            <Code>{`git clone ${GH}.git && cd lode
make up                                   # postgres, 6 veins, adit :9000, foreman :9100, lantern :8080`}</Code>
            <p>
              Adit listens on <code>http://localhost:9000</code>. The example configuration in{' '}
              <code>deploy/adit.example.yaml</code> creates the access key <code>lode</code> with secret{' '}
              <code>lodesecret</code>. Change it before exposing the cluster to anything.
            </p>
          </>
        ),
      },
      {
        title: 'Store an object',
        body: (
          <>
            <p>Any S3 client works. With the AWS CLI:</p>
            <Code>{`export AWS_ACCESS_KEY_ID=lode AWS_SECRET_ACCESS_KEY=lodesecret AWS_DEFAULT_REGION=us-east-1
aws --endpoint-url http://localhost:9000 s3 mb s3://photos
aws --endpoint-url http://localhost:9000 s3 cp ./cat.jpg s3://photos/
aws --endpoint-url http://localhost:9000 s3 ls s3://photos/`}</Code>
            <p>
              Each object is split into content-defined nuggets, every nugget is written to three veins across
              both zones, and the write is acknowledged once two copies are on disk.
            </p>
          </>
        ),
      },
      {
        title: 'Look around',
        body: (
          <>
            <p>
              Open <a href="http://localhost:8080">Lantern</a> on <code>http://localhost:8080</code> and sign in
              with the same access key and secret. Then try breaking something:
            </p>
            <Code>{`docker compose -f deploy/docker-compose.yml kill vein3   # watch Canary mark it down and Smelter repair
make chaos                                                 # kill a vein, corrupt another, wait for full redundancy`}</Code>
            <p>
              Or ask the cluster from an agent: <code>claude mcp add lode -- ./bin/lode-foreman -config
              deploy/adit.example.yaml</code>, then ask “which objects are at risk if vein3 dies?”.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: 'install',
    art: 'cart',
    title: 'Install and configure',
    group: 'Get started',
    summary: 'Build the binaries, understand what each one does, and configure them with YAML or environment variables.',
    keywords: 'binaries build config yaml env postgres',
    sections: [
      {
        title: 'Binaries',
        body: (
          <>
            <Table
              head={['Binary', 'Role', 'Default ports']}
              rows={[
                [<code>lode-adit</code>, 'S3 gateway; also runs Canary, Smelter, Tailings, Strata, the rebalancer and Claim (leader-elected)', ':9000 S3, :9090 metrics'],
                [<code>lode-vein</code>, 'Storage node: Pebble index + append-only segments; runs Assay and compaction', ':7000 gRPC, :9090 metrics'],
                [<code>lode-foreman</code>, 'MCP server for agents (stdio or streamable HTTP)', ':9100 with -http'],
                [<code>lode-lantern</code>, 'Cluster explorer UI and API', ':8080'],
                [<code>lode</code>, 'Operator CLI (talks to the Ledger directly)', '—'],
              ]}
            />
            <p>
              All of them need PostgreSQL (the Ledger). Schema migrations are embedded and applied automatically
              at startup under an advisory lock, so any number of processes can start together.
            </p>
            <Code>{`make build          # Go 1.26+; binaries land in ./bin
make lantern-ui     # Node 24+; builds web/lantern/dist for lode-lantern -ui`}</Code>
          </>
        ),
      },
      {
        title: 'Configuration',
        body: (
          <>
            <p>
              Every binary takes <code>-config path.yaml</code> (or <code>LODE_CONFIG</code>). Environment
              variables override the file. A minimal Adit:
            </p>
            <Code lang="yaml">{`ledger:
  dsn: postgres://lode:lode@postgres:5432/lode?sslmode=disable
adit:
  listen: ":9000"
  replication: 3       # copies per nugget by default
  write_quorum: 2      # copies durable before a write is acknowledged
  placement: zone-spread
  access_keys:
    - { access_key: lode, secret_key: lodesecret }`}</Code>
            <p>A vein needs an identity, an address Adit can reach, and its failure domain:</p>
            <Code>{`LODE_LEDGER_DSN=postgres://... LODE_VEIN_ID=vein1 LODE_VEIN_LISTEN=:7000 \\
LODE_VEIN_ADVERTISE=vein1.internal:7000 LODE_VEIN_ZONE=a LODE_VEIN_DATA_DIR=/data lode-vein`}</Code>
            <p>
              See <a href="/docs/configuration">Configuration reference</a> for every key.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: 's3-clients',
    art: 'shards',
    title: 'Using S3 clients',
    group: 'Get started',
    summary: 'Point the AWS CLI, SDKs and other S3 tools at Adit: endpoint, signing and addressing.',
    keywords: 'boto3 sdk endpoint path style sigv4 presigned',
    sections: [
      {
        title: 'Endpoint and addressing',
        body: (
          <>
            <p>
              Adit speaks SigV4 (headers, presigned URLs and <code>aws-chunked</code> streaming, signed or unsigned,
              with trailing checksums). It uses <strong>path-style</strong> addressing:{' '}
              <code>http://host:9000/bucket/key</code>. Most SDKs pick path style automatically for a custom
              endpoint; otherwise enable it.
            </p>
            <Code lang="python">{`import boto3
s3 = boto3.client("s3", endpoint_url="http://localhost:9000",
                  aws_access_key_id="lode", aws_secret_access_key="lodesecret",
                  region_name="us-east-1")
s3.put_object(Bucket="photos", Key="cat.jpg", Body=open("cat.jpg", "rb"))`}</Code>
          </>
        ),
      },
      {
        title: 'Lode bucket options',
        body: (
          <>
            <p>Lode adds a few headers to CreateBucket (or use <code>lode bucket create</code>):</p>
            <Table
              head={['Header', 'Meaning']}
              rows={[
                [<code>x-lode-replication: N</code>, 'Copies per nugget (1–16) for a replicated bucket.'],
                [<code>x-lode-storage-class: ec:4+2</code>, 'Reed–Solomon erasure coding: K data + M parity shards.'],
                [<code>x-lode-placement: hrw | zone-spread | capacity-weighted | pinned:v1,v2</code>, 'Placement strategy for this bucket.'],
              ]}
            />
            <Code>{`lode bucket create archive -ec 4+2
lode bucket create hot -replication 2 -placement pinned:vein1,vein2,vein5`}</Code>
          </>
        ),
      },
      {
        title: 'Integrity',
        body: (
          <p>
            Every nugget is addressed by its BLAKE3 hash and re-verified on every read, in the vein and again in
            Adit, so a corrupt copy is never served: Lode reads another copy (or reconstructs from parity) and
            queues a repair. Adit also verifies <code>Content-MD5</code>, <code>x-amz-content-sha256</code> and{' '}
            <code>x-amz-checksum-*</code> (CRC32, CRC32C, CRC64NVME, SHA-1, SHA-256), including multipart
            COMPOSITE and FULL_OBJECT checksums.
          </p>
        ),
      },
    ],
  },

  // ------------------------------------------------------------------ Concepts
  {
    id: 'architecture',
    art: 'vein',
    title: 'Architecture',
    group: 'Concepts',
    summary: 'The components of a Lode cluster and how a write and a read flow through them.',
    keywords: 'adit vein ledger nugget manifest survey canary assay smelter tailings strata claim',
    sections: [
      {
        title: 'Components',
        body: (
          <Table
            head={['Name', 'What it is']}
            rows={[
              [<b>Adit</b>, 'S3-compatible HTTP gateway — the entrance to the mine.'],
              [<b>Vein</b>, 'Storage node: content-addressed blobs in append-only segment files, indexed by Pebble.'],
              [<b>Ledger</b>, 'PostgreSQL metadata: buckets, versions, manifests, refcounts, replica and shard locations, jobs.'],
              [<b>Nugget</b>, 'A content-defined chunk (FastCDC, ~4 MiB) whose ID is its BLAKE3 hash.'],
              [<b>Survey</b>, 'Placement: decides which veins hold which copies or shards.'],
              [<b>Canary</b>, 'Failure detector: phi-accrual over heartbeats; healthy → suspect → down.'],
              [<b>Assay</b>, 'Scrubber in every vein: re-reads and re-hashes everything at a bounded rate.'],
              [<b>Smelter</b>, 'Repair workers: rebuild missing or corrupt copies and shards.'],
              [<b>Tailings</b>, 'Garbage collector: reclaims unreferenced nuggets after a grace window.'],
              [<b>Strata</b>, 'Lifecycle rules: expiry, noncurrent cleanup, storage-class transitions.'],
              [<b>Claim</b>, 'Quotas per bucket and per access key.'],
              [<b>Foreman</b>, 'MCP server: the cluster as tools and resources for agents.'],
              [<b>Lantern</b>, 'Web explorer: live topology, placement, repairs.'],
            ]}
          />
        ),
      },
      {
        title: 'The write path',
        body: (
          <ol>
            <li>Adit verifies the signature and streams the body through FastCDC, hashing each nugget with BLAKE3.</li>
            <li>Each nugget is <em>touched</em> in the Ledger first, so garbage collection cannot reclaim it mid-upload.</li>
            <li>Survey ranks veins for the nugget; Adit writes copies (or erasure-coded shards) in parallel over gRPC.</li>
            <li>Once the write quorum is durable (fsync on each vein), the locations are recorded.</li>
            <li>The manifest commits in one Postgres transaction. Only then is the new version visible.</li>
          </ol>
        ),
      },
      {
        title: 'The read path',
        body: (
          <p>
            Adit loads the manifest and its locations from the Ledger, then reads each nugget from the fastest
            healthy copy, re-verifying it. Erasure-coded nuggets fetch their K data shards in parallel and
            reconstruct from parity only when some are missing or corrupt. A failure before the first byte
            becomes an S3 error; a failure mid-stream aborts the connection, so a client never accepts wrong bytes.
          </p>
        ),
      },
    ],
  },
  {
    id: 'durability',
    art: 'nugget',
    title: 'Storage and durability',
    group: 'Concepts',
    summary: 'Content-defined chunking and dedup, replication and erasure coding, and what “durable” means.',
    keywords: 'fastcdc dedup replication erasure coding reed solomon quorum shard',
    sections: [
      {
        title: 'Nuggets and dedup',
        body: (
          <p>
            Objects are cut with FastCDC (1–8 MiB, average 4 MiB), so identical content stores once even across
            keys, buckets, versions and multipart boundaries. The Ledger holds the authoritative reference count;
            copies are reclaimed only when no committed or in-flight manifest refers to them. Uploading the same
            1 GiB file twice stores it once (checked in CI). Copies (<code>CopyObject</code>) move no bytes at all.
          </p>
        ),
      },
      {
        title: 'Replication',
        body: (
          <p>
            The default class keeps three copies per nugget, spread across zones and then hosts, and acknowledges
            a write once two are durable. A degraded write (quorum but not every copy) is repaired in the
            background. Reads fail over between copies and survive any single vein being down.
          </p>
        ),
      },
      {
        title: 'Erasure coding',
        body: (
          <>
            <p>
              An <code>ec:K+M</code> bucket splits each nugget into K data and M parity shards on K+M distinct
              veins. 4+2 costs 1.5× the data and survives any two vein losses; writes are acknowledged at K+1
              shards. Shards are self-identifying blobs (format v1: a header naming nugget and index, then the
              bytes), so shards of different nuggets never collide. Smelter rebuilds lost shards from any K.
            </p>
            <p>
              A nugget keeps the layout it was first written with; lifecycle transitions re-encode deliberately.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: 'consistency',
    art: 'shard',
    title: 'Consistency guarantees',
    group: 'Concepts',
    summary: 'What Lode promises about reads, writes, listings and deletes.',
    keywords: 'read after write strong list',
    sections: [
      {
        title: 'Guarantees',
        body: (
          <ul>
            <li><b>Read-after-write</b> for PUT and DELETE of a key: the Ledger is the source of truth.</li>
            <li><b>Strong LIST</b>: listings are served from the Ledger, never from veins.</li>
            <li><b>Immutable manifests</b>: a write creates a new version row; nothing is updated in place.</li>
            <li><b>No silent loss</b>: a nugget is never deleted while referenced, and never within the GC grace window (24 h) after its last touch.</li>
            <li><b>Durable acks</b>: replication W=2 of 3 by default; erasure coding K+1 of K+M.</li>
            <li><b>Never wrong bytes</b>: every copy is verified against its BLAKE3 ID before it is served.</li>
          </ul>
        ),
      },
      {
        title: 'Conditional writes',
        body: (
          <p>
            <code>If-Match</code> and <code>If-None-Match</code> on PutObject, CopyObject and
            CompleteMultipartUpload are checked inside the commit transaction while the key's row is locked, so
            two writers cannot both win a create-if-absent.
          </p>
        ),
      },
    ],
  },
  {
    id: 'healing',
    art: 'pick',
    title: 'Failure detection and repair',
    group: 'Concepts',
    summary: 'How Canary, Assay and Smelter notice failures and restore full redundancy without client errors.',
    keywords: 'canary phi accrual suspect down smelter assay scrub repair queue chaos',
    sections: [
      {
        title: 'Canary',
        body: (
          <p>
            Veins heartbeat through the Ledger every two seconds. Canary keeps a phi-accrual detector per vein: a
            vein whose phi passes 8 after three missed intervals becomes <em>suspect</em> and stops taking writes;
            one silent past <code>canary.down_after</code> (30 s) is <em>down</em>, and every nugget it held is
            queued for repair. When most veins go quiet at once Canary blames the shared path, not the veins.
          </p>
        ),
      },
      {
        title: 'Repair',
        body: (
          <p>
            Repairs are rows in a Postgres queue — one open job per nugget, most urgent (least fault tolerance)
            first, leased with <code>SKIP LOCKED</code>. Smelter reads a verified copy, writes new ones to veins
            Survey picks, and only then drops corrupt copies or copies on draining veins. Too few healthy veins is
            a wait, not a loss; only unreadable data is ever marked lost.
          </p>
        ),
      },
      {
        title: 'Assay',
        body: (
          <p>
            Each vein re-reads and re-hashes every blob at <code>vein.scrub_rate</code>, queuing a repair for
            anything that fails. Reads that find corruption do the same. Corrupt copies are kept until a good
            one exists, so nothing is destroyed if repair cannot succeed.
          </p>
        ),
      },
    ],
  },
  {
    id: 'placement',
    art: 'rock',
    title: 'Placement and rebalancing',
    group: 'Concepts',
    summary: 'Survey strategies, failure domains, and how much data moves when a vein joins.',
    keywords: 'hrw rendezvous zone spread capacity weighted pinned rebalance',
    sections: [
      {
        title: 'Strategies',
        body: (
          <Table
            head={['Strategy', 'Behaviour']}
            rows={[
              [<code>zone-spread</code>, 'Default. Rendezvous order, spread over zones, then hosts.'],
              [<code>hrw</code>, 'Pure rendezvous hashing (highest random weight).'],
              [<code>capacity-weighted</code>, 'Weighted rendezvous: new data follows free space.'],
              [<code>pinned:v1,v2,…</code>, 'Only the listed veins.'],
            ]}
          />
        ),
      },
      {
        title: 'Rebalancing',
        body: (
          <p>
            When the set of available veins changes and settles, the rebalancer moves copies and shards to where
            the strategy now places them — copy and record first, delete afterwards. A vein joining an existing
            zone takes about 1/N of the copies (measured 0.160 for N = 6). A vein that brings a new zone takes a
            copy of almost everything, because zone-spread wants every zone represented.
          </p>
        ),
      },
    ],
  },

  // ------------------------------------------------------------------ Operate
  {
    id: 'operations',
    art: 'cart',
    title: 'Operating a cluster',
    group: 'Operate',
    summary: 'Adding, draining and removing veins; watching repairs; what to check when something is wrong.',
    keywords: 'drain remove vein add capacity repairs',
    sections: [
      {
        title: 'Adding capacity',
        body: <p>Start a new <code>lode-vein</code> with a unique ID and its zone. It registers itself; writes use it immediately and the rebalancer moves its share of existing data.</p>,
      },
      {
        title: 'Draining and removing',
        body: (
          <>
            <Code>{`lode veins                         # state, usage, I/O errors, heartbeat age
lode vein drain vein4              # move every copy off; retired automatically when empty
lode repairs                       # queue and redundancy
lode vein remove vein4             # a dead vein: forget its copies (refuses if it holds the last copy)`}</Code>
            <p>
              From an agent, <code>drain_vein</code> with <code>dry_run</code> first refuses when the remaining
              healthy veins cannot hold the data's widest layout.
            </p>
          </>
        ),
      },
      {
        title: 'Health checks',
        body: (
          <ul>
            <li><code>lode_repair_under_replicated_nuggets</code> should return to 0 after any failure.</li>
            <li><code>lode_repair_jobs_lost</code> above 0 means data could not be read from any copy — investigate.</li>
            <li><code>lode_canary_vein_state</code> and <code>lode_canary_phi</code> show detector state per vein.</li>
            <li>Lantern's status pill: green, repairing, degraded (waiting for capacity) or red (unreadable data).</li>
          </ul>
        ),
      },
    ],
  },
  {
    id: 'lifecycle',
    art: 'shards',
    title: 'Lifecycle and quotas',
    group: 'Operate',
    summary: 'Expire data, prune old versions, abort stale uploads, move cold data to erasure coding, and cap usage.',
    keywords: 'lifecycle expiration noncurrent transition quota claim strata',
    sections: [
      {
        title: 'Lifecycle rules',
        body: (
          <>
            <p>Standard <code>PutBucketLifecycleConfiguration</code>, with Lode storage classes for transitions:</p>
            <Code lang="json">{`{"Rules": [
  {"ID": "tmp", "Filter": {"Prefix": "tmp/"}, "Status": "Enabled", "Expiration": {"Days": 30}},
  {"ID": "history", "Filter": {"Prefix": ""}, "Status": "Enabled",
   "NoncurrentVersionExpiration": {"NoncurrentDays": 7, "NewerNoncurrentVersions": 3}},
  {"ID": "cold", "Filter": {"Prefix": "archive/"}, "Status": "Enabled",
   "Transitions": [{"Days": 14, "StorageClass": "EC_4_2"}]}
]}`}</Code>
            <p>
              Transitions re-store each nugget in full before switching its layout and delete old copies after a
              delay. Size filters, date transitions and noncurrent transitions are not supported yet.
            </p>
          </>
        ),
      },
      {
        title: 'Quotas',
        body: (
          <>
            <Code>{`lode quota set bucket photos -bytes 107374182400 -objects 1000000
lode quota set key analytics -bytes 10737418240
lode quota list`}</Code>
            <p>
              Usage counts stored bytes and versions (delete markers are free). Checks happen inside the write
              transaction, so concurrent uploads cannot overshoot; an over-quota write returns{' '}
              <code>403 QuotaExceeded</code>, before the body is read when the size is declared.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: 'lantern',
    art: 'lantern',
    title: 'Lantern',
    group: 'Operate',
    summary: 'The live cluster explorer: topology, repair flows, redundancy, objects and Foreman.',
    keywords: 'ui explorer dashboard sse',
    sections: [
      {
        title: 'Running it',
        body: (
          <>
            <Code>{`make lantern-ui
lode-lantern -config adit.yaml -listen :8080 -ui web/lantern/dist   # sign in with an access key / secret`}</Code>
            <p>
              Lantern is part of each cluster, not a hosted service: it reads the Ledger and receives events from
              every Adit and vein through Postgres <code>LISTEN/NOTIFY</code>.
            </p>
          </>
        ),
      },
      {
        title: 'What it shows',
        body: (
          <ul>
            <li>Zones → hosts → veins coloured by health, with capacity, I/O errors and silence.</li>
            <li>Repair copies animated between veins as Smelter writes them.</li>
            <li>Under-replicated trend and a per-bucket fault-tolerance heatmap.</li>
            <li>An event timeline, an object's shard placement map, and an “Ask Foreman” panel.</li>
          </ul>
        ),
      },
    ],
  },

  // ------------------------------------------------------------------ Reference
  {
    id: 's3-compatibility',
    art: 'crystal',
    title: 'S3 compatibility',
    group: 'Reference',
    summary: 'Which S3 operations Lode supports, and how it scores on ceph/s3-tests.',
    keywords: 's3-tests matrix operations',
    sections: [
      {
        title: 'Operations',
        body: (
          <Table
            head={['Area', 'Operations', 'Status']}
            rows={[
              ['Buckets', 'Create, Delete, Head, List, GetBucketLocation', ok],
              ['Objects', 'Put, Get (Range, partNumber, conditional), Head, Delete, DeleteObjects', ok],
              ['Listing', 'ListObjects, ListObjectsV2 (delimiter, pagination, url encoding)', ok],
              ['Multipart', 'Create, UploadPart, UploadPartCopy, Complete, Abort, ListParts, ListMultipartUploads', ok],
              ['Versioning', 'Put/GetBucketVersioning, ListObjectVersions, versionId reads and deletes, delete markers', ok],
              ['Copy', 'CopyObject (metadata-only), COPY/REPLACE directives, copy-source conditions', ok],
              ['Tagging', 'Object and bucket tagging, x-amz-tagging', ok],
              ['Lifecycle', 'Expiration, noncurrent expiration, abort multipart, transitions (STANDARD, EC_K_M)', part('subset')],
              ['Checksums', 'Content-MD5, CRC32/C, CRC64NVME, SHA-1/256, multipart COMPOSITE/FULL_OBJECT', ok],
              ['Conditional writes', 'If-Match / If-None-Match on Put, Copy, Complete', ok],
              ['ACLs', 'Owner-only; canned private accepted; public ACLs and grants refused', part('owner only')],
              ['Policies, CORS, object lock, website', '—', no()],
              ['Server-side encryption', 'Requests for SSE are refused (never silently ignored)', no()],
              ['Addressing', 'Path-style', part('no virtual-host')],
            ]}
          />
        ),
      },
      {
        title: 'ceph/s3-tests',
        body: (
          <p>
            CI runs the 271 cases of <code>test_s3.py</code> that Lode passes (out of 838) at a pinned s3-tests
            commit; the list is <a href={`${GH}/blob/main/test/s3compat/tests.txt`}>test/s3compat/tests.txt</a>.
            Most remaining cases need SSE, bucket policies, public ACLs or object lock.
          </p>
        ),
      },
    ],
  },
  {
    id: 'foreman',
    art: 'pick',
    title: 'Foreman (MCP)',
    group: 'Reference',
    summary: 'The MCP server that lets agents inspect and operate a Lode cluster.',
    keywords: 'mcp agent claude tools resources',
    sections: [
      {
        title: 'Connecting',
        body: (
          <>
            <Code>{`claude mcp add lode -- lode-foreman -config adit.yaml                 # stdio, read-only
lode-foreman -config adit.yaml -http :9100 -allow-write                # Authorization: Bearer <key>:<secret>`}</Code>
            <p>Every tool returns structured JSON and a one-line summary. Write tools exist only with <code>-allow-write</code> and are annotated destructive.</p>
          </>
        ),
      },
      {
        title: 'Tools',
        body: (
          <Table
            head={['Tool', 'What it answers or does']}
            rows={[
              [<code>cluster_status</code>, 'Veins by state, totals, repairs, redundancy.'],
              [<code>list_veins</code>, 'Every vein with state, zone, usage, heartbeat age.'],
              [<code>vein_detail</code>, 'What a vein holds and how much would lose redundancy without it.'],
              [<code>disk_health</code>, 'I/O errors, corrupt reads and stale heartbeats, flagged.'],
              [<code>locate_object</code>, 'Which veins hold each nugget or shard, and remaining tolerance.'],
              [<code>objects_at_risk</code>, 'What a vein’s loss would make unreadable or leave without redundancy.'],
              [<><code>list_repairs</code> / <code>explain_repair</code></>, 'The queue; why a job exists and its ETA.'],
              [<><code>bucket_usage</code> / <code>list_lifecycle_rules</code></>, 'Class, placement, usage, quota, rules.'],
              [<code>simulate_placement</code>, 'Where a nugget would land in a bucket right now.'],
              [<><code>drain_vein</code> ⚠</>, 'Dry run, safety check, then drain.'],
              [<><code>trigger_scrub</code>, <code>set_quota</code>, <code>put_lifecycle_rule</code>, <code>retry_repair</code> ⚠</>, 'Start a scrub, set quotas, add lifecycle rules, retry repairs.'],
            ]}
          />
        ),
      },
      {
        title: 'Resources',
        body: (
          <p>
            <code>lode://cluster</code>, <code>lode://repairs</code>, <code>lode://veins/{'{id}'}</code>,{' '}
            <code>lode://buckets/{'{name}'}</code>, <code>lode://objects/{'{bucket}'}/{'{key}'}</code>.
          </p>
        ),
      },
    ],
  },
  {
    id: 'cli',
    art: 'rock',
    title: 'CLI',
    group: 'Reference',
    summary: 'The lode operator CLI.',
    keywords: 'lode command line veins quota bucket',
    sections: [
      {
        title: 'Commands',
        body: (
          <Code>{`export LODE_LEDGER_DSN=postgres://...       # or -dsn
lode veins                                  # list veins
lode vein drain|undrain|remove <id> [-force]
lode repairs                                # queue and redundancy
lode bucket create <name> [-ec K+M] [-replication N] [-placement P]
lode quota set bucket|key <subject> [-bytes N] [-objects N]
lode quota list
lode version`}</Code>
        ),
      },
    ],
  },
  {
    id: 'configuration',
    art: 'nugget',
    title: 'Configuration reference',
    group: 'Reference',
    summary: 'Every configuration key, its default and its environment variable.',
    keywords: 'yaml env variables defaults',
    sections: [
      {
        title: 'Keys',
        body: (
          <Table
            head={['Key', 'Default', 'Environment']}
            rows={[
              ['ledger.dsn', '—', 'LODE_LEDGER_DSN'],
              ['adit.listen', ':9000', 'LODE_ADIT_LISTEN'],
              ['adit.region', 'us-east-1', 'LODE_ADIT_REGION'],
              ['adit.access_keys', '—', 'LODE_ACCESS_KEY / LODE_SECRET_KEY (adds one)'],
              ['adit.replication', '3', 'LODE_ADIT_REPLICATION'],
              ['adit.write_quorum', 'majority', 'LODE_ADIT_WRITE_QUORUM'],
              ['adit.placement', 'zone-spread', 'LODE_ADIT_PLACEMENT'],
              ['adit.rebalance', '1m', 'LODE_ADIT_REBALANCE'],
              ['metrics.listen', ':9090', 'LODE_METRICS_LISTEN'],
              ['vein.id / listen / advertise', 'generated / :7000 / listen', 'LODE_VEIN_ID / _LISTEN / _ADVERTISE'],
              ['vein.zone / host / data_dir', '— / hostname / ./data', 'LODE_VEIN_ZONE / _HOST / _DATA_DIR'],
              ['vein.heartbeat', '2s', 'LODE_VEIN_HEARTBEAT'],
              ['vein.scrub_rate / scrub_pause', '32 MiB/s / 1h', 'LODE_VEIN_SCRUB_RATE / _SCRUB_PAUSE'],
              ['vein.compact_interval / compact_ratio', '10m / 0.5', 'LODE_VEIN_COMPACT_INTERVAL'],
              ['cluster.stale_after', '10s', 'LODE_CLUSTER_STALE_AFTER'],
              ['canary.suspect_phi / down_after', '8 / 30s', 'LODE_CANARY_DOWN_AFTER'],
              ['smelter.workers / bandwidth_bytes', '4 / 64 MiB/s', 'LODE_SMELTER_WORKERS / _BANDWIDTH_BYTES'],
              ['tailings.grace / interval / upload_expiry', '24h / 5m / 7d', 'LODE_TAILINGS_*'],
              ['strata.interval / transition_delay', '1h / 10m', 'LODE_STRATA_INTERVAL / _TRANSITION_DELAY'],
              ['strata.clock_offset', '0 (testing only)', 'LODE_STRATA_CLOCK_OFFSET'],
              ['claim.reconcile_interval', '15m', 'LODE_CLAIM_RECONCILE_INTERVAL'],
            ]}
          />
        ),
      },
    ],
  },
  {
    id: 'observability',
    art: 'lantern',
    title: 'Metrics and events',
    group: 'Reference',
    summary: 'Prometheus metrics and the structured events Lantern and Foreman consume.',
    keywords: 'prometheus metrics events monitoring',
    sections: [
      {
        title: 'Metrics',
        body: (
          <p>
            Every process serves <code>/metrics</code> on <code>metrics.listen</code>. Families are prefixed{' '}
            <code>lode_</code> and named by component: <code>lode_adit_*</code>, <code>lode_vein_*</code>,{' '}
            <code>lode_cluster_*</code>, <code>lode_canary_*</code>, <code>lode_repair_*</code>,{' '}
            <code>lode_smelter_*</code>, <code>lode_assay_*</code>, <code>lode_tailings_*</code>,{' '}
            <code>lode_strata_*</code>, <code>lode_rebalance_*</code>, <code>lode_claim_*</code>.
          </p>
        ),
      },
      {
        title: 'Events',
        body: (
          <p>
            Components publish structured events (<code>vein.state</code>, <code>repair.queued</code>,{' '}
            <code>repair.copy</code>, <code>repair.done</code>, <code>nugget.corrupt</code>,{' '}
            <code>nugget.lost</code>, <code>gc.pass</code>, <code>lifecycle.pass</code>, <code>quota.exceeded</code>,
            …) on the Postgres channel <code>lode_events</code>. Lantern relays them over SSE at{' '}
            <code>/api/events</code>.
          </p>
        ),
      },
    ],
  },
]
