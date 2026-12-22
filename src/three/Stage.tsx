import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { S, invalidate, isSmall, isWide, labelEls, setInvalidate } from '../state'
import { Machine, partRefs } from './Machine'
import { WaterLine } from './WaterLine'
import { Cherry, Rain, Trio, cherryRefs } from './Cherry'

const lerp = THREE.MathUtils.lerp
const clamp = THREE.MathUtils.clamp
const FOV = 28, TAN = Math.tan((FOV / 2) * Math.PI / 180)
const look = new THREE.Vector3(), v = new THREE.Vector3()

function Rig() {
  const { camera, size, invalidate: inv, scene } = useThree()
  const key = useRef<THREE.DirectionalLight>(null!)
  const rim = useRef<THREE.DirectionalLight>(null!)
  const world = useRef<THREE.Group>(null!)
  const floor = useRef<THREE.MeshBasicMaterial>(null!)
  const shadow = useRef<THREE.ShadowMaterial>(null!)
  const ptr = useRef({ x: 0, y: 0 })
  const small = useMemo(isSmall, [])
  const get = useThree(s => s.get)

  // used by scripts/render_stills.py while developing
  if (import.meta.env.DEV) Object.assign(window, { shadow, snap: () => { get().advance(performance.now()); return get().gl.domElement.toDataURL('image/png') } })

  useEffect(() => { setInvalidate(inv); inv(); return () => setInvalidate(() => {}) }, [inv])
  useEffect(() => { scene.add(key.current.target); return () => { scene.remove(key.current?.target) } }, [scene])

  /** Pin overview labels to parts. Labels of the scene that is off stage stay hidden. */
  const label = (cam: THREE.PerspectiveCamera, refs: Record<string, THREE.Object3D | null>, blend: number) => {
    const fade = clamp((blend - 0.75) / 0.25, 0, 1)
    labelEls.forEach((el, id) => {
      const g = fade > 0 ? refs[id] : null
      if (!g) { if (el.style.opacity !== '0') el.style.opacity = '0'; return }
      g.getWorldPosition(v).project(cam)
      el.style.transform = `translate3d(${(v.x * 0.5 + 0.5) * size.width}px, ${(-v.y * 0.5 + 0.5) * size.height}px, 0)`
      el.style.opacity = String(fade)
    })
  }

  /** Camera and light for the cherry and the three beans. */
  const fruit = (cam: THREE.PerspectiveCamera, aspect: number, wide: boolean) => {
    const cherry = S.scene === 'cherry', tall = wide ? 0 : 1
    const span = 12.6, cross = 3.4
    const fit = (wide ? Math.max(span / aspect, cross * 1.5) : Math.max(span, cross / aspect)) / (2 * TAN) * (wide ? 1.06 : 1.32)
    const near = cherry ? S.cdist : 6.3
    const dist = lerp(near * Math.max(1 + tall * 0.35, (wide ? 1.2 : 1.0) / aspect), fit, cherry ? S.cover : 0)
    const az = (cherry ? S.caz : 0.12) + ptr.current.x * 0.09, el = (cherry ? S.cel : 0.06) + ptr.current.y * 0.05
    const cx = cherry ? S.cx * (1 - S.cover) : 0
    look.set(wide ? cx : 0, wide ? 0 : -cx, 0)
    cam.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist).add(look)
    cam.up.set(0, 1, 0); cam.lookAt(look)
    const ox = cherry ? S.cox : 0.2, oy = (cherry ? S.coy + S.clift * tall : 0) + (cherry ? 0.12 * (1 - S.cover) : 0.15) * tall
    cam.setViewOffset(size.width, size.height, -ox * (1 - tall) * size.width, oy * size.height, size.width, size.height)
    cam.updateMatrixWorld()
    const storm = cherry ? S.rain : 0
    key.current.position.set(look.x - 5, look.y + 7, 7); key.current.target.position.copy(look)
    key.current.intensity = lerp(2.9, 1.9, Math.min(1, storm * 2)); rim.current.position.set(look.x + 6, look.y + 2, -6); rim.current.intensity = 2.2
    scene.environmentIntensity = lerp(1, 0.75, Math.min(1, storm * 2))
    label(cam, cherryRefs, cherry ? S.cover : 0)
  }

  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera
    const aspect = size.width / size.height
    world.current.visible = S.scene === 'machine'

    // soft pointer parallax
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 4)
    ptr.current.x += (S.px - ptr.current.x) * k; ptr.current.y += (S.py - ptr.current.y) * k
    if (Math.abs(S.px - ptr.current.x) + Math.abs(S.py - ptr.current.y) > 0.002) inv()
    const wide = isWide()
    if (S.scene === 'none') return
    if (S.scene !== 'machine') { fruit(cam, aspect, wide); return }

    // framing: narrow screens step back and lift the subject above the text
    const tall = wide ? 0 : 1
    const roll = aspect > 1.05 ? 1.1 : 0
    const h = 16.4 * Math.cos(roll) + 7.6 * Math.sin(roll), w = 16.4 * Math.sin(roll) + 7.6 * Math.cos(roll)
    const fit = Math.max(h, w / aspect) / (2 * TAN) * (roll ? 1.0 : 1.2)
    const dist = lerp(S.dist * Math.max(1 + tall * (0.52 + S.lift * 4.5), 0.98 / aspect), fit, S.over)
    const az = S.az + ptr.current.x * 0.07, el = S.el + ptr.current.y * 0.04
    look.set(0, S.ty, S.ex < 0.3 ? 0.1 : 0)
    cam.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist).add(look)
    cam.position.y = Math.max(cam.position.y, 0.25)
    cam.up.set(0, 1, 0); cam.lookAt(look); cam.rotateZ(-roll * S.over)
    const ox = S.ox * (1 - tall), oy = S.oy + (0.14 * (1 - S.over) + S.lift) * tall
    cam.setViewOffset(size.width, size.height, -ox * size.width, oy * size.height, size.width, size.height)
    cam.updateMatrixWorld()

    key.current.position.set(-5.5, S.ty + 8, 6.5); key.current.target.position.set(0, S.ty, 0)
    key.current.intensity = 2.7
    rim.current.position.set(6, S.ty + 3, -7); rim.current.intensity = 1.3
    scene.environmentIntensity = 0.98
    const ground = clamp(1 - S.over * 2, 0, 1) * clamp((0.95 - S.ex) * 4, 0, 1)
    shadow.current.opacity = 0.24 * ground
    floor.current.opacity = 0.42 * ground

    label(cam, partRefs, S.over)

    if (S.ex > 0.86 && S.water > 0) inv() // the water keeps moving
  })

  return (
    <>
      <directionalLight ref={key} color="#fff9ee" castShadow shadow-mapSize={small ? [1024, 1024] : [2048, 2048]}
        shadow-bias={-0.0004} shadow-normalBias={0.025} shadow-radius={5}>
        <orthographicCamera attach="shadow-camera" args={[-7.5, 7.5, 7.5, -7.5, 0.5, 40]} />
      </directionalLight>
      <directionalLight ref={rim} color="#e6f6ff" />
      <group ref={world}>
        <Machine />
        <WaterLine />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><shadowMaterial ref={shadow} transparent color="#06201f" /></mesh>
        <ContactPatch mat={floor} />
      </group>
      <Cherry />
      <Rain />
      <Trio />
    </>
  )
}

/** Soft darkening where the machine meets the table. */
function ContactPatch({ mat }: { mat: React.RefObject<THREE.MeshBasicMaterial> }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 256
    const x = c.getContext('2d')!; x.filter = 'blur(20px)'; x.fillStyle = '#06201f'; x.fillRect(58, 48, 140, 160)
    return new THREE.CanvasTexture(c)
  }, [])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
      <planeGeometry args={[4.9, 5.7]} />
      <meshBasicMaterial ref={mat} map={map} transparent depthWrite={false} />
    </mesh>
  )
}

export default function Stage({ onReady }: { onReady: () => void }) {
  const small = useMemo(isSmall, [])
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      S.px = (e.clientX / innerWidth) * 2 - 1; S.py = (e.clientY / innerHeight) * 2 - 1; invalidate()
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [])
  return (
    <Canvas
      frameloop="demand" shadows="percentage" dpr={[1, small ? 1.6 : 1.9]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
      camera={{ fov: FOV, near: 0.2, far: 90 }}
      onCreated={({ gl }) => { gl.setClearColor(0, 0); requestAnimationFrame(() => requestAnimationFrame(onReady)) }}
    >
      <Environment resolution={small ? 128 : 256} frames={1}>
        <color attach="background" args={['#8ea2a2']} />
        <Lightformer form="rect" intensity={5} color="#ffffff" position={[-5, 4, 4]} scale={[4, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3.2} color="#f4fbff" position={[6, 2, 1]} scale={[1.2, 8, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.6} color="#ffffff" position={[0, 8, 0]} scale={[7, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.5} color="#ffffff" position={[0.5, 0.5, 8]} scale={[7, 4.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3} color="#dff3ff" position={[-3, 2, -7]} scale={[2, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.6} color="#8fae98" position={[0, -5, 0]} scale={[10, 10, 1]} target={[0, 0, 0]} />
      </Environment>
      <Rig />
    </Canvas>
  )
}
