/**
 * One mutable object drives the 3D stage. GSAP tweens it, the render loop reads it.
 * Keeping it outside React means scrolling never triggers a React render.
 */
export type Scene = 'cherry' | 'trio' | 'machine' | 'none'

export const S = {
  scene: 'cherry' as Scene,

  // coffee cherry
  /** 0 = whole fruit, 1 = opened into its layers */
  open: 0,
  /** everything but one bean leaves the picture */
  fly: 0,
  /** how many outer layers have been set aside */
  peel: 0,
  /** 0 = green bean, 1 = after sixteen weeks of monsoon */
  wet: 0,
  rain: 0,
  /** camera for the cherry: position along the row of layers, orbit, distance, framing */
  cx: 0, caz: 0.35, cel: 0.12, cdist: 6.4, cox: 0.17, coy: 0, clift: 0,
  /** blend towards the framing that shows every layer */
  cover: 0,

  // three species, 0..2
  trio: 0,

  // espresso machine
  /** 0 = assembled, 1 = fully exploded */
  ex: 0, coil: 0, puck: 0,
  ty: 1.75, az: 0.62, el: 0.1, dist: 9.4, ox: 0.2, oy: 0, lift: 0,
  over: 0,
  water: 0, temp: 18, bar: 0, flow: 0, fill: 0,

  /** pointer parallax target */
  px: 0, py: 0,
}

type Fn = () => void
let invalidateFn: Fn = () => {}
export const setInvalidate = (f: Fn) => { invalidateFn = f }
export const invalidate = () => invalidateFn()

/** Overview labels: the 3D scene writes screen positions, the DOM shows them. */
export const labelEls = new Map<string, HTMLElement>()

export const prefersReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const hasWebGL = (() => {
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
})()
/** Same test as the `wide:` variant in index.css. */
export const isWide = () => matchMedia('(min-width: 768px) and (min-aspect-ratio: 5/4)').matches
export const isSmall = () => innerWidth < 768 || matchMedia('(pointer: coarse)').matches
