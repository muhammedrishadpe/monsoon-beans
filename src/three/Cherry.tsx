import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { S, invalidate, isSmall, isWide } from '../state'
import { greenBean, halfShell, leaf, tube } from './geometry'

/** Where each layer rests when the fruit is open, mirrored left and right. */
export const REST = { skin: 4.7, pulp: 3.35, parchment: 2.2, silver: 1.3, bean: 0.5 }
type Layer = keyof typeof REST
/** Outer layers leave first. */
const START: Record<Layer, number> = { skin: 0, pulp: 0.12, parchment: 0.26, silver: 0.38, bean: 0.48 }

export const cherryRefs: Record<string, THREE.Object3D | null> = {}
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

let seed = 5
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }

function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, color = true) {
  const el = document.createElement('canvas'); el.width = w; el.height = h
  draw(el.getContext('2d')!)
  const t = new THREE.CanvasTexture(el); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8
  if (color) t.colorSpace = THREE.SRGBColorSpace
  return t
}

function materials() {
  const P = THREE.MeshPhysicalMaterial
  const skin = paint(512, 512, c => {
    c.fillStyle = '#c01024'; c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 1500; i++) {
      c.fillStyle = rnd() > 0.5 ? `rgba(120,2,20,${rnd() * 0.09})` : `rgba(240,70,50,${rnd() * 0.08})`
      c.beginPath(); c.arc(rnd() * 512, rnd() * 512, 4 + rnd() * 26, 0, 7); c.fill()
    }
    for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(255,190,150,${0.1 + rnd() * 0.25})`; c.fillRect(rnd() * 512, rnd() * 512, 1.6, 1.6) }
  })
  const fibre = paint(512, 512, c => {
    c.fillStyle = '#f0d48c'; c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 900; i++) {
      c.strokeStyle = rnd() > 0.5 ? `rgba(168,128,66,${rnd() * 0.3})` : `rgba(255,246,214,${rnd() * 0.35})`; c.lineWidth = 0.6 + rnd() * 2
      const x = rnd() * 512, y = rnd() * 512; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 20, y + 14, x + 40, y - 12, x + 60 + rnd() * 60, y + rnd() * 20 - 10); c.stroke()
    }
  })
  const vein = paint(512, 1024, c => {
    c.fillStyle = '#1b6b3a'; c.fillRect(0, 0, 512, 1024)
    const g = c.createLinearGradient(0, 0, 512, 0); g.addColorStop(0, 'rgba(8,60,36,.5)'); g.addColorStop(0.5, 'rgba(90,170,80,.25)'); g.addColorStop(1, 'rgba(8,60,36,.5)')
    c.fillStyle = g; c.fillRect(0, 0, 512, 1024)
    c.strokeStyle = 'rgba(190,222,140,.75)'; c.lineWidth = 9; c.beginPath(); c.moveTo(256, 0); c.lineTo(256, 1024); c.stroke()
    c.lineWidth = 3.4; c.strokeStyle = 'rgba(180,215,140,.5)'
    for (let i = 0; i < 9; i++) for (const d of [-1, 1]) { const y = 960 - i * 104; c.beginPath(); c.moveTo(256, y); c.quadraticCurveTo(256 + d * 130, y - 34, 256 + d * 250, y - 120); c.stroke() }
  })
  const speck = paint(256, 256, c => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 5000; i++) { const v = 80 + rnd() * 110; c.fillStyle = `rgba(${v},${v},${v},.4)`; c.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2.4, 1 + rnd() * 2) }
  }, false)
  return {
    skin: new P({ map: skin, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.16 }),
    pulp: new P({ color: '#f47a4a', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0.93 }),
    parchment: new P({ map: fibre, roughness: 0.78, side: THREE.DoubleSide }),
    silver: new P({ color: '#eef0e6', roughness: 0.28, metalness: 0.15, transparent: true, opacity: 0.62, side: THREE.DoubleSide, sheen: 1, sheenColor: new THREE.Color('#ffffff') }),
    bean: new P({ color: '#7f9a63', roughness: 0.5, bumpMap: speck, bumpScale: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.45 }),
    leaf: new P({ map: vein, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2, side: THREE.DoubleSide }),
    stem: new P({ color: '#5d7b35', roughness: 0.6 }),
    young: new P({ color: '#5f8f2f', roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
    turning: new P({ color: '#dd7a1d', roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
    scar: new P({ color: '#5b1712', roughness: 0.8 }),
    drop: new P({ color: '#ffffff', transparent: true, opacity: 0.2, roughness: 0.02, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false }),
  }
}

const GREEN = new THREE.Color('#7f9a63'), PALE = new THREE.Color('#dcc88f')
const HALF = Math.PI / 2
const q = { e: new THREE.Euler(), face: new THREE.Quaternion(), inv: new THREE.Quaternion() }

export function Cherry() {
  const root = useRef<THREE.Group>(null!), sway = useRef<THREE.Group>(null!)
  const left = useRef<Record<string, THREE.Group | null>>({}), right = useRef<Record<string, THREE.Group | null>>({})
  const { m, g, drops } = useMemo(() => {
    const drop = new THREE.SphereGeometry(1, 14, 10)
    const list: THREE.Matrix4[] = []
    const o = new THREE.Object3D()
    for (let i = 0; i < (isSmall() ? 40 : 70); i++) {
      const a = rnd() * Math.PI * 2, u = -0.15 - rnd() * 0.8, s = Math.sqrt(1 - u * u), k = 0.012 + rnd() ** 3 * 0.05
      o.position.set(u, Math.sin(a) * s, Math.cos(a) * s).multiplyScalar(1.004); o.lookAt(0, 0, 0); o.scale.set(k, k * 1.12, k * 0.6); o.updateMatrix(); list.push(o.matrix.clone())
    }
    return {
      m: materials(), drops: list,
      g: {
        skin: halfShell(1, 0.05), pulp: halfShell(0.94, 0.2), parchment: halfShell(0.76, 0.028), silver: halfShell(0.7, 0.014),
        bean: greenBean(), leaf: leaf(), drop,
        stem: tube([[0, 1.02, 0], [0, 1.12, 0], [-0.05, 1.24, -0.05], [-0.14, 1.36, -0.14]], 0.05, 40),
        twig: tube([[-1.3, 1.2, -0.5], [-0.6, 1.33, -0.25], [-0.14, 1.36, -0.16], [0.7, 1.34, -0.25], [2.6, 1.2, -0.7]], 0.065, 60),
        fruit: new THREE.SphereGeometry(1, 56, 40), scar: new THREE.TorusGeometry(0.09, 0.032, 10, 32),
      },
    }
  }, [])

  useFrame(() => {
    const on = S.scene === 'cherry'
    root.current.visible = on
    if (!on) return
    const wide = isWide()
    // wide screens open the fruit left to right, tall ones top to bottom
    root.current.rotation.z = wide ? 0 : -HALF * ease(clamp01(S.open * 1.6))
    let n = 0
    for (const k in REST) {
      const id = k as Layer, t = ease(clamp01((S.open - START[id]) / (1 - START[id])))
      const away = ease(clamp01(S.fly)) * 9 + ease(clamp01(S.peel - n++)) * 7
      const x = REST[id] * t
      const l = left.current[id], r = right.current[id]
      if (l) { l.position.x = id === 'bean' ? -x * (1 - ease(clamp01(S.fly))) : -x - away; l.visible = id === 'bean' || S.fly < 0.98 }
      if (r) { r.position.x = -x - away; r.visible = S.fly < 0.98 }
    }
    const b = left.current.bean!
    // the chosen bean turns its face to us, swells and pales
    const f = ease(clamp01(S.fly)), w = S.wet
    q.face.setFromEuler(q.e.set(0, -f * 1.05, f * 0.32)).premultiply(q.inv.copy(root.current.quaternion).invert())
    b.quaternion.identity().slerp(q.face, f)
    b.scale.setScalar(1 + w * 0.42)
    m.bean.color.copy(GREEN).lerp(PALE, w)
    const leafOut = ease(clamp01(S.open * 2.4))
    sway.current.visible = leafOut < 0.99
    sway.current.position.set(-leafOut * 3.4, leafOut * 4.2, -leafOut * 1.5)
    sway.current.rotation.z = leafOut * 0.7
  })

  const bean = <mesh geometry={g.bean} material={m.bean} position={[-0.2, 0, 0]} scale={0.6} castShadow receiveShadow />
  const half = (side: Record<string, THREE.Group | null>, isLeft: boolean) => (
    <>
      <group ref={o => { side.skin = o; if (isLeft) cherryRefs.skin = o }}>
        <mesh geometry={g.skin} material={m.skin} scale={[1, 1.1, 1]} castShadow receiveShadow />
        <group scale={[1, 1.1, 1]}>
          <instancedMesh args={[g.drop, m.drop, drops.length]} ref={o => { if (o) { drops.forEach((d, i) => o.setMatrixAt(i, d)); o.instanceMatrix.needsUpdate = true } }} renderOrder={3} />
        </group>
        {!isLeft && <mesh geometry={g.scar} material={m.scar} position={[0.05, -1.09, 0]} rotation={[HALF, 0, 0]} />}
      </group>
      <group ref={o => { side.pulp = o; if (isLeft) cherryRefs.pulp = o }}><mesh geometry={g.pulp} material={m.pulp} scale={[1, 1.1, 1]} castShadow /></group>
      <group ref={o => { side.parchment = o; if (isLeft) cherryRefs.parchment = o }}><mesh geometry={g.parchment} material={m.parchment} scale={[0.72, 1.02, 0.84]} castShadow receiveShadow /></group>
      <group ref={o => { side.silver = o; if (isLeft) cherryRefs.silver = o }}><mesh geometry={g.silver} material={m.silver} scale={[0.7, 1, 0.82]} /></group>
      <group ref={o => { side.bean = o; if (isLeft) cherryRefs.bean = o }}>{bean}</group>
    </>
  )
  return (
    <group ref={root}>
      <group>{half(left.current, true)}</group>
      {/* the right half is the left half turned round, so both open towards the middle */}
      <group rotation={[0, Math.PI, 0]}>{half(right.current, false)}</group>
      <group ref={sway}>
        <mesh geometry={g.stem} material={m.stem} castShadow />
        <mesh geometry={g.twig} material={m.stem} castShadow />
        {/* neighbours on the same twig, not ripe yet */}
        <mesh geometry={g.fruit} material={m.young} position={[-0.92, 0.72, -1.25]} scale={[0.56, 0.63, 0.56]} castShadow receiveShadow />
        <mesh geometry={g.fruit} material={m.turning} position={[0.98, 0.5, -1.1]} scale={[0.66, 0.74, 0.66]} castShadow receiveShadow />
        <mesh geometry={g.leaf} material={m.leaf} position={[-0.45, 1.34, -0.25]} rotation={[0.2, 0.55, 1.72]} scale={0.72} castShadow receiveShadow />
        <mesh geometry={g.leaf} material={m.leaf} position={[0.55, 1.33, -0.3]} rotation={[0.15, -0.35, -2.2]} scale={1.2} castShadow receiveShadow />
        <mesh geometry={g.leaf} material={m.leaf} position={[1.15, 1.3, -0.5]} rotation={[0.1, -0.3, -1.62]} scale={0.85} castShadow />
      </group>
    </group>
  )
}

/** Rain: thin streaks that only fall while S.rain is above zero. */
export function Rain() {
  const n = useMemo(() => (isSmall() ? 170 : 360), [])
  const ref = useRef<THREE.InstancedMesh>(null!)
  const { geo, mat, d, o } = useMemo(() => ({
    geo: new THREE.CylinderGeometry(0.006, 0.006, 1, 5),
    mat: new THREE.MeshBasicMaterial({ color: '#cfe9ea', transparent: true, opacity: 0, depthWrite: false }),
    d: Array.from({ length: n }, () => ({ x: rnd() * 2 - 1, y: rnd(), z: rnd(), v: 0.8 + rnd() * 0.5, l: 0.35 + rnd() * 0.8 })),
    o: new THREE.Object3D(),
  }), [n])
  useFrame(({ clock }) => {
    const on = S.scene === 'cherry' && S.rain > 0.01
    ref.current.visible = on
    if (!on) return
    mat.opacity = Math.min(0.55, S.rain * 0.55)
    ref.current.count = Math.round(n * (0.25 + 0.75 * Math.min(1, S.rain)))
    const t = clock.elapsedTime
    d.forEach((b, i) => {
      const y = 5 - ((b.y + t * b.v * 1.25) % 1) * 10
      o.position.set(b.x * 7 - y * 0.12, y, -6 + b.z * 6.5); o.rotation.z = -0.12; o.scale.set(1, b.l, 1); o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
    invalidate()
  })
  return <instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false} visible={false} />
}

/** The three species side by side. */
const KINDS = [
  { long: 1.05, wide: 0.7, deep: 0.62, wave: 0.13, color: '#86a37a', size: 0.86 },
  { long: 0.9, wide: 0.8, deep: 0.78, wave: 0.0, color: '#a79a63', size: 0.8 },
  { long: 1.28, wide: 0.78, deep: 0.66, wave: 0.2, lean: 0.16, point: 0.9, color: '#b3a45c', size: 0.96 },
]
export function Trio() {
  const root = useRef<THREE.Group>(null!), beans = useRef<(THREE.Mesh | null)[]>([])
  const kinds = useMemo(() => KINDS.map(k => ({
    ...k, geo: greenBean(k),
    mat: new THREE.MeshPhysicalMaterial({ color: k.color, roughness: 0.46, clearcoat: 0.3, clearcoatRoughness: 0.4, sheen: 0.3, sheenColor: new THREE.Color('#eef5cf') }),
  })), [])
  useFrame(() => {
    root.current.visible = S.scene === 'trio'
    if (!root.current.visible) return
    beans.current.forEach((b, i) => {
      if (!b) return
      const d = i - S.trio
      if (isWide()) b.position.set(d * 0.5, -d * 4.3, -Math.abs(d) * 1.6)
      else b.position.set(d * 4.6, 0, -Math.abs(d) * 1.2)
      b.rotation.set(0.1, -1.05 + d * 1.5 + S.px * 0.25, 0.42 + d * 0.5)
    })
  })
  return <group ref={root}>{kinds.map((k, i) => <mesh key={i} ref={o => { beans.current[i] = o }} geometry={k.geo} material={k.mat} scale={k.size} castShadow receiveShadow />)}</group>
}
