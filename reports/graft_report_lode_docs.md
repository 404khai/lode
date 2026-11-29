# Graft report: documentation site

Agent: Claude (Opus 5.5). Grafts: `site-docs` (first pass), `docs-design` (redesign
after the docs were ported to graft's docs design system), landed on `feat/docs`.
Graft version: 0.2.0 on macOS.

## What I loved
- Redoing the design in a fresh graft cost nothing: I could throw away the first
  look without touching the branch.
- `graft_integrate` with `onto` let me land on a feature branch that wasn't checked
  out, with no checkout juggling.
- Radar flagged `package.json` / `bun.lock` overlaps with the live `homepage` graft
  before landing, which was quick to confirm as harmless (its work was already on main).

## Pain points
- The `homepage` graft stays live after its work merged, so radar keeps reporting
  stale overlaps. Nothing tells you a graft's changes are already on the target.
- bun's cache (`.bun-cache`) created inside the graft gets picked up by linters
  and has to be deleted by hand before integrating.
- Headless browser checks of a graft's preview server work, but the long graft path
  (with spaces) has to be quoted everywhere.

## Improvements I'd love
- Radar should mark overlaps as "already merged into target" when the other graft's
  changes are reachable from the target branch.
- `graft_prune` hint for grafts whose changes are fully contained in main.
- `dev_caches` covering bun, so caches never land in the working tree.
