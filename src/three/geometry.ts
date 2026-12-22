import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type P3 = [number, number, number] // x, y, corner radius
const V2 = THREE.Vector2, V3 = THREE.Vector3

/** Trace points with rounded corners onto a path. */
function rounded(path: THREE.Path, pts: P3[], closed: boolean) {
  const n = pts.length
  const at = (i: number) => new V2(pts[(i + n) % n][0], pts[(i + n) % n][1])
  pts.forEach(([, , r], i) => {
    const p = at(i)
    if (!closed && (i === 0 || i === n - 1)) { if (i === 0) path.moveTo(p.x, p.y); else path.lineTo(p.x, p.y); return }
    const a = at(i - 1).sub(p).setLength(r).add(p), b = at(i + 1).sub(p).setLength(r).add(p)
    if (i === 0) path.moveTo(a.x, a.y); else path.lineTo(a.x, a.y)
    path.quadraticCurveTo(p.x, p.y, b.x, b.y)
  })
  if (closed) path.closePath()
}

/** Machine silhouette seen from the side. Drawn as (z, y). */
const PROFILE: P3[] = [
  [-1.78, 0.2, 0.22], [1.78, 0.2, 0.14], [1.78, 0.5, 0.14], [0.16, 0.5, 0.3],
  [0.16, 2.14, 0.34], [1.4, 2.14, 0.3], [1.4, 3.38, 0.46], [-1.78, 3.38, 0.46],
]

export function sidePanel() {
  const s = new THREE.Shape(); rounded(s, PROFILE, true)
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 5, curveSegments: 20 })
  g.translate(0, 0, -0.04); g.rotateY(-Math.PI / 2) // (z,y) shape -> world, thickness along x
  g.scale(1, 1, 1)
  return g
}

/** One folded sheet: brow, front, underside and splashback. */
export function foldedSheet(width: number, thick = 0.05) {
  const path = new THREE.Path()
  rounded(path, [[0.62, 3.31, 0], [1.33, 3.31, 0.42], [1.33, 2.21, 0.27], [0.09, 2.21, 0.36], [0.09, 0.52, 0]], false)
  const pts = path.getPoints(18)
  const pos: number[] = [], uv: number[] = [], idx: number[] = []
  let run = 0
  const w = width / 2, t = thick / 2
  const rows = pts.length
  // cross-section: outer face, inner face, two rims
  const faces: [number, number, number, number][] = [[-w, t, w, t], [w, -t, -w, -t], [w, t, w, -t], [-w, -t, -w, t]]
  for (const [x0, o0, x1, o1] of faces) {
    const base = pos.length / 3; run = 0
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(rows - 1, i + 1)]
      const nx = -(b.y - a.y), ny = b.x - a.x, l = Math.hypot(nx, ny) || 1
      if (i) run += p.distanceTo(pts[i - 1])
      for (const [x, o] of [[x0, o0], [x1, o1]]) {
        pos.push(x, p.y + (ny / l) * o, p.x + (nx / l) * o)
        uv.push((x + w) / 2.5, run / 2.5)
      }
      if (i < rows - 1) { const k = base + i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) }
    })
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx); g.computeVertexNormals()
  return g
}

export const box = (w: number, h: number, d: number, r = 0.04, seg = 4) => new RoundedBoxGeometry(w, h, d, seg, r)

/** Turned part. Points are [radius, height]; sharp corners get a small chamfer. */
export function lathe(pts: [number, number][], seg = 64, chamfer = 0.012) {
  // profiles must run counter-clockwise or the surface faces inwards
  const area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0)
  if (area < 0) pts = [...pts].reverse()
  const out: THREE.Vector2[] = []
  pts.forEach((p, i) => {
    const v = new V2(p[0], p[1])
    if (i === 0 || i === pts.length - 1 || chamfer === 0) { out.push(v); return }
    const a = new V2(...pts[i - 1]), b = new V2(...pts[i + 1])
    const ra = Math.min(chamfer, v.distanceTo(a) / 2.5), rb = Math.min(chamfer, v.distanceTo(b) / 2.5)
    const pa = a.sub(v).setLength(ra).add(v), pb = b.sub(v).setLength(rb).add(v)
    for (const t of [0, 0.5, 1]) {
      const q = pa.clone().multiplyScalar((1 - t) ** 2).addScaledVector(v, 2 * t * (1 - t)).addScaledVector(pb, t * t)
      out.push(q)
    }
  })
  return new THREE.LatheGeometry(out, seg)
}

export const tube = (pts: [number, number, number][], r: number, seg = 60) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new V3(...p)), false, 'catmullrom', 0.5), seg, r, 14)

/** Ring of hex bolts facing +y. */
export function bolts(n: number, radius: number, size = 0.045, h = 0.05) {
  return mergeGeometries(Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const g = new THREE.CylinderGeometry(size, size, h, 6)
    g.translate(Math.cos(a) * radius, h / 2, Math.sin(a) * radius)
    return g
  }))!
}

export function grate(w: number, d: number, n: number) {
  const bars = Array.from({ length: n }, (_, i) => {
    const g = new RoundedBoxGeometry(0.05, 0.035, d, 2, 0.012)
    g.translate(-w / 2 + (w * (i + 0.5)) / n, 0, 0); return g
  })
  const rim = [[0, d / 2, w, 0.05], [0, -d / 2, w, 0.05]].map(([x, z, rw, rd]) => {
    const g = new RoundedBoxGeometry(rw, 0.05, rd, 2, 0.015); g.translate(x, 0, z); return g
  })
  return mergeGeometries([...bars, ...rim])!
}

export function heatingCoil() {
  const pts: [number, number, number][] = []
  const turns = 6, n = 130
  pts.push([0.85, 0.12, 0])
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = t * turns * Math.PI * 2 + Math.PI / 2
    pts.push([0.66 - t * 1.36, Math.sin(a) * 0.22, Math.cos(a) * 0.22])
  }
  pts.push([-0.6, 0, 0], [0.4, -0.02, 0], [0.85, -0.12, 0])
  return tube(pts, 0.032, 420)
}

export function fins(n: number, r: number, len: number) {
  return mergeGeometries(Array.from({ length: n }, (_, i) => {
    const g = new THREE.BoxGeometry(len, 0.07, 0.022)
    g.translate(0, r + 0.025, 0); g.rotateX((i / n) * Math.PI * 2); return g
  }))!
}


/** Half of a hollow fruit layer, opening towards +x. Three smooth surfaces with a crisp edge, so two halves close without a seam. */
export function halfShell(r: number, thick: number, seg = 96) {
  const n = 40, arc = (rad: number) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI / 2; return new V2(Math.sin(a) * rad, -Math.cos(a) * rad) })
  const inner = r - thick
  const g = mergeGeometries([
    new THREE.LatheGeometry(arc(r), seg), new THREE.LatheGeometry(arc(inner).reverse(), seg),
    new THREE.LatheGeometry([new V2(r, 0), new V2(inner, 0)], seg),
  ])!
  g.rotateZ(-Math.PI / 2)
  return g
}

/** Green bean, standing upright, flat side towards +x. The three species differ in outline and crease. */
export function greenBean({ long = 1, wide = 0.72, deep = 0.66, wave = 0.1, lean = 0, point = 0, groove = 0.24 } = {}) {
  const g = new THREE.SphereGeometry(1, 96, 72)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const taper = 1 - point * Math.max(0, x) ** 2 * 0.55
    if (z > 0) {
      const c = y - Math.sin(x * 2.7) * wave
      const lip = Math.exp(-(c * c) / 0.004) * groove + Math.exp(-(c * c) / 0.06) * groove * 0.35
      z = Math.pow(z, 0.8) * 0.46 - lip * Math.max(0, 1 - x ** 4)
    }
    y = y * taper + lean * (1 - x * x) * 0.5
    z *= taper
    p.setXYZ(i, x * long, y * wide, z * deep)
  }
  g.computeVertexNormals()
  g.rotateZ(Math.PI / 2); g.rotateY(Math.PI / 2)
  return g
}

/** Coffee leaf with a folded midrib and a wavy edge. Grows along +y from the origin. */
export function leaf() {
  const g = new THREE.PlaneGeometry(1, 1, 28, 64)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, t = p.getY(i) + 0.5
    const half = 0.42 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.82)), 0.85) * (1 - t * 0.18)
    const edge = Math.abs(u) ** 2
    p.setXYZ(i, u * half, t * 2.1, Math.abs(u) * 0.16 * Math.sin(Math.PI * t) + Math.sin(t * 34 + (u > 0 ? 1 : 0)) * 0.035 * edge - t * t * 0.7)
  }
  g.computeVertexNormals()
  return g
}
