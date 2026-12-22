import * as THREE from 'three'

/** All textures are drawn in code, so the site ships no third-party 3D or image assets. */
function canvas(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement('canvas')
  el.width = w; el.height = h
  draw(el.getContext('2d')!)
  const t = new THREE.CanvasTexture(el)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}

let seed = 7
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }

function brushed() {
  return canvas(512, 512, c => {
    c.fillStyle = '#8c8c8c'; c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 5200; i++) {
      const v = 95 + rnd() * 90
      c.strokeStyle = `rgba(${v},${v},${v},.28)`
      c.lineWidth = 0.6 + rnd() * 0.7
      const y = rnd() * 512, x = rnd() * 512, l = 90 + rnd() * 380
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.stroke()
      if (x + l > 512) { c.beginPath(); c.moveTo(x - 512, y); c.lineTo(x + l - 512, y); c.stroke() }
    }
  })
}

function grounds() {
  return canvas(256, 256, c => {
    c.fillStyle = '#777'; c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 9000; i++) {
      const v = rnd() * 255
      c.fillStyle = `rgba(${v},${v},${v},.55)`
      c.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2, 1 + rnd() * 2)
    }
  })
}

function perforated() {
  return canvas(512, 512, c => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 512)
    c.fillStyle = '#000'
    for (let ring = 1; ring < 15; ring++) {
      const n = ring * 6
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + ring * 0.2
        c.beginPath(); c.arc(256 + Math.cos(a) * ring * 15.5, 256 + Math.sin(a) * ring * 15.5, 3.3, 0, 7); c.fill()
      }
    }
  })
}

function gauge() {
  const t = canvas(512, 512, c => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, 512, 512)
    c.translate(256, 256)
    c.strokeStyle = '#2a201a'; c.fillStyle = '#2a201a'
    for (let i = 0; i <= 60; i++) {
      const a = (-225 + (i / 60) * 270) * Math.PI / 180, big = i % 10 === 0
      c.lineWidth = big ? 6 : 2.5
      c.beginPath()
      c.moveTo(Math.cos(a) * 214, Math.sin(a) * 214)
      c.lineTo(Math.cos(a) * (big ? 180 : 197), Math.sin(a) * (big ? 180 : 197)); c.stroke()
      if (big) {
        c.font = '46px "Anek Latin Variable", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'
        c.fillText(String(i / 5), Math.cos(a) * 142, Math.sin(a) * 142)
      }
    }
    // brewing zone, 8.5 to 9.5 bar
    c.strokeStyle = '#c4162a'; c.lineWidth = 14
    const z = (v: number) => (-225 + (v / 12) * 270) * Math.PI / 180
    c.beginPath(); c.arc(0, 0, 226, z(8.4), z(9.6)); c.stroke()
    c.font = '32px "Anek Latin Variable", sans-serif'; c.fillText('bar', 0, 118)
  })
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function wordmark() {
  const t = canvas(1024, 256, c => {
    c.clearRect(0, 0, 1024, 256)
    c.fillStyle = '#fff'
    c.font = '700 88px Manjari, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'
    c.fillText('Monsoon Beans', 512, 140)
  })
  return t
}

function board() {
  const t = canvas(512, 512, c => {
    c.fillStyle = '#0f4a37'; c.fillRect(0, 0, 512, 512)
    c.strokeStyle = '#9fc9a0'; c.lineWidth = 3
    for (let i = 0; i < 46; i++) {
      let x = Math.round(rnd() * 32) * 16, y = Math.round(rnd() * 32) * 16
      c.beginPath(); c.moveTo(x, y)
      for (let k = 0; k < 4; k++) {
        const l = Math.round(rnd() * 7) * 16 * (rnd() > 0.5 ? 1 : -1)
        if (k % 2) x += l; else y += l
        c.lineTo(x, y)
      }
      c.stroke()
      c.fillStyle = '#e8e0b0'; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill()
    }
  })
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function puff() {
  return canvas(128, 128, c => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g; c.fillRect(0, 0, 128, 128)
  })
}

export function createMaterials() {
  const P = THREE.MeshPhysicalMaterial, M = THREE.MeshStandardMaterial
  const brush = brushed()
  const brushV = brush.clone(); brushV.rotation = Math.PI / 2; brushV.needsUpdate = true
  const perf = perforated()
  const g = grounds()
  return {
    enamel: new P({ color: '#b3101f', roughness: 0.34, clearcoat: 0.55, clearcoatRoughness: 0.06 }),
    steel: new M({ color: '#e3e8e8', metalness: 1, roughness: 0.42, roughnessMap: brush, bumpMap: brush, bumpScale: 0.25 }),
    chrome: new M({ color: '#f0f3f3', metalness: 1, roughness: 0.09 }),
    satin: new M({ color: '#cfd5d5', metalness: 1, roughness: 0.32 }),
    copper: new M({ color: '#d58a5c', metalness: 1, roughness: 0.34, roughnessMap: brushV, bumpMap: brushV, bumpScale: 0.2 }),
    copperPipe: new M({ color: '#c9835a', metalness: 1, roughness: 0.2 }),
    brass: new M({ color: '#dfe4e4', metalness: 1, roughness: 0.2 }),
    dark: new M({ color: '#173c33', metalness: 0.6, roughness: 0.5 }),
    rubber: new M({ color: '#161413', roughness: 0.85 }),
    ceramicBlack: new M({ color: '#1b1919', roughness: 0.4 }),
    element: new M({ color: '#8d8781', metalness: 1, roughness: 0.36, emissive: '#e03a08', emissiveIntensity: 0 }),
    wood: new P({ color: '#f3b52f', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 }),
    porcelain: new P({ color: '#f7f8f5', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide }),
    glass: new P({ color: '#ffffff', roughness: 0.03, transparent: true, opacity: 0.13, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.7 }),
    waterBody: new P({ color: '#b9c6c4', roughness: 0.04, transparent: true, opacity: 0.32, depthWrite: false }),
    coffee: new P({ color: '#24100a', roughness: 0.12, clearcoat: 1 }),
    crema: new M({ color: '#a4683a', roughness: 0.5 }),
    puck: new M({ color: '#2b160d', roughness: 1, bumpMap: g, bumpScale: 3 }),
    screen: new M({ color: '#cfcac2', metalness: 1, roughness: 0.3, alphaMap: perf, alphaTest: 0.5, side: THREE.DoubleSide }),
    gauge: new M({ map: gauge(), roughness: 0.6 }),
    needle: new M({ color: '#5a1f12', roughness: 0.4 }),
    lens: new P({ color: '#fff', transparent: true, opacity: 0.12, roughness: 0.02, clearcoat: 1, depthWrite: false }),
    mark: new M({ color: '#b3101f', metalness: 0, roughness: 0.5, transparent: true, alphaMap: wordmark(), depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    board: new M({ map: board(), roughness: 0.5 }),
    steam: new THREE.SpriteMaterial({ map: puff(), transparent: true, opacity: 0, depthWrite: false, color: '#ffffff' }),
  }
}
export type Mats = ReturnType<typeof createMaterials>
