import { useRef, useState } from 'react'
import { FILMS } from '../data'
import { FILM } from '../assets'

/** Films stream from the shop's own server. A preview hosted elsewhere may block that, so there the card links to the film. */
const INLINE = !/claude/.test(location.hostname)

export function Films() {
  const row = useRef<HTMLUListElement>(null)
  const [playing, setPlaying] = useState<string | null>(null)
  const move = (d: 1 | -1) => {
    const el = row.current!, card = el.children[1] as HTMLElement, step = card.offsetLeft - (el.children[0] as HTMLElement).offsetLeft
    el.scrollBy({ left: d * step * Math.max(1, Math.floor(el.clientWidth / step) - 1), behavior: 'smooth' })
  }
  return (
    <section id="journey" data-cover="#b5d9d6" className="relative bg-sky py-24 text-ink md:py-36">
      <div className="gutter flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
        <div>
          <h2 className="t-big max-w-[10em]">A coffee journey, from our workers to you</h2>
          <p className="lead mt-6 max-w-[34rem]">Passionate and hardworking, our team brings every cup to life with care and commitment.</p>
        </div>
        <div className="flex gap-3">
          <button className="btn" onClick={() => move(-1)}>Back</button>
          <button className="btn" onClick={() => move(1)}>Next step</button>
        </div>
      </div>
      <ul ref={row} tabIndex={0} aria-label="Nine short films, from the farm to the tasting table"
        onKeyDown={e => { if (e.target === row.current && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1) } }}
        className="films mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-6">
        {FILMS.map(f => (
          <li key={f.id} className="w-[min(76vw,23rem)] flex-none snap-start">
            <div className="film relative aspect-[4/5] overflow-hidden rounded-[2.5rem] bg-storm">
              {playing === f.id ? (
                <video src={f.src} poster={FILM[f.id]} autoPlay controls playsInline className="size-full object-cover" aria-label={`Film: ${f.name}`} onEnded={() => setPlaying(null)} />
              ) : (
                <>
                  <img src={FILM[f.id]} alt={f.alt} loading="lazy" className="size-full object-cover" />
                  {INLINE
                    ? <button className="play" onClick={() => setPlaying(f.id)} aria-label={`Play the film: ${f.name}`}><Triangle /></button>
                    : <a className="play" href={f.src} target="_blank" rel="noreferrer" aria-label={`Open the film: ${f.name}`}><Triangle /></a>}
                </>
              )}
            </div>
            <h3 className="t-mid mt-5">{f.name}</h3>
            <p className="mt-1">{f.line}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

const Triangle = () => <span><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M8 4.8v14.4a1 1 0 0 0 1.5.9l11.6-7.2a1 1 0 0 0 0-1.8L9.500 3.900A1 1 0 0 0 8 4.800Z" fill="currentColor" /></svg></span>
