import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { S, invalidate } from '../state'
import { createMaterials, type Mats } from './materials'
import { bolts, box, fins, foldedSheet, grate, heatingCoil, lathe, sidePanel, tube } from './geometry'

type V = [number, number, number]
interface Move {
  /** centre when assembled, centre when exploded */
  from: V; to: V
  /** window of S.ex in which this part travels */
  at: [number, number]
  /** sideways bulge halfway, so parts pass around each other */
  arc?: V
  /** rotation reached when exploded; `twist` happens first, like unlocking */
  rot?: V; twist?: boolean
}

export const MOVES: Record<string, Move> = {
  lid: { from: [0, 3.36, -0.58], to: [0, 14.9, 0], at: [0, 0.62], rot: [0, 0.12, 0] },
  panelL: { from: [-1.29, 1.8, 0], to: [-2.75, 12.6, -0.2], at: [0.02, 0.55], rot: [0, -0.14, 0] },
  panelR: { from: [1.29, 1.8, 0], to: [2.75, 12.6, -0.2], at: [0.02, 0.55], rot: [0, 0.14, 0] },
  fascia: { from: [0, 1.9, 0.7], to: [0, 12.7, 0.1], at: [0.08, 0.7] },
  tank: { from: [0, 1.95, -1.36], to: [0, 9.9, 0], at: [0.16, 0.78] },
  pump: { from: [-0.22, 1.12, -0.52], to: [-0.1, 8.0, 0], at: [0.24, 0.86], arc: [0, 0, -1.4] },
  brain: { from: [0.92, 1.3, -0.5], to: [1.35, 8.0, -0.1], at: [0.26, 0.88], arc: [0.7, 0, -0.9], rot: [0, -0.7, 0] },
  boiler: { from: [0, 2.74, -0.34], to: [0, 6.65, 0], at: [0.32, 0.9] },
  group: { from: [0, 2.2, 0.72], to: [0, 5.25, 0], at: [0.4, 0.94] },
  screen: { from: [0, 1.93, 0.72], to: [0, 4.62, 0], at: [0.44, 0.95] },
  puck: { from: [0, 1.79, 0.72], to: [0, 4.2, 0], at: [0.47, 0.96] },
  basket: { from: [0, 1.76, 0.72], to: [0, 3.72, 0], at: [0.5, 0.97] },
  portafilter: { from: [0, 1.74, 0.72], to: [0, 3.12, 0], at: [0.5, 1], rot: [0, 1.15, 0], twist: true },
  cup: { from: [0, 0.6, 0.72], to: [0, 1.8, 0], at: [0.6, 1] },
  tray: { from: [0, 0.545, 0.94], to: [0, 1.08, 0.2], at: [0.6, 1] },
  base: { from: [0, 0.34, 0], to: [0, 0.34, 0], at: [0, 1] },
}

export const partRefs: Record<string, THREE.Group | null> = {}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** While the machine is off stage nothing here needs to run. */
const idle = () => S.scene !== 'machine'

export function placeParts(ex: number) {
  for (const id in MOVES) {
    const g = partRefs[id], m = MOVES[id]
    if (!g) continue
    const raw = clamp01((ex - m.at[0]) / (m.at[1] - m.at[0])), t = ease(raw), bulge = Math.sin(Math.PI * t)
    g.position.set(
      m.from[0] + (m.to[0] - m.from[0]) * t + (m.arc?.[0] ?? 0) * bulge,
      m.from[1] + (m.to[1] - m.from[1]) * t,
      m.from[2] + (m.to[2] - m.from[2]) * t + (m.arc?.[2] ?? 0) * bulge,
    )
    if (m.rot) {
      const r = m.twist ? ease(clamp01(raw * 2.2)) : t
      g.rotation.set(m.rot[0] * r, m.rot[1] * r, m.rot[2] * r)
    }
  }
}

function Part({ id, children }: { id: string; children: ReactNode }) {
  return <group ref={g => { partRefs[id] = g }}>{children}</group>
}

function useGeo() {
  return useMemo(() => ({
    side: sidePanel(),
    sheet: foldedSheet(2.46),
    lid: box(2.46, 0.05, 2.32, 0.02),
    rail: tube([[-1.1, 0.02, 0.98], [-1.1, 0.17, 0.92], [-1.1, 0.17, -0.9], [-0.98, 0.17, -1.02], [0.98, 0.17, -1.02], [1.1, 0.17, -0.9], [1.1, 0.17, 0.92], [1.1, 0.02, 0.98]], 0.022, 160),
    tankGlass: box(2.3, 2.26, 0.58, 0.07, 5),
    tankWater: box(2.2, 1.72, 0.48, 0.05, 4),
    tankLid: box(2.36, 0.1, 0.64, 0.045, 4),
    motor: lathe([[0, -0.62], [0.3, -0.62], [0.33, -0.56], [0.33, 0.36], [0.27, 0.42], [0, 0.42]]),
    fins: fins(26, 0.31, 0.78),
    pumpHead: lathe([[0, 0], [0.25, 0], [0.25, 0.1], [0.21, 0.13], [0.21, 0.32], [0.17, 0.38], [0.1, 0.38], [0.1, 0.46], [0, 0.46]]),
    drum: lathe([[0, -0.86], [0.4, -0.86], [0.42, -0.8], [0.42, -0.5], [0.432, -0.48], [0.432, -0.44], [0.42, -0.42], [0.42, 0.42], [0.432, 0.44], [0.432, 0.48], [0.42, 0.5], [0.42, 0.84], [0.36, 0.84], [0.36, -0.5], [0, -0.5]], 96, 0.006),
    plate: lathe([[0, 0], [0.5, 0], [0.5, 0.07], [0.44, 0.07], [0.42, 0.1], [0.16, 0.1], [0.14, 0.16], [0, 0.16]], 96),
    plateBolts: bolts(10, 0.455, 0.035, 0.035),
    coil: heatingCoil(),
    groupBody: lathe([[0, 0.42], [0.2, 0.42], [0.2, 0.3], [0.3, 0.26], [0.44, 0.24], [0.44, 0.14], [0.4, 0.1], [0.4, -0.02], [0.46, -0.08], [0.46, -0.24], [0.42, -0.29], [0.34, -0.29], [0.34, -0.2], [0, -0.2]], 96),
    groupBolts: bolts(8, 0.375, 0.032, 0.035),
    screen: new THREE.CircleGeometry(0.33, 64),
    screenRim: new THREE.TorusGeometry(0.33, 0.016, 12, 80),
    gasket: new THREE.TorusGeometry(0.37, 0.03, 12, 80),
    puck: lathe([[0, -0.07], [0.27, -0.07], [0.285, 0.07], [0, 0.07]], 72, 0.02),
    basket: lathe([[0, -0.13], [0.27, -0.13], [0.3, 0.13], [0.35, 0.13], [0.35, 0.145], [0.292, 0.145], [0.262, -0.118], [0, -0.118]], 80, 0.006),
    pfBody: lathe([[0, -0.2], [0.13, -0.2], [0.2, -0.17], [0.33, -0.1], [0.38, -0.02], [0.38, 0.14], [0.355, 0.14], [0.355, -0.02], [0.3, -0.08], [0, -0.14]], 96),
    pfNeck: lathe([[0, 0], [0.085, 0], [0.075, 0.2], [0.1, 0.24], [0.1, 0.3], [0, 0.3]], 40),
    handle: lathe([[0, 0], [0.088, 0], [0.098, 0.08], [0.082, 0.3], [0.1, 0.66], [0.118, 0.86], [0.1, 1.0], [0.04, 1.04], [0, 1.04]], 48, 0.03),
    handleCap: lathe([[0, 0], [0.05, 0], [0.045, 0.025], [0, 0.03]], 32),
    spoutL: tube([[0, -0.17, 0], [-0.03, -0.23, 0], [-0.12, -0.25, 0], [-0.14, -0.36, 0]], 0.042, 40),
    spoutR: tube([[0, -0.17, 0], [0.03, -0.23, 0], [0.12, -0.25, 0], [0.14, -0.36, 0]], 0.042, 40),
    cup: lathe([[0, 0.03], [0.17, 0.03], [0.19, 0], [0.2, 0.02], [0.25, 0.08], [0.325, 0.24], [0.35, 0.46], [0.34, 0.475], [0.325, 0.46], [0.3, 0.25], [0.22, 0.09], [0.14, 0.055], [0, 0.05]], 80, 0.012),
    cupEar: new THREE.TorusGeometry(0.105, 0.026, 14, 40, Math.PI * 1.25),
    baseBox: box(2.44, 0.26, 3.4, 0.05),
    foot: lathe([[0, -0.2], [0.16, -0.2], [0.17, -0.17], [0.13, -0.02], [0, -0.02]], 40),
    grate: grate(2.3, 1.34, 21),
    collar: lathe([[0.4, 0], [0.54, 0], [0.54, -0.035], [0.5, -0.05], [0.42, -0.05], [0.4, -0.02]], 80, 0.008),
    disc: new THREE.CircleGeometry(0.41, 48),
    bezel: lathe([[0.27, 0], [0.33, 0], [0.33, 0.06], [0.3, 0.085], [0.272, 0.07]], 72, 0.01),
    dial: new THREE.CircleGeometry(0.28, 64),
    needle: box(0.018, 0.2, 0.008, 0.003, 2),
    knob: lathe([[0, 0], [0.09, 0], [0.09, 0.07], [0.17, 0.09], [0.185, 0.15], [0.175, 0.24], [0.15, 0.27], [0, 0.27]], 56, 0.02),
    wand: tube([[0, 0.14, 0], [0, 0, 0], [0.02, -0.2, 0.1], [0.05, -0.75, 0.26], [0.055, -1.05, 0.33], [0.06, -1.16, 0.34]], 0.03, 70),
    wandBall: new THREE.SphereGeometry(0.075, 32, 24),
    wandTip: lathe([[0, 0], [0.03, 0], [0.045, 0.06], [0.03, 0.12], [0, 0.12]], 24),
    hexScrew: new THREE.CylinderGeometry(0.045, 0.045, 0.02, 24),
    mark: new THREE.PlaneGeometry(1.06, 0.265),
    boardG: box(0.62, 0.9, 0.03, 0.01, 2),
    chip: box(0.2, 0.2, 0.05, 0.01, 2),
    cap: new THREE.CylinderGeometry(0.055, 0.055, 0.16, 24),
    solenoid: box(0.17, 0.22, 0.17, 0.02),
    pipeBoiler: tube([[-0.5, 0.36, 0.1], [-0.5, 0.56, 0.14], [-0.2, 0.56, 0.42], [-0.02, 0.44, 0.52]], 0.032),
    pipePump: tube([[0, 0.1, 0], [0, 0.34, 0], [0.14, 0.46, 0.02], [0.34, 0.46, 0.02], [0.44, 0.6, 0.02]], 0.03),
    pipeTank: tube([[0, 0, 0], [0, -0.12, 0], [0, -0.24, 0]], 0.03),
    nut: new THREE.CylinderGeometry(0.06, 0.06, 0.07, 6),
    unit: new THREE.CylinderGeometry(1, 1, 1, 40),
  }), [])
}

const SCREWS: [number, number][] = [[-1.5, 0.42], [1.5, 0.35], [-1.5, 3.1], [1.12, 3.1]]
const HALF = Math.PI / 2

function Panel({ side, m, g }: { side: 1 | -1; m: Mats; g: ReturnType<typeof useGeo> }) {
  return (
    <Part id={side > 0 ? 'panelR' : 'panelL'}>
      <mesh geometry={g.side} material={m.enamel} position={[0, -1.8, 0]} castShadow receiveShadow />
      {SCREWS.map(([z, y]) => (
        <group key={`${z}${y}`} position={[side * 0.08, y - 1.8, z]} rotation={[0, 0, HALF]}>
          <mesh geometry={g.hexScrew} material={m.brass} />
          <mesh geometry={g.unit} material={m.dark} scale={[0.02, 0.022, 0.02]} />
        </group>
      ))}
    </Part>
  )
}

export function Machine() {
  const m = useMemo(createMaterials, [])
  const g = useGeo()
  const coil = useRef<THREE.Group>(null!)
  const needle = useRef<THREE.Group>(null!)
  const streams = useRef<THREE.Group>(null!)
  const coffee = useRef<THREE.Mesh>(null!)
  const steam = useRef<THREE.Group>(null!)
  const paddle = useRef<THREE.Group>(null!)

  useEffect(() => {
    m.steel.side = THREE.DoubleSide
    return () => { Object.values(m).forEach(x => x.dispose()); Object.values(g).forEach(x => x.dispose()) }
  }, [m, g])

  useFrame(({ clock }) => {
    if (idle()) return
    placeParts(S.ex)
    const time = clock.elapsedTime

    // coffee pops up, coil slides out
    const puck = partRefs.puck
    if (puck) puck.position.y += S.puck * 0.12
    coil.current.position.x = S.coil * 1.25
    m.element.emissiveIntensity = S.coil * 0.16

    // gauge follows pressure
    needle.current.rotation.z = (135 - (S.bar / 12) * 270) * Math.PI / 180
    paddle.current.rotation.z = -Math.min(1, S.flow * 3 + (S.bar > 0 && S.ex < 0.02 ? 1 : 0)) * 0.9

    // pour
    const h = 0.05 + S.fill * 0.33
    streams.current.visible = S.flow > 0.01
    coffee.current.visible = S.fill > 0.004
    coffee.current.position.y = h
    const r = 0.17 + Math.min(1, S.fill * 1.9) * 0.105 + S.fill * 0.03
    coffee.current.scale.set(r, 0.012, r)
    if (S.flow > 0.01) {
      const top = 1.38, bottom = 0.6 + h
      streams.current.children.forEach((s, i) => {
        const w = (0.008 + S.flow * 0.009) * (1 + Math.sin(time * 23 + i * 2) * 0.08)
        s.scale.set(w, top - bottom, w)
        s.position.y = (top + bottom) / 2
      })
      invalidate()
    }
    const warm = clamp01(S.fill * 2.5) * (1 - clamp01(S.ex * 20))
    steam.current.visible = warm > 0.01
    if (warm > 0.01) {
      m.steam.opacity = warm * 0.1
      steam.current.children.forEach((s, i) => {
        const t = (time * 0.16 + i / 5) % 1
        s.position.set(Math.sin(time * 0.6 + i * 1.7) * 0.07 * (0.4 + t), 1.08 + t * 0.85, 1.0 + t * 0.15)
        s.scale.setScalar(Math.sin(Math.PI * t) * 0.42 + 0.02)
      })
      invalidate()
    }
  })

  const sh = { castShadow: true, receiveShadow: true }
  return (
    <group>
      <Panel side={-1} m={m} g={g} />
      <Panel side={1} m={m} g={g} />

      <Part id="lid">
        <mesh geometry={g.lid} material={m.steel} {...sh} />
        <mesh geometry={g.rail} material={m.brass} castShadow />
      </Part>

      <Part id="fascia">
        <mesh geometry={g.sheet} material={m.steel} position={[0, -1.9, -0.7]} {...sh} />
        {/* local z = world z - 0.7; the front face sits at 1.36 */}
        <group position={[-0.72, 0.9, 0.655]} rotation={[HALF, 0, 0]}>
          <mesh geometry={g.bezel} material={m.brass} castShadow />
        </group>
        <group position={[-0.72, 0.9, 0.66]}>
          <mesh geometry={g.dial} material={m.gauge} position={[0, 0, 0.012]} />
          <group ref={needle} position={[0, 0, 0.03]}><mesh geometry={g.needle} material={m.needle} position={[0, 0.09, 0]} /></group>
          <mesh geometry={g.unit} material={m.brass} rotation={[HALF, 0, 0]} scale={[0.026, 0.03, 0.026]} position={[0, 0, 0.034]} />
          <mesh geometry={g.dial} material={m.lens} position={[0, 0, 0.07]} />
        </group>
        <mesh geometry={g.mark} material={m.mark} position={[0.125, 0.9, 0.66]} />
        <group ref={paddle} position={[0.86, 0.9, 0.655]}>
          <mesh geometry={g.knob} material={m.wood} rotation={[HALF, 0, 0]} castShadow />
          <mesh geometry={g.unit} material={m.brass} rotation={[HALF, 0, 0]} scale={[0.03, 0.02, 0.03]} position={[0, 0.1, 0.27]} />
        </group>
        <mesh geometry={g.collar} material={m.chrome} position={[0, 0.285, 0.02]} />
        <mesh geometry={g.disc} material={m.rubber} position={[0, 0.28, 0.02]} rotation={[HALF, 0, 0]} />
        <group position={[0.93, 0.2, 0.3]}>
          <mesh geometry={g.wandBall} material={m.chrome} />
          <mesh geometry={g.wand} material={m.chrome} castShadow />
          <mesh geometry={g.wandTip} material={m.chrome} position={[0.06, -1.25, 0.35]} />
        </group>
      </Part>

      <Part id="tank">
        <mesh geometry={g.tankWater} material={m.waterBody} position={[0, -0.22, 0]} renderOrder={1} />
        <mesh geometry={g.tankGlass} material={m.glass} renderOrder={2} />
        <mesh geometry={g.tankLid} material={m.wood} position={[0, 1.17, 0]} {...sh} />
        <mesh geometry={g.handleCap} material={m.brass} position={[0, 1.22, 0]} scale={2.4} />
        <mesh geometry={g.plate} material={m.brass} position={[-0.3, -1.12, 0]} scale={[0.36, 0.7, 0.36]} />
        <mesh geometry={g.unit} material={m.satin} position={[-0.3, -0.72, 0]} scale={[0.06, 0.62, 0.06]} />
        <group position={[-0.3, -1.12, 0]}>
          <mesh geometry={g.pipeTank} material={m.copperPipe} castShadow />
          <mesh geometry={g.nut} material={m.brass} position={[0, -0.05, 0]} />
        </group>
      </Part>

      <Part id="pump">
        <group rotation={[0, 0, HALF]} position={[-0.12, 0, 0]}>
          <mesh geometry={g.motor} material={m.dark} {...sh} />
        </group>
        <mesh geometry={g.fins} material={m.dark} position={[0, 0, 0]} castShadow />
        <group position={[-0.54, 0, 0]} rotation={[0, 0, HALF]}>
          <mesh geometry={g.pumpHead} material={m.brass} {...sh} />
          <mesh geometry={g.groupBolts} material={m.chrome} scale={[0.46, 0.8, 0.46]} position={[0, 0.32, 0]} />
        </group>
        <mesh geometry={g.unit} material={m.satin} rotation={[0, 0, HALF]} scale={[0.345, 0.05, 0.345]} position={[0.48, 0, 0]} />
        <group position={[-0.72, 0.16, 0]}>
          <mesh geometry={g.pipePump} material={m.copperPipe} castShadow />
          <mesh geometry={g.nut} material={m.brass} position={[0, 0.1, 0]} />
          <mesh geometry={g.nut} material={m.brass} position={[0, 0.02, 0]} scale={1.2} />
        </group>
        <mesh geometry={g.baseBox} material={m.satin} scale={[0.38, 0.22, 0.14]} position={[0.02, -0.37, 0]} />
      </Part>

      <Part id="brain">
        <group rotation={[0, HALF, 0]}>
          <mesh geometry={g.boardG} material={m.board} {...sh} />
          <mesh geometry={g.chip} material={m.ceramicBlack} position={[0.05, 0.12, 0.03]} />
          <mesh geometry={g.chip} material={m.ceramicBlack} position={[-0.16, -0.2, 0.03]} scale={[0.6, 0.6, 1]} />
          {[-0.2, -0.05, 0.1].map(x => <mesh key={x} geometry={g.cap} material={x > 0 ? m.satin : m.brass} position={[x + 0.05, -0.34, 0.07]} rotation={[HALF, 0, 0]} scale={0.8} />)}
        </group>
      </Part>

      <Part id="boiler">
        <mesh geometry={g.drum} material={m.copper} rotation={[0, 0, -HALF]} {...sh} />
        <group position={[-0.86, 0, 0]} rotation={[0, 0, HALF]}>
          <mesh geometry={g.plate} material={m.brass} {...sh} />
          <mesh geometry={g.plateBolts} material={m.chrome} position={[0, 0.07, 0]} />
        </group>
        <group ref={coil}>
          <group position={[0.84, 0, 0]} rotation={[0, 0, -HALF]}>
            <mesh geometry={g.plate} material={m.brass} {...sh} />
            <mesh geometry={g.plateBolts} material={m.chrome} position={[0, 0.07, 0]} />
            <mesh geometry={g.unit} material={m.ceramicBlack} position={[0.1, 0.2, 0]} scale={[0.05, 0.12, 0.05]} />
            <mesh geometry={g.unit} material={m.ceramicBlack} position={[-0.1, 0.2, 0]} scale={[0.05, 0.12, 0.05]} />
          </group>
          <mesh geometry={g.coil} material={m.element} castShadow />
        </group>
        <mesh geometry={g.pipeBoiler} material={m.copperPipe} castShadow />
        <mesh geometry={g.nut} material={m.brass} position={[-0.5, 0.45, 0.1]} />
        <group position={[0.35, 0.42, 0]}>
          <mesh geometry={g.unit} material={m.brass} scale={[0.07, 0.12, 0.07]} />
          <mesh geometry={g.unit} material={m.chrome} position={[0, 0.1, 0]} scale={[0.045, 0.12, 0.045]} />
        </group>
      </Part>

      <Part id="group">
        <mesh geometry={g.groupBody} material={m.chrome} {...sh} />
        <mesh geometry={g.groupBolts} material={m.brass} position={[0, 0.24, 0]} />
        <group position={[0.2, 0.4, -0.06]}>
          <mesh geometry={g.solenoid} material={m.ceramicBlack} castShadow />
          <mesh geometry={g.nut} material={m.brass} position={[0, 0.13, 0]} />
        </group>
        <mesh geometry={g.nut} material={m.brass} position={[0, 0.45, 0]} scale={1.3} />
      </Part>

      <Part id="screen">
        <mesh geometry={g.gasket} material={m.rubber} rotation={[HALF, 0, 0]} position={[0, 0.03, 0]} castShadow />
        <mesh geometry={g.screen} material={m.screen} rotation={[-HALF, 0, 0]} castShadow />
        <mesh geometry={g.screenRim} material={m.chrome} rotation={[HALF, 0, 0]} />
      </Part>

      <Part id="puck"><mesh geometry={g.puck} material={m.puck} {...sh} /></Part>
      <Part id="basket"><mesh geometry={g.basket} material={m.satin} {...sh} /></Part>

      <Part id="portafilter">
        <mesh geometry={g.pfBody} material={m.chrome} {...sh} />
        <mesh geometry={g.spoutL} material={m.chrome} castShadow />
        <mesh geometry={g.spoutR} material={m.chrome} castShadow />
        <group position={[0, 0.03, 0.36]} rotation={[HALF + 0.09, 0, 0]}>
          <mesh geometry={g.pfNeck} material={m.chrome} castShadow />
          <mesh geometry={g.handle} material={m.wood} position={[0, 0.28, 0]} castShadow />
          <mesh geometry={g.handleCap} material={m.brass} position={[0, 1.32, 0]} />
        </group>
      </Part>

      <Part id="cup">
        <mesh geometry={g.cup} material={m.porcelain} {...sh} />
        <mesh geometry={g.cupEar} material={m.porcelain} position={[0.34, 0.27, 0]} rotation={[0, 0, -Math.PI * 0.6]} castShadow />
        <mesh ref={coffee} geometry={g.unit} material={m.crema} visible={false} />
      </Part>

      <Part id="tray"><mesh geometry={g.grate} material={m.satin} {...sh} /></Part>

      <Part id="base">
        <mesh geometry={g.baseBox} material={m.dark} {...sh} />
        {[[-1, -1.4], [1, -1.4], [-1, 1.4], [1, 1.4]].map(([x, z]) => <mesh key={`${x}${z}`} geometry={g.foot} material={m.rubber} position={[x, -0.12, z]} castShadow />)}
      </Part>

      <group ref={streams} position={[0, 0, 0.72]} visible={false}>
        <mesh geometry={g.unit} material={m.coffee} position={[-0.14, 1, 0]} />
        <mesh geometry={g.unit} material={m.coffee} position={[0.14, 1, 0]} />
      </group>
      <group ref={steam} visible={false}>
        {[0, 1, 2, 3, 4].map(i => <sprite key={i} material={m.steam} />)}
      </group>
    </group>
  )
}
