import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { S } from '../state'
import { partRefs } from './Machine'

/** Anchors on the parts, in the order the water meets them. Offsets are local to each part. */
const ROUTE: [string, number, number, number][] = [
  ['tank', -0.3, 0.45, 0], ['tank', -0.3, -0.9, 0], ['tank', -0.42, -1.25, 0.1],
  ['pump', -0.98, 0.62, 0.1], ['pump', -0.95, 0.05, 0.1], ['pump', -0.4, -0.45, 0.42],
  ['boiler', 0.25, 0.86, 0.3], ['boiler', 0.35, 0.42, 0.1], ['boiler', 0, -0.1, 0], ['boiler', 0.1, -0.62, 0.1],
  ['group', 0.0, 0.5, 0], ['group', 0, 0, 0], ['screen', 0, 0, 0], ['puck', 0, 0, 0],
  ['basket', 0, 0, 0], ['portafilter', 0, -0.15, 0], ['portafilter', 0.12, -0.42, 0.05], ['cup', 0, 0.2, 0],
]
const N = 260, R = 7

export function WaterLine() {
  const mesh = useRef<THREE.Mesh>(null!)
  const { geo, mat, curve } = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * R * 3), 3).setUsage(THREE.DynamicDrawUsage))
    const along = new Float32Array((N + 1) * R), idx: number[] = []
    for (let i = 0; i <= N; i++) for (let j = 0; j < R; j++) {
      along[i * R + j] = i / N
      if (i < N) { const a = i * R + j, b = i * R + (j + 1) % R; idx.push(a, a + R, b, b, a + R, b + R) }
    }
    geo.setAttribute('along', new THREE.BufferAttribute(along, 1)); geo.setIndex(idx)
    const mat = new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide,
      uniforms: { head: { value: 0 }, time: { value: 0 }, alpha: { value: 0 } },
      vertexShader: `attribute float along; varying float a; void main(){ a = along; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `uniform float head,time,alpha; varying float a;
        void main(){
          if (a > head) discard;
          vec3 cool = vec3(.05,.42,.5), hot = vec3(.86,.42,.05), coffee = vec3(.09,.035,.015);
          vec3 c = mix(cool, hot, smoothstep(.36,.55,a)); c = mix(c, coffee, smoothstep(.72,.8,a));
          float pulse = smoothstep(.55,1.,sin((a*70.) - time*5.));
          c = mix(c, vec3(1.,.93,.8), pulse*.42*(1.-smoothstep(.72,.8,a)));
          float tip = smoothstep(head-.012, head, a) * step(head,.985);
          gl_FragColor = vec4(mix(c, vec3(1.,.95,.85), tip*.7), alpha);
          #include <colorspace_fragment>
        }`,
    })
    return { geo, mat, curve: new THREE.CatmullRomCurve3(ROUTE.map(() => new THREE.Vector3()), false, 'centripetal') }
  }, [])
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), t: new THREE.Vector3(), n: new THREE.Vector3(), b: new THREE.Vector3() }), [])
  const last = useRef(-1)

  useFrame(({ clock }) => {
    if (S.scene !== 'machine') return
    const on = Math.min(1, Math.max(0, (S.ex - 0.86) / 0.14)) * Math.min(1, S.water * 40)
    mesh.current.visible = on > 0.01
    if (!mesh.current.visible) return
    mat.uniforms.head.value = S.water
    mat.uniforms.time.value = clock.elapsedTime
    mat.uniforms.alpha.value = on
    if (last.current === S.ex) return
    last.current = S.ex
    ROUTE.forEach(([id, x, y, z], i) => {
      const g = partRefs[id]; if (g) curve.points[i].copy(g.position).add(tmp.p.set(x, y, z))
    })
    const { p, t, n, b } = tmp, arr = geo.attributes.position.array as Float32Array
    n.set(1, 0, 0)
    for (let i = 0; i <= N; i++) {
      curve.getPoint(i / N, p); curve.getTangent(i / N, t)
      n.addScaledVector(t, -n.dot(t)).normalize(); b.crossVectors(t, n)
      for (let j = 0; j < R; j++) {
        const a = (j / R) * Math.PI * 2, c = Math.cos(a) * 0.026, s = Math.sin(a) * 0.026, k = (i * R + j) * 3
        arr[k] = p.x + n.x * c + b.x * s; arr[k + 1] = p.y + n.y * c + b.y * s; arr[k + 2] = p.z + n.z * c + b.z * s
      }
    }
    geo.attributes.position.needsUpdate = true
  })
  return <mesh ref={mesh} geometry={geo} material={mat} frustumCulled={false} visible={false} />
}
