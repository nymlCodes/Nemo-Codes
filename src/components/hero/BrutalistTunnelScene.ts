import * as THREE from 'three'

export interface TunnelOptions {
  canvas: HTMLCanvasElement
  reducedMotion: boolean
  isMobile: boolean
  onContextLost?: () => void
}

export interface TunnelController {
  setActive: (active: boolean) => void
  addScrollImpulse: (delta: number) => void
  setScrollProgress: (scrollY: number) => void
  setPointer: (normalizedX: number, normalizedY: number) => void
  resize: (width: number, height: number) => void
  dispose: () => void
}

export const TUNNEL_PALETTE = {
  bg: 0x050507, // --bg-primary
  concretePrimary: 0x17171e, // monumental cast concrete
  concreteRib: 0x0b0b10, // deep recessed coffer frame
  concreteBrace: 0x131319, // angled brutalist haunch / brace
  concretePlinth: 0x121218, // lower architectural curb
  floor: 0x08080c, // matte dark architectural floor
  edgeHighlight: 0x6f6f7d, // faint grazing steel/edge trim
  slitBase: 0xbcbcc8, // restrained architectural louver strip
  hemiSky: 0xdcdce4,
  hemiGround: 0x050507,
  keyLight: 0xeeeef5,
  rimLight: 0x82828e,
} as const

/**
 * Generates a procedural cast-concrete CanvasTexture (aggregate grain +
 * formwork seams + tie-rod holes). Zero external downloads.
 * Reused by both the Hero tunnel and the 3D Splash Screen.
 */
export function createConcreteTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  if (ctx) {
    ctx.fillStyle = '#7e7e7e'
    ctx.fillRect(0, 0, size, size)

    const bands = 6
    const bandHeight = size / bands
    for (let i = 0; i < bands; i++) {
      const shade = 112 + Math.floor((Math.sin(i * 2.3) * 0.5 + 0.5) * 20)
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`
      ctx.fillRect(0, i * bandHeight, size, bandHeight)

      // Crisp horizontal formwork seam
      ctx.fillStyle = 'rgba(26, 26, 32, 0.58)'
      ctx.fillRect(0, i * bandHeight, size, 1.5)
      ctx.fillStyle = 'rgba(170, 170, 180, 0.1)'
      ctx.fillRect(0, i * bandHeight + 1.5, size, 1)
    }

    const imageData = ctx.getImageData(0, 0, size, size)
    const data = imageData.data
    let seed = 1337
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }

    for (let i = 0; i < data.length; i += 4) {
      const grain = (rand() - 0.5) * 30
      const v = Math.max(0, Math.min(255, data[i] + grain))
      data[i] = v
      data[i + 1] = v
      data[i + 2] = v
    }
    ctx.putImageData(imageData, 0, 0)

    // Subtle brutalist tie-rod dimples
    ctx.fillStyle = 'rgba(22, 22, 28, 0.45)'
    for (let row = 0; row < bands; row += 2) {
      const y = row * bandHeight + bandHeight * 0.5
      ctx.beginPath()
      ctx.arc(size * 0.25, y, 2.2, 0, Math.PI * 2)
      ctx.arc(size * 0.75, y, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(2, 2)
  texture.needsUpdate = true
  return texture
}

/**
 * Generates a soft monochrome radial glow texture for the subtle
 * vanishing-point atmospheric aperture.
 * Reused by both the Hero tunnel and the 3D Splash Screen.
 */
export function createApertureTexture(size = 512): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.5,
      size * 0.03,
      size * 0.5,
      size * 0.5,
      size * 0.5
    )
    grad.addColorStop(0, 'rgba(220, 220, 228, 0.26)')
    grad.addColorStop(0.28, 'rgba(130, 130, 142, 0.12)')
    grad.addColorStop(0.6, 'rgba(34, 34, 42, 0.04)')
    grad.addColorStop(1, 'rgba(5, 5, 7, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

/**
 * BrutalistTunnelScene (Hero Background)
 *
 * Restrained, cinematic brutalist architectural corridor with instanced
 * concrete bays, angled haunches, understated edge trim, soft atmospheric
 * fog, and smooth infinite scroll + idle forward motion.
 */
export function createBrutalistTunnelScene(options: TunnelOptions): TunnelController {
  const { canvas, reducedMotion, isMobile, onContextLost } = options

  const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  const lowSpec = isMobile || (typeof deviceMemory === 'number' && deviceMemory <= 4)

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !lowSpec,
    alpha: false,
    powerPreference: lowSpec ? 'low-power' : 'high-performance',
    stencil: false,
  })

  const maxDpr = lowSpec ? 1.25 : 1.75
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr))
  renderer.setClearColor(TUNNEL_PALETTE.bg, 1)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.92
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.shadowMap.enabled = false

  const handleContextLost = (e: Event) => {
    e.preventDefault()
    onContextLost?.()
  }
  canvas.addEventListener('webglcontextlost', handleContextLost, false)

  // Scene & Atmospheric Depth
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(TUNNEL_PALETTE.bg)
  scene.fog = new THREE.FogExp2(TUNNEL_PALETTE.bg, lowSpec ? 0.023 : 0.0205)

  // Camera
  const width = canvas.clientWidth || window.innerWidth
  const height = canvas.clientHeight || window.innerHeight
  const camera = new THREE.PerspectiveCamera(
    isMobile ? 66 : 52,
    width / Math.max(height, 1),
    0.2,
    180
  )
  camera.position.set(0, 0.25, 0)
  renderer.setSize(width, height, false)

  // Monumental Cathedral-Scale Tunnel Proportions
  const BAY_COUNT = lowSpec ? 16 : 26
  const BAY_SPACING = 6.0
  const TUNNEL_LENGTH = BAY_COUNT * BAY_SPACING
  const TUNNEL_WIDTH = 14.8
  const TUNNEL_HEIGHT = 10.2
  const HALF_W = TUNNEL_WIDTH / 2
  const HALF_H = TUNNEL_HEIGHT / 2

  // Procedural textures
  const concreteTex = createConcreteTexture(lowSpec ? 128 : 256)
  const apertureTex = createApertureTexture(lowSpec ? 256 : 512)

  // Shared Architectural Materials (Restrained Matte Brutalism)
  const primaryMat = new THREE.MeshStandardMaterial({
    color: TUNNEL_PALETTE.concretePrimary,
    roughness: 0.9,
    metalness: 0.06,
    bumpMap: concreteTex,
    bumpScale: lowSpec ? 0.035 : 0.055,
    roughnessMap: concreteTex,
  })

  const ribMat = new THREE.MeshStandardMaterial({
    color: TUNNEL_PALETTE.concreteRib,
    roughness: 0.94,
    metalness: 0.04,
    bumpMap: concreteTex,
    bumpScale: 0.035,
  })

  const braceMat = new THREE.MeshStandardMaterial({
    color: TUNNEL_PALETTE.concreteBrace,
    roughness: 0.88,
    metalness: 0.08,
    bumpMap: concreteTex,
    bumpScale: 0.04,
  })

  const plinthMat = new THREE.MeshStandardMaterial({
    color: TUNNEL_PALETTE.concretePlinth,
    roughness: 0.82,
    metalness: 0.12,
    bumpMap: concreteTex,
    bumpScale: 0.025,
  })

  const floorMat = new THREE.MeshStandardMaterial({
    color: TUNNEL_PALETTE.floor,
    roughness: 0.62,
    metalness: 0.2,
    bumpMap: concreteTex,
    bumpScale: 0.022,
    roughnessMap: concreteTex,
  })

  const edgeTrimMat = new THREE.MeshBasicMaterial({
    color: TUNNEL_PALETTE.edgeHighlight,
    transparent: true,
    opacity: 0.34,
  })

  const slitMat = new THREE.MeshBasicMaterial({
    color: TUNNEL_PALETTE.slitBase,
    transparent: true,
    opacity: 0.42,
  })

  // Geometries (reused across instanced meshes)
  const pierGeo = new THREE.BoxGeometry(2.3, TUNNEL_HEIGHT + 1.4, 1.9)
  const lintelGeo = new THREE.BoxGeometry(TUNNEL_WIDTH + 3.4, 1.75, 1.9)
  const ribPierGeo = new THREE.BoxGeometry(0.58, TUNNEL_HEIGHT - 0.6, 0.78)
  const ribLintelGeo = new THREE.BoxGeometry(TUNNEL_WIDTH - 0.8, 0.55, 0.78)
  const braceGeo = new THREE.BoxGeometry(2.2, 0.55, 1.45)
  const plinthGeo = new THREE.BoxGeometry(1.25, 0.66, BAY_SPACING * 0.98)
  const edgeRailGeo = new THREE.BoxGeometry(0.055, 0.055, BAY_SPACING * 0.98)
  const slitGeo = new THREE.BoxGeometry(TUNNEL_WIDTH * 0.52, 0.06, 0.26)
  const floorGeo = new THREE.PlaneGeometry(TUNNEL_WIDTH + 2, TUNNEL_LENGTH + 48)
  const wallShellGeo = new THREE.PlaneGeometry(TUNNEL_LENGTH + 48, TUNNEL_HEIGHT + 2.4)
  const apertureGeo = new THREE.PlaneGeometry(24, 15)

  // Instanced Architectural Meshes
  const leftPiers = new THREE.InstancedMesh(pierGeo, primaryMat, BAY_COUNT)
  const rightPiers = new THREE.InstancedMesh(pierGeo, primaryMat, BAY_COUNT)
  const lintels = new THREE.InstancedMesh(lintelGeo, primaryMat, BAY_COUNT)

  const leftRibs = new THREE.InstancedMesh(ribPierGeo, ribMat, BAY_COUNT)
  const rightRibs = new THREE.InstancedMesh(ribPierGeo, ribMat, BAY_COUNT)
  const topRibs = new THREE.InstancedMesh(ribLintelGeo, ribMat, BAY_COUNT)

  const leftBraces = new THREE.InstancedMesh(braceGeo, braceMat, BAY_COUNT)
  const rightBraces = new THREE.InstancedMesh(braceGeo, braceMat, BAY_COUNT)

  const leftPlinths = new THREE.InstancedMesh(plinthGeo, plinthMat, BAY_COUNT)
  const rightPlinths = new THREE.InstancedMesh(plinthGeo, plinthMat, BAY_COUNT)

  const leftRails = new THREE.InstancedMesh(edgeRailGeo, edgeTrimMat, BAY_COUNT)
  const rightRails = new THREE.InstancedMesh(edgeRailGeo, edgeTrimMat, BAY_COUNT)

  const ceilingSlits = new THREE.InstancedMesh(slitGeo, slitMat, BAY_COUNT)

  const instancedList = [
    leftPiers,
    rightPiers,
    lintels,
    leftRibs,
    rightRibs,
    topRibs,
    leftBraces,
    rightBraces,
    leftPlinths,
    rightPlinths,
    leftRails,
    rightRails,
    ceilingSlits,
  ]
  for (const mesh of instancedList) {
    mesh.frustumCulled = false
    scene.add(mesh)
  }

  // Continuous Outer Shell (eliminates any gaps)
  const floor = new THREE.Mesh(floorGeo, floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, -HALF_H + 0.1, -TUNNEL_LENGTH * 0.5)
  scene.add(floor)

  const ceiling = new THREE.Mesh(floorGeo, ribMat)
  ceiling.rotation.x = Math.PI / 2
  ceiling.position.set(0, HALF_H + 0.72, -TUNNEL_LENGTH * 0.5)
  scene.add(ceiling)

  const leftWall = new THREE.Mesh(wallShellGeo, ribMat)
  leftWall.rotation.y = Math.PI / 2
  leftWall.position.set(-HALF_W - 1.0, 0.2, -TUNNEL_LENGTH * 0.5)
  scene.add(leftWall)

  const rightWall = new THREE.Mesh(wallShellGeo, ribMat)
  rightWall.rotation.y = -Math.PI / 2
  rightWall.position.set(HALF_W + 1.0, 0.2, -TUNNEL_LENGTH * 0.5)
  scene.add(rightWall)

  // Subtle Distant Atmospheric Horizon Halo (pure vanishing-point depth, no text)
  const apertureMat = new THREE.MeshBasicMaterial({
    map: apertureTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.4,
    fog: false,
  })
  const apertureHalo = new THREE.Mesh(apertureGeo, apertureMat)
  apertureHalo.position.set(0, 0.35, -TUNNEL_LENGTH * 0.72)
  scene.add(apertureHalo)

  // Restrained Monochrome Lighting Rig (carves concrete planes clearly, zero neon)
  const hemiLight = new THREE.HemisphereLight(
    TUNNEL_PALETTE.hemiSky,
    TUNNEL_PALETTE.hemiGround,
    0.52
  )
  scene.add(hemiLight)

  const dirLight = new THREE.DirectionalLight(TUNNEL_PALETTE.keyLight, 0.88)
  dirLight.position.set(5, 11, 8)
  scene.add(dirLight)

  // Soft rhythmic grazing lights for strong architectural depth
  const leadLight = new THREE.PointLight(TUNNEL_PALETTE.hemiSky, 19, 36, 1.5)
  leadLight.position.set(0, HALF_H - 1.3, -10)
  scene.add(leadLight)

  const midLight = lowSpec
    ? null
    : new THREE.PointLight(TUNNEL_PALETTE.rimLight, 22, 46, 1.4)
  if (midLight) {
    midLight.position.set(0, HALF_H - 1.4, -27)
    scene.add(midLight)
  }

  const deepLight = new THREE.PointLight(TUNNEL_PALETTE.hemiSky, 17, 50, 1.38)
  deepLight.position.set(0, 0.5, -48)
  scene.add(deepLight)

  const dummy = new THREE.Object3D()

  // Helper for seamless multi-layer parallax wrapping around camera Z
  const wrapBayZ = (baseCamZ: number, speedMultiplier: number, i: number, shift = 0): number => {
    const virtualZ = baseCamZ * speedMultiplier
    const localIndex = Math.floor(-virtualZ / BAY_SPACING) + i - 1
    const worldOffset = -localIndex * BAY_SPACING - virtualZ
    return baseCamZ + worldOffset + shift
  }

  const updateBays = (camZ: number) => {
    const baseOffset = Math.floor(-camZ / BAY_SPACING)

    for (let i = 0; i < BAY_COUNT; i++) {
      const bayIndex = baseOffset + i - 1
      const z = -bayIndex * BAY_SPACING
      // Clearly perceptible parallax depth separation across architectural layers
      const ribZ = wrapBayZ(camZ, 0.68, i, -BAY_SPACING * 0.5)
      const plinthZ = wrapBayZ(camZ, 1.28, i, -BAY_SPACING * 0.5)
      const slitZ = wrapBayZ(camZ, 0.82, i, 0.78)

      const isMajor = Math.abs(bayIndex) % 2 === 0
      const pierScaleX = isMajor ? 1.04 : 0.8
      const lintelScaleY = isMajor ? 1.02 : 0.82

      // Outer monumental concrete piers (primary 1.0x architectural anchor)
      dummy.rotation.set(0, 0, 0)
      dummy.position.set(-HALF_W + 0.15, 0.1, z)
      dummy.scale.set(pierScaleX, 1, 1)
      dummy.updateMatrix()
      leftPiers.setMatrixAt(i, dummy.matrix)

      dummy.position.set(HALF_W - 0.15, 0.1, z)
      dummy.scale.set(pierScaleX, 1, 1)
      dummy.updateMatrix()
      rightPiers.setMatrixAt(i, dummy.matrix)

      // Heavy overhead lintel beam
      dummy.position.set(0, HALF_H - 0.05, z)
      dummy.scale.set(1, lintelScaleY, 1)
      dummy.updateMatrix()
      lintels.setMatrixAt(i, dummy.matrix)

      // Recessed inner coffer ribs (0.86x gentle depth parallax)
      dummy.position.set(-HALF_W + 0.45, 0.1, ribZ)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      leftRibs.setMatrixAt(i, dummy.matrix)

      dummy.position.set(HALF_W - 0.45, 0.1, ribZ)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      rightRibs.setMatrixAt(i, dummy.matrix)

      dummy.position.set(0, HALF_H + 0.1, ribZ)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      topRibs.setMatrixAt(i, dummy.matrix)

      // Brutalist 45-degree angled corner haunches / braces on major bays
      const braceScale = isMajor ? 1 : 0
      dummy.scale.set(braceScale, braceScale, braceScale)
      dummy.position.set(-HALF_W + 1.45, HALF_H - 1.35, z)
      dummy.rotation.set(0, 0, Math.PI / 4)
      dummy.updateMatrix()
      leftBraces.setMatrixAt(i, dummy.matrix)

      dummy.position.set(HALF_W - 1.45, HALF_H - 1.35, z)
      dummy.rotation.set(0, 0, -Math.PI / 4)
      dummy.updateMatrix()
      rightBraces.setMatrixAt(i, dummy.matrix)

      // Floor curbs / plinths (1.08x foreground grounding parallax)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(1, 1, 1)
      dummy.position.set(-HALF_W + 0.9, -HALF_H + 0.36, plinthZ)
      dummy.updateMatrix()
      leftPlinths.setMatrixAt(i, dummy.matrix)

      dummy.position.set(HALF_W - 0.9, -HALF_H + 0.36, plinthZ)
      dummy.updateMatrix()
      rightPlinths.setMatrixAt(i, dummy.matrix)

      // Ultra-fine inner edge highlight rail along floor curbs
      dummy.position.set(-HALF_W + 1.52, -HALF_H + 0.69, plinthZ)
      dummy.updateMatrix()
      leftRails.setMatrixAt(i, dummy.matrix)

      dummy.position.set(HALF_W - 1.52, -HALF_H + 0.69, plinthZ)
      dummy.updateMatrix()
      rightRails.setMatrixAt(i, dummy.matrix)

      // Recessed overhead architectural louver slit (0.94x subtle drift)
      dummy.position.set(0, HALF_H - 0.92, slitZ)
      dummy.scale.set(isMajor ? 1 : 0.7, 1, 1)
      dummy.updateMatrix()
      ceilingSlits.setMatrixAt(i, dummy.matrix)
    }

    for (const mesh of instancedList) {
      mesh.instanceMatrix.needsUpdate = true
    }

    // Keep continuous shell planes & lights anchored relative to camera depth
    const shellCenterZ = camZ - TUNNEL_LENGTH * 0.45
    floor.position.z = shellCenterZ
    ceiling.position.z = shellCenterZ
    leftWall.position.z = shellCenterZ
    rightWall.position.z = shellCenterZ

    apertureHalo.position.z = camZ - TUNNEL_LENGTH * 0.68
    leadLight.position.z = camZ - 10
    if (midLight) midLight.position.z = camZ - 27
    deepLight.position.z = camZ - 48
  }

  // Camera & Scroll Motion State
  let currentZ = 0
  let targetZ = 0
  let lastScrollY = 0
  let lastScrollTimestamp = -10000
  let pointerTargetX = 0
  let pointerTargetY = 0
  let pointerCurrentX = 0
  let pointerCurrentY = 0
  let active = true
  let disposed = false
  let rafId = 0
  let lastFrameTime = performance.now()
  let idleFactor = 1

  const IDLE_SPEED = 2.15
  let elapsed = 0
  let baseFov = isMobile ? 66 : 52
  let currentFov = baseFov
  let scrollBoost = 0

  const renderFrame = (camZ: number, px: number, py: number, breathY = 0) => {
    camera.position.set(px, 0.28 + py + breathY, camZ)
    // Differential look-target parallax keeps horizon level while clearly revealing pier sides
    camera.lookAt(px * 0.12, 0.24 + py * 0.1 + breathY * 0.45, camZ - 50)
    updateBays(camZ)
    renderer.render(scene, camera)
  }

  renderFrame(0, 0, 0, 0)

  const tick = (now: number) => {
    if (disposed) return
    rafId = requestAnimationFrame(tick)

    if (!active || document.hidden) {
      lastFrameTime = now
      return
    }

    const dt = Math.min((now - lastFrameTime) / 1000, 0.05)
    lastFrameTime = now
    elapsed += dt

    // Smoothly ramp idle forward drift when scrolling stops
    const timeSinceScroll = (now - lastScrollTimestamp) / 1000
    const targetIdleFactor = timeSinceScroll > 0.55 ? 1 : 0
    idleFactor += (targetIdleFactor - idleFactor) * Math.min(dt * 2.2, 1)

    targetZ -= IDLE_SPEED * idleFactor * dt

    const zEase = 1 - Math.exp(-4.2 * dt)
    currentZ += (targetZ - currentZ) * zEase

    // Smoothly damp scroll momentum FOV breathing (subtle cinematic rush when scrolling)
    scrollBoost *= Math.exp(-3.8 * dt)
    const targetFov = baseFov + Math.min(scrollBoost, 5.5)
    if (Math.abs(targetFov - currentFov) > 0.02) {
      currentFov += (targetFov - currentFov) * Math.min(dt * 5.0, 1)
      camera.fov = currentFov
      camera.updateProjectionMatrix()
    }

    const pEase = 1 - Math.exp(-3.4 * dt)
    pointerCurrentX += (pointerTargetX - pointerCurrentX) * pEase
    pointerCurrentY += (pointerTargetY - pointerCurrentY) * pEase

    // Gentle vertical architectural breathing drift revealing bevels and floor plinths
    const breathY = Math.sin(elapsed * 0.6) * 0.18

    renderFrame(currentZ, pointerCurrentX, pointerCurrentY, breathY)
  }

  if (!reducedMotion) {
    rafId = requestAnimationFrame(tick)
  }

  return {
    setActive(nextActive: boolean) {
      active = nextActive
      if (active) {
        lastFrameTime = performance.now()
      }
    },

    addScrollImpulse(delta: number) {
      if (reducedMotion) return
      const clamped = Math.max(-220, Math.min(220, delta))
      targetZ -= clamped * 0.048
      scrollBoost = Math.min(scrollBoost + Math.abs(clamped) * 0.022, 6.0)
      lastScrollTimestamp = performance.now()
    },

    setScrollProgress(scrollY: number) {
      if (reducedMotion) return
      const deltaY = scrollY - lastScrollY
      lastScrollY = scrollY
      if (Math.abs(deltaY) > 0.5) {
        targetZ -= deltaY * 0.055
        scrollBoost = Math.min(scrollBoost + Math.abs(deltaY) * 0.025, 6.0)
        lastScrollTimestamp = performance.now()
      }
    },

    setPointer(normalizedX: number, normalizedY: number) {
      if (reducedMotion || isMobile) return
      pointerTargetX = normalizedX * 1.35
      pointerTargetY = -normalizedY * 0.55
    },

    resize(nextWidth: number, nextHeight: number) {
      if (disposed || nextWidth <= 0 || nextHeight <= 0) return
      camera.aspect = nextWidth / nextHeight
      baseFov = nextWidth < 768 ? 66 : 52
      currentFov = baseFov
      camera.fov = baseFov
      camera.updateProjectionMatrix()
      renderer.setSize(nextWidth, nextHeight, false)
      if (reducedMotion) {
        renderFrame(currentZ, pointerCurrentX, pointerCurrentY, 0)
      }
    },

    dispose() {
      disposed = true
      cancelAnimationFrame(rafId)
      canvas.removeEventListener('webglcontextlost', handleContextLost, false)

      pierGeo.dispose()
      lintelGeo.dispose()
      ribPierGeo.dispose()
      ribLintelGeo.dispose()
      braceGeo.dispose()
      plinthGeo.dispose()
      edgeRailGeo.dispose()
      slitGeo.dispose()
      floorGeo.dispose()
      wallShellGeo.dispose()
      apertureGeo.dispose()

      primaryMat.dispose()
      ribMat.dispose()
      braceMat.dispose()
      plinthMat.dispose()
      floorMat.dispose()
      edgeTrimMat.dispose()
      slitMat.dispose()
      apertureMat.dispose()

      concreteTex.dispose()
      apertureTex.dispose()

      renderer.dispose()
    },
  }
}
