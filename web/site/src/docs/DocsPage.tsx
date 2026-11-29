import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import '@fontsource-variable/funnel-display/wght.css'
import '@fontsource-variable/geist-mono/wght.css'
import { Icon } from './Icon'
import { Ore } from './Ore'
import { BounceSidebar } from './nexvyn/BounceSidebar'
import { NavigationCompass } from './nexvyn/NavigationCompass'
import { ScrollIndicator } from './nexvyn/ScrollIndicator'
import { GH, PAGES, type DocPage } from './content'
import './docs.css'

// Lode's docs follow Graft's docs (github.com/404khai/graft/tree/main/web/src/docs):
// the same layout, components and paper palette, with Lode's illustrations and teal.

const ROUTES = [{ id: 'overview', title: 'Overview' }, ...PAGES.map((p) => ({ id: p.id, title: p.title }))]
const TABS = [
  { label: 'Documentation', id: 'overview' },
  { label: 'S3 compatibility', id: 's3-compatibility' },
  { label: 'MCP', id: 'foreman' },
  { label: 'CLI', id: 'cli' },
]

/** Pages live at /docs/<id>; /docs is the overview. */
export const docsHref = (id: string) => (id === 'overview' ? '/docs' : `/docs/${id}`)
const known = (id: string | undefined) => (id && ROUTES.some((r) => r.id === id) ? id : undefined)
const fromLocation = () =>
  known(location.pathname.match(/^\/docs\/([a-z0-9-]+)\/?$/)?.[1]) ?? known(location.hash.slice(1)) ?? 'overview'

function TileArt({ page }: { page: DocPage }) {
  return <img className={`doc-tile-art art-${page.art}`} src={`/art/${page.art}.svg`} alt="" />
}

function Overview() {
  return (
    <>
      <section className="doc-banner" data-section-index={0}>
        <div className="doc-banner-ore" aria-hidden="true">
          <Ore kind="rock" className="dbo-rock" />
          <Ore kind="pick" className="dbo-pick" style={{ '--r': '-18deg', '--d': '-3s' }} />
          <Ore kind="shards" className="dbo-shards" style={{ '--r': '-8deg', '--d': '-1s' }} />
          <Ore kind="nugget" className="dbo-nugget" style={{ '--r': '14deg', '--d': '-5s' }} />
        </div>
        <div className="doc-banner-copy">
          <span className="eyebrow">Lode / Docs</span>
          <h1>Lode documentation</h1>
          <p>
            Lode is a self-hostable, S3-compatible object store: content-addressed nuggets, replication or erasure
            coding across veins, self-healing repair, and an MCP server for agents. Drag the dial, or just scroll.
          </p>
        </div>
        <NavigationCompass
          className="doc-compass"
          links={[
            { angle: 345, label: 'Quickstart', href: '/docs/quickstart' },
            { angle: 75, label: 'S3 API', href: '/docs/s3-compatibility' },
            { angle: 165, label: 'MCP', href: '/docs/foreman' },
            { angle: 255, label: 'Concepts', href: '/docs/architecture' },
          ]}
        />
      </section>

      <section className="doc-section" data-section-index={1}>
        <span className="eyebrow">Start here</span>
        <div className="doc-grid">
          {PAGES.map((p) => (
            <a key={p.id} className="doc-tile" href={docsHref(p.id)}>
              <div className="doc-tile-stage">
                <TileArt page={p} />
              </div>
              <div className="doc-tile-copy">
                <b>{p.title}</b>
                <span>{p.summary}</span>
              </div>
            </a>
          ))}
        </div>
      </section>
    </>
  )
}

function Page({ page }: { page: DocPage }) {
  const next = PAGES[PAGES.indexOf(page) + 1]
  return (
    <>
      <header className="doc-page-head">
        <Ore kind={page.art} className="doc-page-peek" style={{ '--r': '-12deg' }} />
        <span className="eyebrow">{page.group}</span>
        <h1>{page.title}</h1>
        <p>{page.summary}</p>
      </header>
      {page.sections.map((s, i) => (
        <section key={s.title} className="doc-section doc-prose" data-section-index={i} id={s.title.toLowerCase().replace(/\W+/g, '-')}>
          <h2>{s.title}</h2>
          {s.body}
        </section>
      ))}
      {next && (
        <a className="doc-next" href={docsHref(next.id)}>
          <span>Next</span>
          <b>
            {next.title} <Icon name="arrow-right" />
          </b>
        </a>
      )}
    </>
  )
}

function Search({ onGo }: { onGo: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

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
    if (!open) return
    input.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const t = trigger.current
    return () => {
      document.body.style.overflow = prev
      t?.focus()
    }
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
      <button ref={trigger} className="doc-search" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Icon name="search" />
        <span>Search…</span>
        <kbd>⌘K</kbd>
      </button>

      {open &&
        createPortal(
          <div className="search-overlay docs-theme" onMouseDown={(e) => e.target === e.currentTarget && close()}>
            <div className="search-dialog" role="dialog" aria-modal="true" aria-label="Search the docs">
              <Ore kind="crystal" className="sd-tree-l" />
              <Ore kind="shards" className="sd-tree-r" style={{ '--d': '-3s' }} />
              <Ore kind="nugget" className="sd-leaf" style={{ '--r': '150deg', '--d': '-1s' }} />
              <div className="search-box">
                <div className="search-field">
                  <Icon name="search" />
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
                    aria-controls="search-results"
                    aria-activedescendant={hits[sel] ? `hit-${hits[sel].id}` : undefined}
                  />
                  <kbd>esc</kbd>
                </div>
                <ul className="search-results" id="search-results" role="listbox">
                  {hits.length ? (
                    hits.map((h, i) => (
                      <li key={h.id} id={`hit-${h.id}`} role="option" aria-selected={i === sel}>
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
                <div className="search-foot">
                  <span>
                    <Icon name="up-down" size={14} /> to move
                  </span>
                  <span>
                    <Icon name="enter" size={14} /> to open
                  </span>
                  <span>esc to close</span>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}

export function Docs() {
  const [route, setRoute] = useState(fromLocation)
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    document.body.classList.add('docs-body-bg')
    const id = fromLocation()
    if (location.pathname.replace(/\/+$/, '') !== docsHref(id)) history.replaceState(null, '', docsHref(id))
    const onPop = () => {
      setRoute(fromLocation())
      setMenu(false)
    }
    window.addEventListener('popstate', onPop)
    window.addEventListener('hashchange', onPop)
    return () => {
      document.body.classList.remove('docs-body-bg')
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('hashchange', onPop)
    }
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
  const sections = page ? page.sections.map((s) => s.title) : ['Overview', 'Start here']
  const index = ROUTES.findIndex((r) => r.id === route)

  return (
    <div className="docs docs-theme">
      <aside className={`docs-side${menu ? ' open' : ''}`}>
        <div className="docs-side-top">
          <a className="docs-brand" href="/">
            <img className="docs-brand-logo" src="/logo.webp" alt="" />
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
          <BounceSidebar items={ROUTES.map((r) => r.title)} value={index} onChange={(i) => go(ROUTES[i].id)} />
          <nav className="docs-out">
            <a href={`${GH}/tree/main/docs/adr`}>
              ADRs <Icon name="external" size={13} />
            </a>
            <a href={GH}>
              GitHub <Icon name="external" size={13} />
            </a>
            <a href="/">
              Home <Icon name="external" size={13} />
            </a>
          </nav>
        </div>
      </aside>

      <div className="docs-body">
        <nav className="docs-tabs" aria-label="Docs sections">
          {TABS.map((t) => (
            <a
              key={t.id}
              href={docsHref(t.id)}
              onClick={(e) => {
                e.preventDefault()
                go(t.id)
              }}
              aria-current={route === t.id ? 'page' : undefined}
            >
              {t.label}
            </a>
          ))}
        </nav>
        <main className="docs-main" key={route}>
          {page ? <Page page={page} /> : <Overview />}
        </main>
      </div>

      <aside className="docs-rail" aria-label="On this page">
        <ScrollIndicator key={route} sections={sections.map((title) => ({ id: title, title }))} />
      </aside>
    </div>
  )
}
