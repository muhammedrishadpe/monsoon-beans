import { useCallback, useEffect, useRef, useState } from 'react'
import { S, invalidate } from '../state'

const WEEKS = 16, SECONDS = 6

function verdict(w: number) {
  if (w < 5) return ['Still green', 'A few wet weeks change very little. Give it more rain.']
  if (w < 12) return ['Getting there', 'The bean has started to swell and its colour is fading. The acidity is going too.']
  return ['Monsooned', 'Larger and paler than before. In the cup it is mild, heavy and low in acid.']
}

/** Hold the button and it rains; the bean on stage swells and turns pale. */
export function HoldForRain({ still }: { still: boolean }) {
  const [on, setOn] = useState(false)
  const [done, setDone] = useState<number | null>(null)
  const week = useRef(0), raf = useRef(0), last = useRef(0), active = useRef(false)
  const num = useRef<HTMLSpanElement>(null), bar = useRef<HTMLSpanElement>(null)

  const stop = useCallback(() => {
    if (!active.current) return
    active.current = false; setOn(false); setDone(week.current)
  }, [])
  const loop = useCallback((now: number) => {
    const dt = Math.min(0.05, Math.max(0, now - last.current) / 1000); last.current = now
    if (active.current) {
      week.current = Math.min(WEEKS, week.current + dt * WEEKS / SECONDS)
      S.rain += (1 - S.rain) * Math.min(1, dt * 4)
      if (week.current >= WEEKS) stop()
    } else S.rain += (0.22 - S.rain) * Math.min(1, dt * 3)
    S.wet += (week.current / WEEKS - S.wet) * Math.min(1, dt * 6)
    if (num.current) num.current.textContent = String(Math.round(week.current))
    if (bar.current) bar.current.style.transform = `scaleX(${week.current / WEEKS})`
    invalidate()
    raf.current = active.current || Math.abs(S.rain - 0.22) > 0.01 || Math.abs(S.wet - week.current / WEEKS) > 0.005 ? requestAnimationFrame(loop) : 0
  }, [stop])
  const start = () => {
    if (active.current) return
    if (week.current >= WEEKS) week.current = 0
    active.current = true; setOn(true); setDone(null); last.current = performance.now()
    if (!raf.current) raf.current = requestAnimationFrame(loop)
  }
  useEffect(() => {
    const ev = ['pointerup', 'pointercancel', 'blur'] as const
    ev.forEach(e => addEventListener(e, stop))
    return () => { ev.forEach(e => removeEventListener(e, stop)); cancelAnimationFrame(raf.current); S.wet = 0 }
  }, [stop])
  const [title, text] = done === null ? ['', ''] : verdict(done)

  return (
    <div className="gutter sticky top-0 flex min-h-svh flex-col justify-end pb-9 text-white wide:justify-center wide:pb-0" style={still ? { position: 'relative', paddingBlock: 110, background: '#0d3b42' } : undefined}>
      <div className="w-full max-w-[31rem]">
        <div className="grid" aria-live="polite">
          <div className="cap" data-on={!on && done === null}>
            <h2 className="t-big">Now it needs rain</h2>
            <p className="lead mt-4 text-white/85">From June to September the beans lie in open warehouses on India’s southwest coast, spread thin and raked by hand, while the monsoon wind blows through. It takes twelve to sixteen weeks.</p>
          </div>
          <div className="cap num" data-on={on} aria-hidden="true">
            <p className="font-display text-[clamp(6rem,15vw,13rem)] font-bold leading-[.8] tracking-[-.06em]"><span ref={num}>0</span></p>
            <p className="lead mt-3">weeks in the monsoon wind</p>
          </div>
          <div className="cap" data-on={!on && done !== null}>
            <h2 className="t-big">{title}</h2>
            <p className="lead mt-4 text-white/85">{done !== null && `${Math.round(done)} ${Math.round(done) === 1 ? 'week' : 'weeks'}. `}{text}</p>
          </div>
        </div>
        <div className="mt-7 h-3 overflow-hidden rounded-full bg-white/20"><span ref={bar} className="block h-full origin-left rounded-full bg-sky" style={{ transform: 'scaleX(0)' }} /></div>
        <button id="rain" className="btn mt-6 w-full sm:w-auto" data-on={on} style={{ touchAction: 'none', ['--b' as string]: '#fff', ['--f' as string]: '#0d3b42' }}
          onPointerDown={e => { if (e.button === 0) start() }}
          onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start() } }}
          onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') stop() }}
          onBlur={stop} onContextMenu={e => e.preventDefault()}
        >{on ? 'Let go to stop the rain' : done === null ? 'Hold to make it rain' : done >= WEEKS ? 'Start again with a green bean' : 'Hold for more rain'}</button>
      </div>
    </div>
  )
}
