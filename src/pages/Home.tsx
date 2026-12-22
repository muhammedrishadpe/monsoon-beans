import { useEffect, useRef, useState } from 'react'
import { CARE, COFFEES, FOUNDER, INTRO, LABELS, LAYERS, PARTS, VALUES, WELCOME } from '../data'
import { S, labelEls } from '../state'
import { createScore, T } from './score'
import { HoldForRain } from '../components/HoldForRain'
import { Contact, Footer } from '../components/Contact'
import { Films } from '../components/Films'
import { FILM, IMG } from '../assets'

export default function Home({ still }: { still: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const temp = useRef<HTMLSpanElement>(null), bar = useRef<HTMLSpanElement>(null), line = useRef<HTMLSpanElement>(null)
  const score = useRef<ReturnType<typeof createScore> | null>(null)
  const [layer, setLayer] = useState(-1), [bean, setBean] = useState(0), [part, setPart] = useState(-1)

  useEffect(() => {
    if (still) {
      const h = document.documentElement
      h.dataset.tone = 'light'; h.dataset.nav = 'still'
      return () => { delete h.dataset.tone; delete h.dataset.nav }
    }
    score.current = createScore(root.current!, {
      layer: setLayer, bean: i => { if (i >= 0) setBean(i) }, part: setPart,
      tick() {
        if (temp.current) temp.current.textContent = String(Math.round(S.temp))
        if (bar.current) bar.current.textContent = S.bar.toFixed(1)
        if (line.current) line.current.style.transform = `scaleX(${S.water})`
      },
    })
    if (import.meta.env.DEV) Object.assign(window, { score: score.current })
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView()
    return () => { score.current?.destroy(); score.current = null }
  }, [still])
  const jump = (t: number) => scrollTo({ top: score.current!.scrollFor(t), behavior: 'smooth' })

  return (
    <div ref={root} id="top" className="relative">
      <main>
        {/* hero */}
        <section className="relative min-h-svh overflow-hidden text-ink" style={still ? { background: '#b5d9d6' } : undefined}>
          <div className="gutter relative z-10 flex min-h-svh flex-col justify-end pb-8 wide:justify-center wide:pb-0">
            <h1 className="t-hero">Beans<br />with<br />purpose</h1>
            <p className="lead mt-5 max-w-[25rem] wide:mt-8 wide:max-w-[27rem]">{INTRO}</p>
          </div>
          {still && <img src={IMG.cherry} alt="A ripe red coffee cherry with rain drops, hanging from a twig with green leaves" className="absolute inset-x-0 top-16 mx-auto h-[46svh] object-contain wide:inset-x-auto wide:right-[4vw] wide:top-[24svh] wide:h-auto wide:w-[54vw]" />}
        </section>

        {/* the fruit, layer by layer */}
        {still ? <Still img={IMG.cherryOpen} alt="Coffee cherry opened into skin, pulp, parchment, silver skin and two green beans" title="Open a coffee cherry" rows={LAYERS} stop="cherry" /> : (
          <section data-stop="cherry" className="relative h-[620vh] text-ink" aria-label="Inside a coffee cherry">
            <div className="sticky top-0 h-svh overflow-hidden">
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                {[...LAYERS, { id: 'bean', name: 'Bean' }].map((l, i) => <Tag key={l.id} id={l.id} name={l.name} side={['up', 'down', 'up', 'down', 'up'][i]} tall={i % 2 ? 'left' : 'right'} len={[31, 31, 27, 27, 33][i]} />)}
              </div>
              <Captions show={layer >= 0 && layer < 4}>
                {LAYERS.map((l, i) => <div key={l.id} className="cap max-w-[26rem] wide:self-center" data-on={layer === i}><h2 className="t-name">{l.name}</h2><p className="lead mt-3 wide:mt-5">{l.line}</p></div>)}
              </Captions>
              <div className="gutter absolute inset-x-0 bottom-9 grid wide:bottom-12">
                <div className="cap max-w-[30rem]" data-on={layer === 4}><h2 className="t-mid">Two beans, four coats</h2><p className="lead mt-2">Every coffee bean starts as the seed of a red fruit.</p></div>
              </div>
            </div>
          </section>
        )}

        {/* monsoon */}
        <section data-stop="rain" className="relative h-[190vh]" aria-label="Monsoon" style={still ? { height: 'auto' } : undefined}><HoldForRain still={still} /></section>

        {/* welcome */}
        <section data-stop="welcome" data-cover="#14532f" data-ink="dark" className="relative bg-leaf text-white">
          <div className="gutter grid min-h-svh items-center gap-x-[6vw] gap-y-14 py-28 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="font-display text-[clamp(6.5rem,19vw,18rem)] font-bold leading-[1.05] text-turmeric" lang="ml" aria-hidden="true">മഴ</p>
              <h2 className="t-big">{WELCOME.title}</h2>
              <p className="lead mt-7 max-w-[38rem]">{WELCOME.text}</p>
              <p className="mt-6 text-white/80"><span lang="ml">മഴ</span> is Malayalam for rain. You say it “mazha”.</p>
            </div>
            <figure className="md:col-span-5 md:-mr-[5vw]">
              <img src={FILM.picker} width={814} height={1234} alt="A woman in a blue sari picking ripe coffee cherries among tall green bushes" className="h-auto max-h-[88svh] w-full rounded-[2.5rem] object-cover object-bottom md:rounded-r-none" />
            </figure>
          </div>
        </section>

        {/* three species */}
        {still ? (
          <section data-stop="trio" id="coffee" className="gutter grid gap-16 bg-turmeric py-28 text-ink md:grid-cols-3">
            {COFFEES.map((c, i) => <div key={c.id}><img src={[IMG.arabica, IMG.robusta, IMG.liberica][i]} alt={`A green ${c.name} bean`} className="h-56 object-contain" /><h2 className="t-big mt-8">{c.name}</h2><p className="mt-3 font-semibold">{c.tag}</p><p className="lead mt-3">{c.text}</p></div>)}
          </section>
        ) : (
          <section data-stop="trio" id="coffee" className="relative h-[340vh] text-ink" aria-label="Our coffee collection">
            <div className="sticky top-0 h-svh overflow-hidden">
              <div className="gutter flex h-full flex-col justify-end pb-9 wide:justify-center wide:pb-0">
                <div className="grid">
                  {COFFEES.map((c, i) => (
                    <div key={c.id} className="cap max-w-[33rem]" data-on={bean === i}>
                      <h2 className="t-name">{c.name}</h2><p className="mt-3 text-[1.25rem] font-semibold">{c.tag}</p><p className="lead mt-3">{c.text}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-8 flex gap-6 font-semibold">
                  {COFFEES.map((c, i) => <button key={c.id} className="link" aria-current={bean === i ? 'step' : undefined} onClick={() => jump(T.trio[i])}>{c.name}</button>)}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* care */}
        <section data-stop="care" data-cover="#ffffff" className="relative bg-white text-ink">
          <div className="gutter min-h-svh py-28 md:py-40">
            <h2 className="t-big max-w-[13em]">Let every sip guide you toward people, planet and purpose</h2>
            <div className="mt-20 grid gap-20 md:gap-28">
              {CARE.map((c, i) => (
                <div key={c.id} className="grid items-center gap-x-16 gap-y-8 md:grid-cols-12">
                  <div className={`md:col-span-5 ${i % 2 ? 'md:order-2 md:col-start-8' : ''}`}><Drawing id={c.id} /></div>
                  <div className={`md:col-span-6 ${i % 2 ? 'md:col-start-1 md:row-start-1' : ''}`}><h3 className="t-mid">{c.name}</h3><p className="lead mt-4 max-w-[34rem]">{c.text}</p></div>
                </div>
              ))}
            </div>
            <ul className="mt-28 flex flex-wrap gap-x-10 gap-y-3 font-display text-[clamp(1.7rem,3.4vw,3.3rem)] font-bold leading-tight tracking-[-.03em] text-leaf">{VALUES.map(x => <li key={x}>{x}.</li>)}</ul>
          </div>
        </section>

        {/* the machine */}
        {still ? <Still img={IMG.machineOpen} alt="Exploded view of an espresso machine: shell, water tank, pump, boiler, brew group, coffee, portafilter, cup and drip tray" title="And how it ends up in your cup" rows={PARTS} stop="machine" /> : (
          <section data-stop="machine" className="relative h-[1080vh] text-ink" aria-label="From bean to cup, inside an espresso machine">
            <div className="sticky top-0 h-svh overflow-hidden">
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                {LABELS.map((l, i) => <Tag key={l.id} {...l} side={['up', 'up', 'down', 'up', 'down', 'up', 'down', 'up', 'up'][i]} tall={l.id === 'panelR' ? '' : i % 2 ? 'left' : 'right'} len={[13, 9, 21, 17, 19, 15, 17, 15, 21][i]} />)}
              </div>
              <Intro show={part === -1} />
              <Captions raised show={part >= 0 && part < 6}>
                {PARTS.map((p, i) => <div key={p.id} className="cap max-w-[25rem] wide:self-center" data-on={part === i}><h2 className="t-big">{p.name}</h2><p className="lead mt-3 wide:mt-5">{p.line}</p></div>)}
              </Captions>
              <div className="gutter absolute bottom-[104px] left-0 hidden wide:grid"><div className="cap max-w-[22rem]" data-on={part === 6}><h2 className="t-mid">All of this for one bean</h2><p className="lead mt-2">Keep scrolling and it goes back together.</p></div></div>
              <div className="gutter absolute inset-x-0 bottom-9 grid wide:bottom-auto wide:top-1/2 wide:-translate-y-1/2">
                <div className="cap max-w-[29rem]" data-on={part === 7}><h2 className="t-big">From our hands to yours</h2><p className="lead mt-4">It’s not just coffee. It’s a story in every sip.</p><a href="#contact" className="btn mt-7" style={{ ['--b' as string]: '#b8122a' }}>Ask about our beans</a></div>
              </div>
              <div className="gutter absolute inset-x-0 bottom-0 bg-(--room)/99 pb-3 transition-opacity duration-500" style={{ opacity: part >= 0 && part < 7 ? 1 : 0, visibility: part >= 0 && part < 7 ? 'visible' : 'hidden' }}>
                <div className="absolute inset-x-0 top-0 h-[2px] bg-ink/15"><span ref={line} className="absolute inset-x-0 -top-px h-[5px] origin-left bg-cherry" style={{ transform: 'scaleX(0)' }} /></div>
                <div className="flex items-center justify-between gap-6 pt-4">
                  <ol className="hidden gap-6 font-semibold wide:flex">{PARTS.map((p, i) => <li key={p.id}><button className="link" aria-current={part === i ? 'step' : undefined} onClick={() => jump(T.parts[i])}>{p.name}</button></li>)}</ol>
                  <p className="num flex w-full justify-between gap-8 text-[1.5rem] font-semibold leading-none wide:w-auto" aria-hidden="true"><span><span ref={temp}>18</span> °C</span><span><span ref={bar}>0.0</span> bar</span></p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* founder */}
        <section data-cover="#b8122a" data-ink="dark" className="relative bg-cherry text-white">
          <div className="gutter grid min-h-svh items-center gap-x-16 gap-y-12 py-28 md:grid-cols-12">
            <blockquote className="md:col-span-8">
              <p className="font-display text-[clamp(2rem,4.3vw,4.4rem)] font-bold leading-[1.04] tracking-[-.035em]">“{FOUNDER.quote}”</p>
              <a href="#story" className="btn mt-10" style={{ ['--b' as string]: '#fff', ['--f' as string]: '#b8122a' }}>Read our story</a>
            </blockquote>
            <figure className="md:col-span-3 md:col-start-10">
              <img src={IMG.founder} alt="Muneer Bappu, smiling, in sunglasses, in front of green trees" width={500} height={540} className="h-auto w-44 rounded-[2rem] md:w-full md:max-w-60" />
              <figcaption className="mt-4"><span className="font-display text-2xl font-bold leading-none">{FOUNDER.name}</span><br />{FOUNDER.role}</figcaption>
            </figure>
          </div>
        </section>

        <Films />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}

/** Caption column on wide screens, a solid sheet at the bottom on tall ones. */
function Captions({ children, raised, show = true }: { children: React.ReactNode; raised?: boolean; show?: boolean }) {
  return (
    <div className={`gutter absolute inset-x-0 grid pb-7 pt-5 transition-opacity duration-500 wide:bottom-auto wide:top-1/2 wide:-translate-y-1/2 wide:bg-transparent wide:py-0 bg-(--room)/99 ${raised ? 'bottom-[52px]' : 'bottom-0'}`} style={{ opacity: show ? 1 : 0 }}>{children}</div>
  )
}

function Intro({ show }: { show: boolean }) {
  return (
    <div className="gutter absolute inset-x-0 bottom-9 grid wide:bottom-auto wide:top-1/2 wide:-translate-y-1/2">
      <div className="cap max-w-[27rem]" data-on={show}><h2 className="t-big">And how it ends up in your cup</h2><p className="lead mt-4">We deal in beans, not machines. But this is where ours want to go, so we opened one up.</p></div>
    </div>
  )
}

function Tag({ id, name, side, tall, len }: { id: string; name: string; side: string; tall: string; len: number }) {
  const q = '(min-width: 768px) and (min-aspect-ratio: 5/4)'
  const [wide, setWide] = useState(() => matchMedia(q).matches)
  useEffect(() => { const m = matchMedia(q), f = () => setWide(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  if (!wide && !tall) return null
  return <div className="tag" data-side={wide ? side : tall} style={{ ['--len' as string]: `${len}vh` }} ref={el => { if (el) labelEls.set(id, el); else labelEls.delete(id) }}><b /><i /><span>{name}</span></div>
}

/** Un-pinned version for reduced motion and browsers without WebGL. */
function Still({ img, alt, title, rows, stop }: { img: string; alt: string; title: string; rows: { id: string; name: string; line: string }[]; stop: string }) {
  return (
    <section data-stop={stop} className="gutter bg-mist py-24 text-ink">
      <h2 className="t-big max-w-[12em]">{title}</h2>
      <div className="mt-14 grid gap-12 md:grid-cols-2">
        <img src={img} alt={alt} className="mx-auto max-h-[86svh] object-contain md:sticky md:top-10" />
        <ol className="grid content-start gap-10">{rows.map(p => <li key={p.id}><h3 className="t-mid">{p.name}</h3><p className="lead mt-2 max-w-[32rem]">{p.line}</p></li>)}</ol>
      </div>
    </section>
  )
}

/** Three flat drawings in the site's own colours. */
function Drawing({ id }: { id: string }) {
  if (id === 'soil') return (
    <svg viewBox="0 0 400 300" role="img" aria-label="A coffee seedling growing out of dark soil" className="w-full rounded-[2.5rem]">
      <rect width="400" height="300" fill="#f3b52f" /><circle cx="318" cy="78" r="38" fill="#fff" opacity=".75" />
      <path d="M0 214C70 192 130 206 200 200s140-14 200 8v92H0Z" fill="#5a2a1b" /><path d="M0 250c80-18 150 6 220-4s120-12 180 4v50H0Z" fill="#3d1a11" />
      <path d="M200 204C198 170 204 140 200 96" stroke="#14532f" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M200 150c-20-46-70-56-104-44 12 38 58 62 104 44Z" fill="#1f7a45" /><path d="M200 150c-28-24-62-36-104-44" stroke="#14532f" strokeWidth="3" fill="none" />
      <path d="M201 128c18-48 66-62 104-50-10 42-56 66-104 50Z" fill="#2b9455" /><path d="M201 128c28-26 62-40 104-50" stroke="#14532f" strokeWidth="3" fill="none" />
      <path d="M200 98c-14-18-12-42 2-58 14 18 14 40-2 58Z" fill="#6bbf5b" />
      <path d="M200 206c-4 22-22 28-34 48M200 206c2 26 12 30 16 56M200 206c10 20 34 18 48 38" stroke="#d9a679" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>)
  if (id === 'water') return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Rain falling on terraced green hills with a stream" className="w-full rounded-[2.5rem]">
      <rect width="400" height="300" fill="#0d3b42" />
      <path d="M96 92a34 34 0 0 1 4-68 50 50 0 0 1 92-6 40 40 0 0 1 66 26 25 25 0 0 1-4 48Z" fill="#b5d9d6" />
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${66 + i * 24} ${112 + (i * 37) % 46}l-9 34`} stroke="#b5d9d6" strokeWidth="5" strokeLinecap="round" />)}
      <path d="M0 226c70-44 150-40 220-14s130 6 180-18v106H0Z" fill="#1f7a45" /><path d="M0 256c90-34 170-20 240-4s110 4 160-10v58H0Z" fill="#14532f" />
      <path d="M232 216c-26 16 30 24-6 42s-30 24-44 42h64c4-18 48-24 40-46s-46-20-54-38Z" fill="#7cc4c9" />
    </svg>)
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="A bee flying to a white coffee flower" className="w-full rounded-[2.5rem]">
      <rect width="400" height="300" fill="#b5d9d6" />
      <path d="M400 250c-90 10-150-10-210-60" stroke="#5d7b35" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M330 246c-10-52 24-86 70-92v80Z" fill="#1f7a45" /><path d="M270 236c-34 46-84 48-116 36 24-38 70-54 116-36Z" fill="#14532f" />
      <g transform="translate(286 150)">{[0, 72, 144, 216, 288].map(a => <path key={a} d="M0 0C-24-24-20-66 0-84 20-66 24-24 0 0Z" fill="#fff" transform={`rotate(${a})`} />)}<circle r="15" fill="#f3b52f" /></g>
      <path d="M36 210c40-6 24-60 62-62" stroke="#0f2623" strokeWidth="3" strokeDasharray="2 11" strokeLinecap="round" fill="none" />
      <g transform="translate(142 116) rotate(14)">
        <ellipse cx="-10" cy="-32" rx="17" ry="32" fill="#fff" opacity=".85" transform="rotate(-24)" /><ellipse cx="10" cy="-32" rx="15" ry="28" fill="#fff" opacity=".7" transform="rotate(18)" />
        <clipPath id="bee"><ellipse rx="44" ry="27" /></clipPath><g clipPath="url(#bee)"><rect x="-44" y="-27" width="88" height="54" fill="#f3b52f" /><path d="M-26-30v60M-6-30v60M14-30v60" stroke="#0f2623" strokeWidth="10" /></g>
        <circle cx="46" cy="-2" r="17" fill="#0f2623" /><circle cx="51" cy="-6" r="4" fill="#fff" /><path d="M52-16c4-14 12-16 18-16M44-18c0-12 6-18 10-20" stroke="#0f2623" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
    </svg>)
}
