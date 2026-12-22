import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { LAYERS, PARTS } from '../data'
import { S, invalidate, type Scene } from '../state'

gsap.registerPlugin(ScrollTrigger)

/** Moments on the master timeline. Scroll position is mapped onto these. */
export const T = {
  cherryIn: 1, cherryAll: 2.6, layers: [3.7, 4.7, 5.6, 6.4], cherryOut: 7,
  rain: 8, rainOut: 8.6,
  welcome: 9.6, trioIn: 10.6, trio: [10.9, 12, 13.1], trioOut: 13.5,
  care: 14.5, machineIn: 15.5, parts: [17.3, 18.3, 19.3, 20.3, 21.3, 22.3], partsAll: 23.7, close: 24.7, machineOut: 28.4,
  end: 30,
}
const ROOM = { sky: '#b5d9d6', mist: '#e3f0ed', storm: '#0d3b42', turmeric: '#f3b52f' }

/**
 * One timeline for the whole page. ScrollTrigger supplies the scroll position,
 * the timeline is eased towards it, so it plays the same forwards and backwards.
 */
export function createScore(root: HTMLElement, on: { layer(i: number): void; bean(i: number): void; part(i: number): void; tick(): void }) {
  Object.assign(S, {
    scene: 'cherry', open: 0, fly: 0, peel: 0, wet: 0, rain: 0, cx: 0, caz: 0.35, cel: 0.12, cdist: 7.8, cox: 0.18, coy: -0.09, clift: 0.09, cover: 0, trio: 0,
    ex: 0, coil: 0, puck: 0, ty: 1.75, az: 0.62, el: 0.1, dist: 10, ox: 0.2, oy: 0, lift: 0, over: 0, water: 0, temp: 18, bar: 0, flow: 0, fill: 0,
  })
  const room = { c: ROOM.sky }
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
  const io = 'power2.inOut'

  // the cherry turns, then opens
  tl.to(S, { caz: 0.05, cdist: 8.2, duration: 1 }, 0)
    .to(S, { open: 1, duration: 1.5 }, 1)
    .to(S, { cover: 1, cox: 0, coy: 0, caz: 0.5, cel: 0.16, clift: 0.045, duration: 1.2, ease: io }, 1.05)
    .to(room, { c: ROOM.mist, duration: 1, ease: io }, 1.2)
  // each layer, from the outside in
  LAYERS.forEach((l, i) => {
    const from = i ? T.layers[i - 1] + 0.25 : 3
    tl.to(S, { peel: i, cx: l.at, cdist: l.dist, cover: 0, cox: 0.17, caz: 0.62, cel: 0.12, clift: 0.05, duration: T.layers[i] - from - 0.08, ease: io }, from)
  })
  // only the bean stays, and the sky goes dark
  tl.to(S, { fly: 1, cx: 0, cdist: 4.6, caz: 0.1, cel: 0.05, clift: 0.05, duration: 1.1, ease: io }, 6.75)
    .to(room, { c: ROOM.storm, duration: 0.8, ease: io }, 7)
    .to(S, { rain: 0.22, duration: 0.6 }, 7.3)

  // three species, one after the other
  tl.set(room, { c: ROOM.turmeric }, T.welcome)
  tl.to(S, { trio: 1, duration: 0.75, ease: io }, T.trio[0] + 0.18).to(S, { trio: 2, duration: 0.75, ease: io }, T.trio[1] + 0.18)

  // the machine
  const M = T.machineIn
  tl.set(room, { c: ROOM.sky }, T.care)
  tl.to(S, { ex: 1, duration: 1.75 }, M + 0.1)
    .to(S, { dist: 22, ty: 5.2, ox: 0.12, duration: 0.9, ease: 'power1.inOut' }, M + 0.1)
    .to(S, { ty: PARTS[0].y, az: PARTS[0].az, el: PARTS[0].el, dist: PARTS[0].dist, ox: 0.18, lift: 0.03, duration: 0.8, ease: 'power2.out' }, M + 1)
    .to(room, { c: ROOM.mist, duration: 1.2, ease: io }, M + 0.3)
  PARTS.forEach((p, i) => {
    if (!i) return
    const from = T.parts[i - 1] + 0.27, d = T.parts[i] - from - 0.1
    tl.to(S, { ty: p.y, az: p.az, el: p.el, dist: p.dist, duration: d, ease: io }, from)
    tl.to(S, { water: p.water, temp: p.temp, bar: p.bar, duration: d + 0.2, ease: 'power1.inOut' }, from + 0.1)
  })
  tl.to(S, { coil: 1, duration: 0.5, ease: io }, T.parts[3] - 0.28).to(S, { coil: 0, duration: 0.36, ease: io }, T.parts[4] - 0.42)
    .to(S, { puck: 1, duration: 0.45, ease: io }, T.parts[5] - 0.28).to(S, { puck: 0, duration: 0.4 }, 23)
  tl.to(S, { over: 1, ty: 7.55, az: 0.5, el: 0.1, ox: 0, oy: -0.02, lift: 0.05, water: 1, duration: 1, ease: io }, 22.6)
  // back together, then it brews
  tl.to(S, { over: 0, oy: 0, lift: 0.04, duration: 1, ease: io }, T.close)
    .to(S, { ex: 0, duration: 1.6 }, T.close + 0.1)
    .to(S, { ty: 1.9, dist: 8.6, az: 0.42, el: 0.08, ox: 0.2, duration: 1.7, ease: io }, T.close)
    .to(S, { water: 0, duration: 0.5 }, T.close)
    .to(room, { c: ROOM.turmeric, duration: 0.9, ease: io }, T.close + 0.9)
    .to(S, { temp: 93, bar: 9, duration: 0.4 }, 26.4).to(S, { flow: 1, duration: 0.15 }, 26.7).to(S, { fill: 0.72, duration: 1.1 }, 26.75).to(S, { flow: 0, bar: 0, duration: 0.2 }, 27.85)
  tl.set({}, {}, T.end)

  // scroll position -> timeline time
  const q = (id: string) => root.querySelector<HTMLElement>(`[data-stop="${id}"]`)!
  const covers = [...root.querySelectorAll<HTMLElement>('[data-cover]')]
  let map: [number, number][] = [[0, 0], [1, 0]]
  let sheets: { top: number; bottom: number; bg: string; tone: string }[] = []
  const measure = () => {
    const vh = innerHeight
    const top = (el: HTMLElement) => el.getBoundingClientRect().top + scrollY
    const end = (el: HTMLElement) => top(el) + el.offsetHeight - vh
    const [c, r, w, t, k, m] = ['cherry', 'rain', 'welcome', 'trio', 'care', 'machine'].map(q)
    map = [[0, 0], [top(c), T.cherryIn], [end(c), T.cherryOut], [top(r), T.rain], [end(r), T.rainOut], [top(w), T.welcome],
      [top(t), T.trioIn], [end(t), T.trioOut], [top(k), T.care], [top(m), T.machineIn], [end(m), T.machineOut], [document.documentElement.scrollHeight - vh, T.end]]
    sheets = covers.map(el => ({ top: top(el), bottom: top(el) + el.offsetHeight, bg: el.dataset.cover!, tone: el.dataset.ink ?? 'light' }))
  }
  const timeAt = (y: number) => {
    for (let i = 1; i < map.length; i++) {
      const [y0, t0] = map[i - 1], [y1, t1] = map[i]
      if (y <= y1) return t0 + (t1 - t0) * Math.max(0, (y - y0) / Math.max(1, y1 - y0))
    }
    return T.end
  }

  const html = document.documentElement
  let layer = -9, bean = -9, part = -9, lastY = scrollY
  const nearest = (list: number[], t: number, from: number, to: number) => {
    if (t < from || t > to) return -1
    let b = 0; list.forEach((x, i) => { if (Math.abs(x - t) < Math.abs(list[b] - t)) b = i }); return b
  }
  const paint = () => {
    const t = tl.time(), y = scrollY
    html.style.setProperty('--room', room.c)
    // which scene is on stage; swaps happen while a solid section covers the window
    const scene: Scene = t < T.welcome ? 'cherry' : t < T.care ? 'trio' : t < 28.95 ? 'machine' : 'none'
    if (scene !== S.scene) S.scene = scene
    // the header takes its colours from whatever is underneath it
    const under = sheets.find(s => y + 34 >= s.top && y + 34 < s.bottom)
    html.dataset.tone = under ? under.tone : t > 7.4 && t < T.welcome ? 'dark' : 'light'
    if (!under) html.dataset.nav = 'float'
    else if (Math.abs(y - lastY) > 4 || html.dataset.nav === 'float') html.dataset.nav = y >= lastY ? 'away' : 'solid'
    if (Math.abs(y - lastY) > 4) lastY = y
    if (under) html.style.setProperty('--head', under.bg)

    const l = t > 1.9 && t < 3.15 ? 4 : nearest(T.layers, t, 3.15, 6.85)
    if (l !== layer) on.layer(layer = l)
    const b = nearest(T.trio, t, T.welcome, T.care)
    if (b !== bean) on.bean(bean = b)
    const p = t > 23.2 && t < T.close + 0.2 ? 6 : t > 26.1 && t < 29 ? 7 : nearest(T.parts, t, 16.7, 22.8)
    if (p !== part) on.part(part = p)
    on.tick(); invalidate()
  }
  const play = gsap.to(tl, { time: 0, duration: 0.95, ease: 'power3.out', paused: true, onUpdate: paint })
  const seek = (now = false) => {
    const t = timeAt(scrollY)
    if (now) { tl.time(t); paint(); return }
    play.vars.time = t; play.invalidate().restart()
  }
  const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: () => seek(), onRefresh: () => { measure(); seek(true) } })
  // images and fonts can change the page height after the first measurement
  let height = root.offsetHeight
  const grow = new ResizeObserver(() => { if (Math.abs(root.offsetHeight - height) > 2) { height = root.offsetHeight; measure(); seek(true) } })
  grow.observe(root)
  measure(); seek(true)

  return {
    seek,
    /** page offset at which a moment plays, for jump links */
    scrollFor(t: number) {
      for (let i = 1; i < map.length; i++) {
        const [y0, t0] = map[i - 1], [y1, t1] = map[i]
        if (t <= t1) return y0 + (y1 - y0) * ((t - t0) / (t1 - t0))
      }
      return 0
    },
    destroy() { grow.disconnect(); st.kill(); play.kill(); tl.kill(); html.style.removeProperty('--room'); delete html.dataset.tone; delete html.dataset.nav },
  }
}
