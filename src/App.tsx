import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react'
import Home from './pages/Home'
import { Impressum, Story } from './pages/Pages'
import { S, hasWebGL, invalidate, prefersReduced } from './state'
import { LOGO } from './assets/logo'

const Stage = lazy(() => import('./three/Stage'))
if (import.meta.env.DEV) Object.assign(window, { S, invalidate })

type Page = 'home' | 'story' | 'impressum'
const read = (): Page => (location.hash === '#story' ? 'story' : location.hash === '#impressum' ? 'impressum' : 'home')

export default function App() {
  const [page, setPage] = useState<Page>(read)
  const [ready, setReady] = useState(false)
  /** Reduced motion or no WebGL: the homepage becomes a still, un-pinned page. */
  const still = useMemo(() => prefersReduced() || !hasWebGL, [])

  useEffect(() => {
    const on = () => {
      const next = read()
      setPage(p => { if (p !== next) scrollTo(0, 0); return next })
      if (next === 'home' && location.hash.length > 1) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView())
    }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  const onReady = useCallback(() => setReady(true), [])

  return (
    <>
      <Header page={page} />
      {!still && page === 'home' && (
        <div className="fixed inset-0 transition-opacity duration-700" style={{ opacity: ready ? 1 : 0 }} aria-hidden="true">
          <Suspense fallback={null}><Stage onReady={onReady} /></Suspense>
        </div>
      )}
      {page === 'home' ? <Home still={still} /> : page === 'story' ? <Story /> : <Impressum />}
    </>
  )
}

export const Logo = ({ className }: { className: string }) => (
  <svg viewBox={LOGO.box} className={className} role="img" aria-label="Monsoon Beans"><path d={LOGO.d} fill="currentColor" fillRule="evenodd" /></svg>
)

const NAV: [string, string][] = [['Our story', '#story'], ['Our coffee', '#coffee'], ['Our journey', '#journey'], ['Bean in touch', '#contact']]

function Header({ page }: { page: Page }) {
  const cur = (h: string) => (h === '#story' && page === 'story' ? 'page' as const : undefined)
  return (
    <header className="head tone gutter fixed inset-x-0 top-0 z-40 flex items-center justify-between py-3 md:py-4">
      <a href="#top" className="py-2"><Logo className="h-7 w-auto md:h-9" /></a>
      <nav className="hidden gap-8 font-semibold md:flex" aria-label="Main">
        {NAV.map(([t, h]) => <a key={h} className="link" href={h} aria-current={cur(h)}>{t}</a>)}
      </nav>
      <details className="group relative font-semibold md:hidden">
        <summary className="link cursor-pointer list-none [&::-webkit-details-marker]:hidden">Menu</summary>
        <nav className="absolute right-0 top-full grid w-56 gap-1 rounded-2xl bg-ink p-5 text-xl text-white" aria-label="Main">
          {NAV.map(([t, h]) => <a key={h} className="py-2" href={h} onClick={e => { (e.currentTarget.closest('details') as HTMLDetailsElement).open = false }}>{t}</a>)}
        </nav>
      </details>
    </header>
  )
}
