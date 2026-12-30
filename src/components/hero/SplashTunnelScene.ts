import * as THREE from 'three'
import {
  TUNNEL_PALETTE,
  createApertureTexture,
  createConcreteTexture,
} from './BrutalistTunnelScene'

export interface SplashSceneOptions {
  canvas: HTMLCanvasElement
  reducedMotion: boolean
  isMobile: boolean
  onContextLost?: () => void
}

export interface SplashSceneController {
  resize: (width: number, height: number) => void
  dispose: () => void
}

/**
 * Draws the original NEMO CODES uppercase wordmark using the project's exact
 * font stack ('Syne', 'Outfit', sans-serif) onto an offscreen canvas.
 */
function drawSplashWordmark(
  canvas: HTMLCanvasElement,
  variant: 'front' | 'back'
): void {
  const w = canvas.width
  const h = canvas.height
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, w, h)

  const fontSize = Math.round(h * 0.56)
  ctx.font = `800 ${fontSize}px 'Syne', 'Outfit', sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const word = 'NEMO'
  const letterSpacing = fontSize * 0.16
  const chars = word.split('')
  const widths = chars.map((ch) => ctx.measureText(ch).width)
  const totalWidth =
    widths.reduce((acc, cw) => acc + cw, 0) + letterSpacing * (chars.length - 1)

  const centerY = h * 0.5
  let cursorX = (w - totalWidth) / 2

  if (variant === 'front') {
    const textGrad = ctx.createLinearGradient(
      0,
      centerY - fontSize * 0.45,
      0,
      centerY + fontSize * 0.45
    )
    textGrad.addColorStop(0, 'rgba(255, 255, 255, 0.96)')
    textGrad.addColorStop(0.55, 'rgba(220, 220, 228, 0.86)')
    textGrad.addColorStop(1, 'rgba(130, 130, 142, 0.58)')

    ctx.fillStyle = textGrad
    ctx.shadowColor = 'rgba(255, 255, 255, 0.1)'
    ctx.shadowBlur = Math.round(h * 0.045)

    for (let i = 0; i < chars.length; i++) {
      const cw = widths[i]
      ctx.fillText(chars[i], cursorX + cw / 2, centerY)
      cursorX += cw + letterSpacing
    }

    // Subtle monochrome architectural hairline framing
    ctx.shadowBlur = 0
    const lineHalf = Math.min(totalWidth * 0.52, w * 0.43)
    const barGrad = ctx.createLinearGradient(
      w * 0.5 - lineHalf,
      0,
      w * 0.5 + lineHalf,
      0
    )
    barGrad.addColorStop(0, 'rgba(255, 255, 255, 0)')
    barGrad.addColorStop(0.2, 'rgba(220, 220, 228, 0.24)')
    barGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.38)')
    barGrad.addColorStop(0.8, 'rgba(220, 220, 228, 0.24)')
    barGrad.addColorStop(1, 'rgba(255, 255, 255, 0)')

    ctx.fillStyle = barGrad
    const lineThickness = Math.max(1.5, h * 0.0035)
    ctx.fillRect(
      w * 0.5 - lineHalf,
      centerY - fontSize * 0.54,
      lineHalf * 2,
      lineThickness
    )
    ctx.fillRect(
      w * 0.5 - lineHalf,
      centerY + fontSize * 0.52,
      lineHalf * 2,
      lineThickness
    )
  } else {
    ctx.fillStyle = 'rgba(22, 22, 28, 0.72)'
    for (let i = 0; i < chars.length; i++) {
      const cw = widths[i]
      ctx.fillText(chars[i], cursorX + cw / 2, centerY)
      cursorX += cw + letterSpacing
    }
  }
}

function easeOutCubic(t: number): number {
  const k = Math.max(0, Math.min(1, t))
  return 1 - Math.pow(1 - k, 3)
}

/**
 * SplashTunnelScene
 *
 * Cinematic brutalist 3D opening sequence sharing the exact material language,
 * concrete textures, and monochrome palette of the Hero tunnel.
 * Features the NEMO architectural wordmark as the exclusive focal point.
 */
export function createSplashTunnelScene(
  options: SplashSceneOptions
): SplashSceneController {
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
  renderer.toneMappingExposure = reducedMotion ? 0.85 : 0.08
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.shadowMap.enabled = false

  const handleContextLost = (e: Event) => {
    e.preventDefault()
    onContextLost?.()
  }
  canvas.addEventListener('webglcontextlost', handleContextLost, false)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(TUNNEL_PALETTE.bg)
  scene.fog = new THREE.FogExp2(TUNNEL_PALETTE.bg, 0.022)

  const width = canvas.clientWidth || window.innerWidth
  const height = canvas.clientHeight || window.innerHeight
  const camera = new THREE.PerspectiveCamera(
    isMobile ? 64 : 50,
    width / Math.max(height, 1),
    0.2,
    140
  )
  renderer.setSize(width, height, false)

  // Shared brutalist geometry language
  const BAY_COUNT = lowSpec ? 9 : 13
  const BAY_SPACING = 6.2
  const TUNNEL_LENGTH = BAY_COUNT * BAY_SPACING
  const TUNNEL_WIDTH = 14.8
  const TUNNEL_HEIGHT = 10.2
  const HALF_W = TUNNEL_WIDTH / 2
  const HALF_H = TUNNEL_HEIGHT / 2

  const concreteTex = createConcreteTexture(lowSpec ? 128 : 256)
  const apertureTex = createApertureTexture(lowSpec ? 256 : 512)

  const wmWidth = lowSpec ? 1024 : 2048
  const wmHeight = lowSpec ? 320 : 640

  const frontWmCanvas = document.createElement('canvas')
  frontWmCanvas.width = wmWidth
  frontWmCanvas.height = wmHeight
  drawSplashWordmark(frontWmCanvas, 'front')

  const backWmCanvas = document.createElement('canvas')
  backWmCanvas.width = wmWidth
  backWmCanvas.height = wmHeight
  drawSplashWordmark(backWmCanvas, 'back')

  const frontWmTex = new THREE.CanvasTexture(frontWmCanvas)
  frontWmTex.colorSpace = THREE.SRGBColorSpace
  frontWmTex.minFilter = THREE.LinearMipmapLinearFilter
  frontWmTex.magFilter = THREE.LinearFilter
  frontWmTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4)
  frontWmTex.needsUpdate = true

  const backWmTex = new THREE.CanvasTexture(backWmCanvas)
  backWmTex.colorSpace = THREE.SRGBColorSpace
  backWmTex.needsUpdate = true

  const concreteMat = new THREE.MeshStandardMaterial({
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

  const floorMat = new THREE.MeshStandardMaterial({
    color: TUNNEL_PALETTE.floor,
    roughness: 0.66,
    metalness: 0.16,
    bumpMap: concreteTex,
    bumpScale: 0.02,
    roughnessMap: concreteTex,
  })

  const slitMat = new THREE.MeshBasicMaterial({
    color: TUNNEL_PALETTE.slitBase,
    transparent: true,
    opacity: reducedMotion ? 0.24 : 0,
  })

  const pierGeo = new THREE.BoxGeometry(2.3, TUNNEL_HEIGHT + 1.4, 1.9)
  const lintelGeo = new THREE.BoxGeometry(TUNNEL_WIDTH + 3.4, 1.75, 1.9)
  const braceGeo = new THREE.BoxGeometry(2.2, 0.55, 1.45)
  const slitGeo = new THREE.BoxGeometry(TUNNEL_WIDTH * 0.48, 0.055, 0.24)
  const floorGeo = new THREE.PlaneGeometry(TUNNEL_WIDTH + 2, TUNNEL_LENGTH + 32)
  const wallGeo = new THREE.PlaneGeometry(TUNNEL_LENGTH + 32, TUNNEL_HEIGHT + 2.4)

  const leftPiers = new THREE.InstancedMesh(pierGeo, concreteMat, BAY_COUNT)
  const rightPiers = new THREE.InstancedMesh(pierGeo, concreteMat, BAY_COUNT)
  const lintels = new THREE.InstancedMesh(lintelGeo, concreteMat, BAY_COUNT)
  const leftBraces = new THREE.InstancedMesh(braceGeo, braceMat, BAY_COUNT)
  const rightBraces = new THREE.InstancedMesh(braceGeo, braceMat, BAY_COUNT)
  const ceilingSlits = new THREE.InstancedMesh(slitGeo, slitMat, BAY_COUNT)

  const dummy = new THREE.Object3D()
  for (let i = 0; i < BAY_COUNT; i++) {
    const z = -i * BAY_SPACING
    const isMajor = i % 2 === 0

    dummy.rotation.set(0, 0, 0)
    dummy.scale.set(isMajor ? 1.04 : 0.82, 1, 1)
    dummy.position.set(-HALF_W + 0.15, 0.1, z)
    dummy.updateMatrix()
    leftPiers.setMatrixAt(i, dummy.matrix)

    dummy.position.set(HALF_W - 0.15, 0.1, z)
    dummy.updateMatrix()
    rightPiers.setMatrixAt(i, dummy.matrix)

    dummy.scale.set(1, isMajor ? 1.02 : 0.84, 1)
    dummy.position.set(0, HALF_H - 0.05, z)
    dummy.updateMatrix()
    lintels.setMatrixAt(i, dummy.matrix)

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

    dummy.rotation.set(0, 0, 0)
    dummy.scale.set(isMajor ? 1 : 0.72, 1, 1)
    dummy.position.set(0, HALF_H - 0.92, z + 0.78)
    dummy.updateMatrix()
    ceilingSlits.setMatrixAt(i, dummy.matrix)
  }

  const instancedList = [
    leftPiers,
    rightPiers,
    lintels,
    leftBraces,
    rightBraces,
    ceilingSlits,
  ]
  for (const mesh of instancedList) {
    mesh.instanceMatrix.needsUpdate = true
    scene.add(mesh)
  }

  const floor = new THREE.Mesh(floorGeo, floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, -HALF_H + 0.1, -TUNNEL_LENGTH * 0.45)
  scene.add(floor)

  const ceiling = new THREE.Mesh(floorGeo, ribMat)
  ceiling.rotation.x = Math.PI / 2
  ceiling.position.set(0, HALF_H + 0.72, -TUNNEL_LENGTH * 0.45)
  scene.add(ceiling)

  const leftWall = new THREE.Mesh(wallGeo, ribMat)
  leftWall.rotation.y = Math.PI / 2
  leftWall.position.set(-HALF_W - 1.0, 0.2, -TUNNEL_LENGTH * 0.45)
  scene.add(leftWall)

  const rightWall = new THREE.Mesh(wallGeo, ribMat)
  rightWall.rotation.y = -Math.PI / 2
  rightWall.position.set(HALF_W + 1.0, 0.2, -TUNNEL_LENGTH * 0.45)
  scene.add(rightWall)

  // Monumental NEMO Focal Installation (Splash Screen Only)
  const monolithZ = -42
  const apertureGeo = new THREE.PlaneGeometry(20, 13)
  const apertureMat = new THREE.MeshBasicMaterial({
    map: apertureTex,
    transparent: true,
    depthWrite: false,
    opacity: reducedMotion ? 0.65 : 0,
    fog: false,
  })
  const apertureHalo = new THREE.Mesh(apertureGeo, apertureMat)
  apertureHalo.position.set(0, 0.25, monolithZ - 1.4)
  scene.add(apertureHalo)

  const wmAspect = wmWidth / wmHeight
  const wmHeightWorld = isMobile ? 3.2 : 3.9
  const wmWidthWorld = wmHeightWorld * wmAspect
  const wmGeo = new THREE.PlaneGeometry(wmWidthWorld, wmHeightWorld)

  const wmBackMat = new THREE.MeshBasicMaterial({
    map: backWmTex,
    transparent: true,
    depthWrite: false,
    opacity: reducedMotion ? 0.68 : 0,
    fog: false,
  })
  const wmBack = new THREE.Mesh(wmGeo, wmBackMat)
  wmBack.position.set(0, 0.22, monolithZ - 0.3)
  scene.add(wmBack)

  const wmFrontMat = new THREE.MeshBasicMaterial({
    map: frontWmTex,
    transparent: true,
    depthWrite: false,
    opacity: reducedMotion ? 0.94 : 0,
    fog: false,
  })
  const wmFront = new THREE.Mesh(wmGeo, wmFrontMat)
  wmFront.position.set(0, 0.26, monolithZ)
  scene.add(wmFront)

  // Restrained Monochrome Lighting
  const hemiLight = new THREE.HemisphereLight(
    TUNNEL_PALETTE.hemiSky,
    TUNNEL_PALETTE.hemiGround,
    0.42
  )
  scene.add(hemiLight)

  const dirLight = new THREE.DirectionalLight(TUNNEL_PALETTE.keyLight, 0.65)
  dirLight.position.set(2, 9, 6)
  scene.add(dirLight)

  const focalLight = new THREE.PointLight(TUNNEL_PALETTE.hemiSky, reducedMotion ? 14 : 0, 42, 1.5)
  focalLight.position.set(0, 0.85, monolithZ + 13)
  scene.add(focalLight)

  // Re-render wordmark if Syne finishes loading during the opening,
  // before the main reveal peaks (prevents a late pop/second reveal near exit).
  let disposed = false
  const sceneStartMs = performance.now()
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (disposed) return
      // Avoid redrawing late in the animation when it would look like a second reveal
      if (performance.now() - sceneStartMs > 1800 && !reducedMotion) return
      drawSplashWordmark(frontWmCanvas, 'front')
      drawSplashWordmark(backWmCanvas, 'back')
      frontWmTex.needsUpdate = true
      backWmTex.needsUpdate = true
      if (reducedMotion) {
        renderer.render(scene, camera)
      }
    })
  }

  // Extended, Fluid Continuous Camera Choreography Timeline
  // Dynamic forward momentum with organic breathing wave — never pauses or stops.
  const START_Z = 12
  const BASE_SPEED = 10.5

  let camZ = reducedMotion ? -14 : START_Z
  let lastNow = performance.now()
  camera.position.set(0, 0.26, camZ)
  camera.lookAt(0, 0.24, monolithZ)
  renderer.render(scene, camera)

  let rafId = 0
  const startTime = performance.now()

  const tick = (now: number) => {
    if (disposed) return
    const dt = Math.min((now - lastNow) / 1000, 0.05)
    lastNow = now
    const elapsed = (now - startTime) / 1000

    // Act 1 (0.0s – 1.5s): Richer architectural emergence from obsidian darkness
    const archReveal = easeOutCubic(elapsed / 1.5)
    renderer.toneMappingExposure = 0.08 + archReveal * 0.88
    slitMat.opacity = archReveal * 0.38

    // Single smooth NEMO reveal — stays visible & continuously moving until unmount
    const wmReveal = easeOutCubic((elapsed - 0.4) / 1.65)
    wmFrontMat.opacity = wmReveal * 0.96
    wmBackMat.opacity = wmReveal * 0.72
    apertureMat.opacity = easeOutCubic((elapsed - 0.2) / 1.7) * 0.72
    focalLight.intensity = wmReveal * 22

    // Clearly perceptible acceleration/deceleration wave with continuous forward glide
    const launchRamp = 0.35 + 0.65 * easeOutCubic(elapsed / 1.5)
    const breathingWave = 1 + Math.sin(elapsed * 1.1) * 0.16
    camZ -= BASE_SPEED * launchRamp * breathingWave * dt

    // Subtle 3D orbital sway accentuating layered depth between NEMO and its relief
    const swayX = Math.sin(elapsed * 0.65) * 0.22
    const lookLift = Math.sin(elapsed * 0.8) * 0.06
    camera.position.set(swayX, 0.26 + lookLift * 0.6, camZ)
    camera.lookAt(swayX * 0.15, 0.24 + lookLift, camZ - 34)

    // Keep the NEMO wordmark smoothly approaching within the tunnel depth
    const nemoOffset = Math.max(17, 46 - elapsed * 4.2)
    const nemoZ = camZ - nemoOffset
    wmFront.position.z = nemoZ
    wmBack.position.z = nemoZ - 0.55
    apertureHalo.position.z = nemoZ - 1.6
    focalLight.position.z = nemoZ + 12

    renderer.render(scene, camera)

    rafId = requestAnimationFrame(tick)
  }

  if (!reducedMotion) {
    rafId = requestAnimationFrame(tick)
  }

  return {
    resize(nextWidth: number, nextHeight: number) {
      if (disposed || nextWidth <= 0 || nextHeight <= 0) return
      camera.aspect = nextWidth / nextHeight
      camera.fov = nextWidth < 768 ? 64 : 50
      camera.updateProjectionMatrix()
      renderer.setSize(nextWidth, nextHeight, false)
      renderer.render(scene, camera)
    },

    dispose() {
      disposed = true
      cancelAnimationFrame(rafId)
      canvas.removeEventListener('webglcontextlost', handleContextLost, false)

      pierGeo.dispose()
      lintelGeo.dispose()
      braceGeo.dispose()
      slitGeo.dispose()
      floorGeo.dispose()
      wallGeo.dispose()
      apertureGeo.dispose()
      wmGeo.dispose()

      concreteMat.dispose()
      ribMat.dispose()
      braceMat.dispose()
      floorMat.dispose()
      slitMat.dispose()
      apertureMat.dispose()
      wmBackMat.dispose()
      wmFrontMat.dispose()

      concreteTex.dispose()
      apertureTex.dispose()
      frontWmTex.dispose()
      backWmTex.dispose()

      renderer.dispose()
    },
  }
}
