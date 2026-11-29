import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { GH, GROUPS, PAGES, type DocPage } from './content'
import './docs.css'

// Structure follows Graft's docs: pages at /docs/<id>, /docs is the overview,
// a grouped sidebar, ⌘K search, top tabs and an "on this page" rail.

const ROUTES = [{ id: 'overview', title: 'Overview' }, ...PAGES.map((p) => ({ id: p.id, title: p.title }))]
const TABS = [
  { label: 'Documentation', id: 'overview' },
  { label: 'S3 compatibility', id: 's3-compatibility' },
  { label: 'Foreman (MCP)', id: 'foreman' },
  { label: 'CLI', id: 'cli' },
]

export const docsHref = (id: string) => (id === 'overview' ? '/docs' : `/docs/${id}`)
const known = (id: string | undefined) => (id && ROUTES.some((r) => r.id === id) ? id : undefined)
const fromLocation = () =>
  known(location.pathname.match(/^\/docs\/([a-z0-9-]+)\/?$/)?.[1]) ?? known(location.hash.slice(1)) ?? 'overview'
const slug = (s: string) => s.toLowerCase().replace(/\W+/g, '-').replace(/^-|-$/g, '')

function Overview({ go }: { go: (id: string) => void }) {
  return (
    <>
      <section className="doc-banner">
        <span className="eyebrow">Lode / Docs</span>
        <h1>Lode documentation</h1>
        <p>
          Lode is a self-hostable, S3-compatible object store: content-addressed nuggets, replication or erasure
          coding across veins, self-healing repair, lifecycle rules and quotas, an MCP server for agents and a live
          cluster explorer.
        </p>
        <div className="doc-banner-actions">
          <a className="btn btn-primary" href={docsHref('quickstart')} onClick={(e) => { e.preventDefault(); go('quickstart') }}>
            Quickstart
          </a>
          <a className="btn btn-ghost" href={GH}>GitHub</a>
        </div>
      </section>
      {GROUPS.map((g) => (
        <section key={g} className="doc-section" id={slug(g)}>
          <span className="eyebrow">{g}</span>
          <div className="doc-grid">
            {PAGES.filter((p) => p.group === g).map((p) => (
              <a key={p.id} className="doc-tile" href={docsHref(p.id)} onClick={(e) => { e.preventDefault(); go(p.id) }}>
                <b>{p.title}</b>
                <span>{p.summary}</span>
              </a>
            ))}
          </div>
        </section>
      ))}
    </>
  )
}

function Page({ page, go }: { page: DocPage; go: (id: string) => void }) {
  const i = PAGES.indexOf(page)
  const prev = PAGES[i - 1]
  const next = PAGES[i + 1]
  return (
    <>
      <header className="doc-page-head">
        <span className="eyebrow">{page.group}</span>
        <h1>{page.title}</h1>
        <p>{page.summary}</p>
      </header>
      {page.sections.map((s) => (
        <section key={s.title} className="doc-section doc-prose" id={slug(s.title)}>
          <h2>
            <a href={`#${slug(s.title)}`}>{s.title}</a>
          </h2>
          {s.body}
        </section>
      ))}
      <nav className="doc-pager">
        {prev ? (
          <a href={docsHref(prev.id)} onClick={(e) => { e.preventDefault(); go(prev.id) }}>
            <span>Previous</span>
            <b>← {prev.title}</b>
          </a>
        ) : <span />}
        {next && (
          <a className="next" href={docsHref(next.id)} onClick={(e) => { e.preventDefault(); go(next.id) }}>
            <span>Next</span>
            <b>{next.title} →</b>
          </a>
        )}
      </nav>
    </>
  )
}

function Search({ onGo }: { onGo: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])

  const hits = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return PAGES
    return PAGES.filter((p) =>
      [p.title, p.summary, p.keywords ?? '', ...p.sections.map((s) => s.title)].join(' ').toLowerCase().includes(term),
    )
  }, [q])
  const close = () => {
    setOpen(false)
    setQ('')
    setSel(0)
  }
  const go = (id: string) => {
    onGo(id)
    close()
  }

  return (
    <>
      <button className="doc-search" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span>Search…</span>
        <kbd>⌘K</kbd>
      </button>
      {open &&
        createPortal(
          <div className="search-overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}>
            <div className="search-dialog" role="dialog" aria-modal="true" aria-label="Search the docs">
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  setSel(0)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') close()
                  else if (e.key === 'ArrowDown') {
                    e.preventDefault()
                    setSel((i) => Math.min(i + 1, hits.length - 1))
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault()
                    setSel((i) => Math.max(i - 1, 0))
                  } else if (e.key === 'Enter' && hits[sel]) go(hits[sel].id)
                }}
                placeholder="Search the docs…"
                aria-label="Search the docs"
              />
              <ul className="search-results" role="listbox">
                {hits.length ? (
                  hits.map((h, i) => (
                    <li key={h.id} role="option" aria-selected={i === sel}>
                      <button onMouseEnter={() => setSel(i)} onClick={() => go(h.id)}>
                        <span className="hit-group">{h.group}</span>
                        <b>{h.title}</b>
                        <span className="hit-summary">{h.summary}</span>
                      </button>
                    </li>
                  ))
                ) : (
                  <li className="empty">Nothing matches “{q}”.</li>
                )}
              </ul>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}

function OnThisPage({ titles }: { titles: readonly string[] }) {
  const [active, setActive] = useState(titles[0])
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-80px 0px -60% 0px' },
    )
    titles.forEach((t) => {
      const el = document.getElementById(slug(t))
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [titles])
  return (
    <nav className="docs-rail-nav">
      <span className="eyebrow">On this page</span>
      {titles.map((t) => (
        <a key={t} href={`#${slug(t)}`} className={active === slug(t) || active === t ? 'active' : ''}>
          {t}
        </a>
      ))}
    </nav>
  )
}

export function Docs() {
  const [route, setRoute] = useState(fromLocation)
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    const id = fromLocation()
    if (location.pathname.replace(/\/+$/, '') !== docsHref(id)) history.replaceState(null, '', docsHref(id) + location.hash)
    const onPop = () => {
      setRoute(fromLocation())
      setMenu(false)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  useEffect(() => {
    const page = PAGES.find((p) => p.id === route)
    document.title = page ? `${page.title} · Lode docs` : 'Lode docs'
  }, [route])
  const go = (id: string) => {
    history.pushState(null, '', docsHref(id))
    setRoute(id)
    setMenu(false)
    window.scrollTo(0, 0)
  }
  const page = PAGES.find((p) => p.id === route)
  const titles = page ? page.sections.map((s) => s.title) : GROUPS

  return (
    <div className="docs">
      <aside className={`docs-side${menu ? ' open' : ''}`}>
        <div className="docs-side-top">
          <a className="docs-brand" href="/">
            <img src="/logo.webp" alt="" />
            <span>lode</span>
            <small>Docs</small>
          </a>
          <button className="docs-menu" aria-expanded={menu} aria-label="Docs menu" onClick={() => setMenu((m) => !m)}>
            <span />
            <span />
          </button>
        </div>
        <div className="docs-side-body">
          <Search onGo={go} />
          <a className={`docs-link${route === 'overview' ? ' active' : ''}`} href="/docs" onClick={(e) => { e.preventDefault(); go('overview') }}>
            Overview
          </a>
          {GROUPS.map((g) => (
            <div key={g} className="docs-group">
              <span className="docs-group-title">{g}</span>
              {PAGES.filter((p) => p.group === g).map((p) => (
                <a
                  key={p.id}
                  className={`docs-link${route === p.id ? ' active' : ''}`}
                  href={docsHref(p.id)}
                  onClick={(e) => { e.preventDefault(); go(p.id) }}
                  aria-current={route === p.id ? 'page' : undefined}
                >
                  {p.title}
                </a>
              ))}
            </div>
          ))}
          <nav className="docs-out">
            <a href={`${GH}/tree/main/docs/adr`}>ADRs ↗</a>
            <a href={GH}>GitHub ↗</a>
            <a href="/">Home</a>
          </nav>
        </div>
      </aside>

      <div className="docs-body">
        <nav className="docs-tabs" aria-label="Docs sections">
          {TABS.map((t) => (
            <a key={t.id} href={docsHref(t.id)} onClick={(e) => { e.preventDefault(); go(t.id) }} aria-current={route === t.id ? 'page' : undefined}>
              {t.label}
            </a>
          ))}
        </nav>
        <main className="docs-main" key={route}>
          {page ? <Page page={page} go={go} /> : <Overview go={go} />}
        </main>
      </div>

      <aside className="docs-rail" aria-label="On this page">
        <OnThisPage key={route} titles={titles} />
      </aside>
    </div>
  )
}
