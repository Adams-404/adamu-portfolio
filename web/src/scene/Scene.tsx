import { Suspense, useMemo, useRef, useEffect, type MutableRefObject } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { EffectComposer, Bloom, DepthOfField, SMAA } from '@react-three/postprocessing'
import * as THREE from 'three'
import Env from './Env'
import Eyes from './Eyes'
import FaceStickers from './FaceStickers'
import Sparkles from './Sparkles'
import { FOCUS_POINTS } from '../data/focusPoints'
import { useStore } from '../store'

const MODEL_URL = `${import.meta.env.BASE_URL}models/me.glb`
useGLTF.preload(MODEL_URL)

// Number of timeline nodes (= résumé entries) and a few scroll constants.
// The camera is procedural: the model has no baked animation, so a stop list drives it.
const M = FOCUS_POINTS.length
const NODE_LINE = 0.3 // an entry locks to a node once its top reaches 30% of the viewport
const DWELL = 0.35 // scroll-to-index remap: pause while passing each node

// Vertical gradient background sphere (wrapping the camera); both end colors are adjustable
function GradientBackground() {
  // A narrow FOV only sees a band of the gradient; the steepness stretches that band into
  // a full transition
  const top = '#6f906f'
  const bottom = '#dbd3b5'
  const steep = 1.4

  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color() },
      uBottom: { value: new THREE.Color() },
      uSteep: { value: 1 },
    }),
    []
  )
  uniforms.uTop.value.set(top)
  uniforms.uBottom.value.set(bottom)
  uniforms.uSteep.value = steep

  return (
    <mesh scale={100}>
      <sphereGeometry args={[1, 32, 32]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={/* glsl */ `
          uniform vec3 uTop;
          uniform vec3 uBottom;
          uniform float uSteep;
          varying vec3 vDir;
          void main() {
            // stretched around the horizon (y=0) by the steepness so the full transition
            // is visible even at a narrow FOV
            float t = clamp(vDir.y * uSteep * 0.5 + 0.5, 0.0, 1.0);
            gl_FragColor = vec4(mix(uBottom, uTop, t), 1.0);
          }
        `}
      />
    </mesh>
  )
}

// All lights (HDRI environment + hemisphere + key/fill directional)
function Lights() {
  const c = {
    envIntensity: 0.85,
    hemiIntensity: 1.15,
    hemiSky: '#ffffff',
    hemiGround: '#404040',
    keyIntensity: 2.35,
    keyColor: '#ffd9c6',
    keyPos: [5, 8, 5] as [number, number, number],
    fillIntensity: 2.25,
    fillColor: '#9fc6ff',
    fillPos: [-5, 4, -4] as [number, number, number],
  }

  return (
    <>
      <Env
        intensity={c.envIntensity}
        rotationX={0}
        rotationY={0}
        rotationZ={0}
        asBackground={false}
        bgIntensity={0.4}
        bgBlur={0}
      />
      <hemisphereLight args={[c.hemiSky, c.hemiGround, c.hemiIntensity]} />
      <directionalLight
        position={c.keyPos}
        intensity={c.keyIntensity}
        color={c.keyColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={c.fillPos} intensity={c.fillIntensity} color={c.fillColor} />
    </>
  )
}

// One camera framing. Distances are multiples of the model's height, `look` is the
// height fraction the camera aims at, so the rig adapts to any model.
interface Stop {
  az: number // azimuth in degrees (0 = straight in front, + turns around the model)
  el: number // elevation in degrees above the horizon
  dist: number // camera distance, in model heights
  x: number // look-at sideways offset, as a fraction of model height (negative = subject right)
  look: number // look-at height, as a fraction of model height
  fov: number // vertical field of view
  bokeh: number // depth-of-field blur strength
  range: number // in-focus range in world units
}

// The hero is centred (the About copy sits over the chest); timeline stops push the subject
// to the left so the right-aligned résumé text never crosses the face.
const HERO_STOP: Stop = { az: 9, el: 2, dist: 2.0, x: -0.02, look: 0.63, fov: 30, bokeh: 1, range: 1.6 }
const WORKS_STOP: Stop = { az: -6, el: 4, dist: 2.4, x: 0.35, look: 0.7, fov: 30, bokeh: 5, range: 1.0 }

// Timeline stops derived from the entry count: a slow pan across the face, closer than the
// hero, so each résumé entry gets its own framing without any authored anchors.
const NODE_STOPS: Stop[] = FOCUS_POINTS.map((_, i) => {
  const t = M > 1 ? i / (M - 1) : 0.5
  return {
    az: 20 - 40 * t,
    el: 3 + 3 * Math.sin(t * Math.PI),
    dist: 2.3 + 0.12 * Math.sin(t * Math.PI),
    x: 0.42,
    look: 0.64 - 0.03 * t,
    fov: 30,
    bokeh: 1,
    range: 1.6,
  }
})

const STOPS: Stop[] = [HERO_STOP, ...NODE_STOPS, WORKS_STOP]

function lerpStop(out: Stop, a: Stop, b: Stop, t: number) {
  out.az = THREE.MathUtils.lerp(a.az, b.az, t)
  out.el = THREE.MathUtils.lerp(a.el, b.el, t)
  out.dist = THREE.MathUtils.lerp(a.dist, b.dist, t)
  out.x = THREE.MathUtils.lerp(a.x, b.x, t)
  out.look = THREE.MathUtils.lerp(a.look, b.look, t)
  out.fov = THREE.MathUtils.lerp(a.fov, b.fov, t)
  out.bokeh = THREE.MathUtils.lerp(a.bokeh, b.bokeh, t)
  out.range = THREE.MathUtils.lerp(a.range, b.range, t)
  return out
}

// The character model + the procedural scroll camera, auto focus and (if the model has
// meshes named *eye*) the eye-follows-cursor effect.
function Man2({
  focusRef,
  dofRef,
}: {
  focusRef: MutableRefObject<THREE.Vector3>
  dofRef: MutableRefObject<{ bokeh: number; range: number }>
}) {
  const cam = {
    damping: 0.1,
    parallax: 4,
    parallaxEase: 0.1,
    mobilePullback: 1.15,
    mobileTimelineShift: 0.1,
  }

  const eye = {
    enabled: true,
    gain: 3,
    maxYaw: 15,
    maxPitch: 8,
    invertX: false,
    invertY: false,
    smooth: 0.44,
  }

  const get = useThree((s) => s.get)
  const { scene } = useGLTF(MODEL_URL)

  // Clone the model, frame it from its bounding box (base on the ground plane, centred in
  // x/z) and pick up any eye meshes. Everything is name/bbox based, so swapping the glb
  // needs no scene edits.
  const { model, height, eyes } = useMemo(() => {
    const clone = scene.clone(true)
    const eyes: any[] = []
    clone.traverse((o: any) => {
      if (o.isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
      if (/eye/i.test(o.name)) {
        if (o.isMesh) {
          o.geometry.computeVertexNormals()
          const mats = Array.isArray(o.material) ? o.material : [o.material]
          mats.forEach((m: any) => {
            m.flatShading = false
            m.needsUpdate = true
          })
        }
        eyes.push({ obj: o, base: o.quaternion.clone(), x: o.position.x })
      }
    })
    // left/right from local x: leftmost eye sx=-1, rightmost sx=+1 (cross-eyed effect)
    if (eyes.length > 1) {
      const xs = eyes.map((e) => e.x)
      const mid = (Math.min(...xs) + Math.max(...xs)) / 2
      eyes.forEach((e) => (e.sx = e.x < mid ? -1 : 1))
    } else {
      eyes.forEach((e) => (e.sx = 0))
    }
    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    // Re-centre the model in x/z and put its base on y = 0
    clone.position.set(-center.x, -box.min.y, -center.z)
    return { model: clone, height: Math.max(size.y, 1e-3), eyes }
  }, [scene])

  // window-level mouse input (smouse holds the eased value)
  const mouse = useRef({ x: 0, y: 0 })
  const smouse = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  // Mobile / touch devices (no cursor to follow): disable eye tracking and keep the eyes
  // at their default orientation. Detection = coarse pointer or narrow viewport (≤640px,
  // matching the mobile style breakpoint).
  const isMobile = useRef(
    typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches === true || window.innerWidth <= 640)
  )

  // résumé anchor DOM elements (determine which segment is playing)
  const anchorEls = useRef<any>(null)
  // works gallery DOM element (determines the frame during entrance / horizontal travel)
  const galleryEl = useRef<any>(null)

  // Reused objects, to avoid per-frame allocation
  const pSmooth = useRef(-1)
  const stop = useRef<Stop>({ ...STOPS[0] })

  const tmpEuler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'))
  const tmpQuat = useRef(new THREE.Quaternion())
  const desiredQuat = useRef(new THREE.Quaternion())

  const head = useRef<any>(null)
  const body = useRef<any>(null)
  // Idle life: small, quick gaze shifts plus a breathing rise, so the bust never reads
  // as a frozen statue even when the pointer is still.
  const saccade = useRef({ yaw: 0, pitch: 0, nextYaw: 0, nextPitch: 0, at: 0 })
  const target = useRef(new THREE.Vector3(0, height * HERO_STOP.look, 0))
  const camPos = useRef(new THREE.Vector3())
  const paraEuler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'))
  const paraQuat = useRef(new THREE.Quaternion())
  const tmpVec = useRef(new THREE.Vector3())

  useFrame((state, dt) => {
    const a = 1 - Math.pow(cam.damping, dt)

    // 1) Continuous index s from the résumé anchors (document coordinates):
    //    top of page s≈-1, first entry centred s=0 … last entry s=M-1
    if (!anchorEls.current) {
      anchorEls.current = FOCUS_POINTS.map((n) => document.querySelector(`[data-point="${n}"]`))
    }
    const els = anchorEls.current
    // Node dwell: pause the scroll→index mapping near a node; only the rhythm changes,
    // the camera stays a continuous function of s.
    const d = THREE.MathUtils.clamp(DWELL, 0, 0.49)
    const dwell = (t: number) => {
      if (d <= 0) return t
      if (t < d) return 0
      if (t > 1 - d) return 1
      return THREE.MathUtils.smoothstep((t - d) / (1 - 2 * d), 0, 1)
    }
    let sTarget = -1
    if (els && els.length === M && els.every(Boolean)) {
      // the reference line sits at NODE_LINE of the viewport; anchors use the entry top
      // (text position, excluding the large bottom padding)
      const refLine = window.scrollY + window.innerHeight * NODE_LINE
      const tops = els.map((el: any) => el.getBoundingClientRect().top + window.scrollY)
      if (refLine <= tops[0]) {
        // hero → first entry: s=-1 at scrollY=0, s=0 when the first entry reaches the line
        const heroScroll = Math.max(1, tops[0] - window.innerHeight * NODE_LINE)
        sTarget = -1 + dwell(THREE.MathUtils.clamp(window.scrollY / heroScroll, 0, 1))
      } else if (refLine >= tops[M - 1]) {
        sTarget = M - 1
      } else {
        for (let i = 0; i < M - 1; i++) {
          if (refLine <= tops[i + 1]) {
            const t = (refLine - tops[i]) / Math.max(1, tops[i + 1] - tops[i])
            sTarget = i + dwell(t)
            break
          }
        }
      }
    } else {
      sTarget = THREE.MathUtils.clamp(pSmooth.current, -1, M - 1)
    }

    // 2) Works section: the gallery screen slides up over the last stop (45% of the
    //    remaining travel), then the first section travels in horizontally. p runs from
    //    -1 (hero) to M (works stop), one unit per stop.
    let pTarget = sTarget
    if (!galleryEl.current) galleryEl.current = document.querySelector('.wk-gallery')
    if (galleryEl.current) {
      const ih = window.innerHeight
      const rectTop = galleryEl.current.getBoundingClientRect().top
      if (rectTop < ih) {
        if (rectTop > 0) {
          const pA = THREE.MathUtils.clamp(1 - rectTop / ih, 0, 1)
          pTarget = M - 1 + 0.45 * pA
        } else {
          // pinned: one full screen of vertical scroll = one screen of horizontal travel
          const pB = THREE.MathUtils.clamp(-rectTop / Math.max(1, window.innerWidth), 0, 1)
          pTarget = M - 1 + 0.45 + 0.55 * pB
        }
      }
    }

    // Ease, but track the pinned works entrance directly so it can't lag the scroll
    const smoothOff = THREE.MathUtils.smoothstep(pTarget, M - 1, M - 0.55)
    const aEff = THREE.MathUtils.lerp(a, 1, smoothOff)
    pSmooth.current += (pTarget - pSmooth.current) * aEff
    const p = THREE.MathUtils.clamp(pSmooth.current, -1, M)

    // 3) Interpolate the camera framing for p and place the camera on a sphere around the
    //    look-at point. smoothstep makes the camera settle near each stop.
    const idx = Math.min(Math.floor(p + 1), STOPS.length - 2)
    const f = THREE.MathUtils.clamp(p + 1 - idx, 0, 1)
    const st = lerpStop(stop.current, STOPS[idx], STOPS[idx + 1], THREE.MathUtils.smoothstep(f, 0, 1))

    target.current.set(st.x * height, height * st.look, 0)
    const radius = height * st.dist
    const phi = THREE.MathUtils.degToRad(90 - st.el)
    const theta = THREE.MathUtils.degToRad(st.az)
    camPos.current.setFromSphericalCoords(radius, phi, theta).add(target.current)

    const camera: any = get().camera
    if (camera.isPerspectiveCamera) {
      camera.position.copy(camPos.current)
      camera.up.set(0, 1, 0)
      camera.lookAt(target.current)

      // Orbital mouse parallax around the look-at point: the subject stays put and the
      // surroundings slide, so the framing never drifts off the face.
      const me = 1 - Math.pow(cam.parallaxEase, dt)
      smouse.current.x += (mouse.current.x - smouse.current.x) * me
      smouse.current.y += (mouse.current.y - smouse.current.y) * me
      const ax = THREE.MathUtils.degToRad(cam.parallax)
      paraEuler.current.set(-smouse.current.y * ax, -smouse.current.x * ax, 0)
      paraQuat.current.setFromEuler(paraEuler.current)
      tmpVec.current.copy(camera.position).sub(target.current).applyQuaternion(paraQuat.current)
      camera.position.copy(tmpVec.current).add(target.current)
      camera.quaternion.multiplyQuaternions(paraQuat.current, camera.quaternion)

      // On mobile pull the camera back along look-at→camera: the subject gets smaller and
      // leaves more negative space for the full-width copy.
      if (isMobile.current) {
        camera.position.sub(target.current).multiplyScalar(cam.mobilePullback).add(target.current)
        // ...and shift it left during the timeline phase so the bust clears the text
        if (cam.mobileTimelineShift !== 0) {
          const tlWeight = THREE.MathUtils.smoothstep(p, -0.8, 0.3) * (1 - smoothOff)
          if (tlWeight > 0) {
            const dist = camera.position.distanceTo(target.current)
            camera.translateX(-dist * cam.mobileTimelineShift * tlWeight)
          }
        }
      }

      if (Math.abs(camera.fov - st.fov) > 1e-3) {
        camera.fov = st.fov
        camera.updateProjectionMatrix()
      }
    }

    // 4) Auto focus + depth of field for the current stop
    focusRef.current.copy(target.current)
    dofRef.current.bokeh = st.bokeh
    dofRef.current.range = st.range

    // 5) The bust follows the cursor. The model is a single static mesh with no separate
    //    eye meshes, so instead of rotating eyeballs we lean the whole head toward the
    //    pointer. On top of that the head keeps a slow idle sway, micro-saccades (quick
    //    small gaze jumps) and a breathing rise, and a hovered sticker pulls the gaze.
    const now = state.clock.elapsedTime
    if (head.current) {
      const s = saccade.current
      if (now > s.at) {
        s.at = now + 0.9 + Math.random() * 2.6
        s.nextYaw = (Math.random() - 0.5) * 0.05
        s.nextPitch = (Math.random() - 0.5) * 0.03
      }
      // saccades snap in about a tenth of a second, then hold
      const snap = 1 - Math.pow(0.0004, dt)
      s.yaw += (s.nextYaw - s.yaw) * snap
      s.pitch += (s.nextPitch - s.pitch) * snap

      let yawTarget = mouse.current.x * 0.07 + s.yaw + Math.sin(now * 0.31) * 0.008
      let pitchTarget = -mouse.current.y * 0.038 + s.pitch + Math.cos(now * 0.23) * 0.006

      // A sticker being hovered takes most of the attention: the character looks at it
      // (gaze arrives as viewport-normalised coordinates from the UI layer).
      const gaze = useStore.getState().gaze
      if (gaze) {
        yawTarget = yawTarget * 0.3 + gaze.x * 0.16
        pitchTarget = pitchTarget * 0.3 - gaze.y * 0.1
      }

      const lean = 1 - Math.pow(0.88, dt)
      head.current.rotation.y += (yawTarget - head.current.rotation.y) * lean
      head.current.rotation.x += (pitchTarget - head.current.rotation.x) * lean
    }

    // Breathing: the bust rises a few millimetres and settles, with a slow weight shift
    if (body.current) {
      const breath = Math.sin(now * 1.05) * 0.5 + 0.5
      body.current.scale.set(1, 1 + breath * 0.004, 1)
      body.current.position.x = Math.sin(now * 0.47) * 0.0015
    }
    if (!eye.enabled || eyes.length === 0 || isMobile.current) return
    const sx = eye.invertX ? -1 : 1
    const sy = eye.invertY ? -1 : 1

    let ax = 0
    let ay = 0
    for (const e of eyes) {
      e.obj.getWorldPosition(tmpVec.current).project(camera)
      ax += tmpVec.current.x
      ay += tmpVec.current.y
    }
    ax /= eyes.length
    ay /= eyes.length

    const mx = mouse.current.x - ax
    const my = mouse.current.y - ay
    const yaw = sx * mx * THREE.MathUtils.degToRad(eye.maxYaw) * eye.gain
    const pitch = sy * -my * THREE.MathUtils.degToRad(eye.maxPitch) * eye.gain

    for (const e of eyes) {
      tmpEuler.current.set(pitch, yaw, 0)
      tmpQuat.current.setFromEuler(tmpEuler.current)
      desiredQuat.current.copy(tmpQuat.current).multiply(e.base)
      e.obj.quaternion.slerp(desiredQuat.current, eye.smooth)
    }
  })

  // The head pivots around the neck, not the base, so a cursor lean turns the head
  // instead of sliding the whole bust sideways.
  return (
    <>
      <Sparkles height={height} />
      <group ref={head} position={[0, height * 0.32, 0]}>
        <group ref={body} position={[0, -height * 0.32, 0]}>
          <primitive object={model} />
          <Eyes />
          <FaceStickers model={model} />
        </group>
      </group>
    </>
  )
}

// Post-processing: DepthOfField → Bloom → SMAA. The DoF focus follows focusRef every
// frame and the bokeh/in-focus range come from the current camera stop.
function Post2({
  focusRef,
  dofRef,
}: {
  focusRef: MutableRefObject<THREE.Vector3>
  dofRef: MutableRefObject<{ bokeh: number; range: number }>
}) {
  const post = {
    bloomIntensity: 0.6,
    bloomThreshold: 0.82,
  }

  const dofEffect = useRef<any>(null)
  useFrame(() => {
    const e = dofEffect.current
    if (!e) return
    if (e.target && focusRef) e.target.copy(focusRef.current)
    e.bokehScale = dofRef.current.bokeh
    if (e.cocMaterial) e.cocMaterial.focusRange = Math.max(1e-4, dofRef.current.range)
  })

  return (
    <EffectComposer multisampling={0} stencilBuffer={false} depthBuffer>
      <DepthOfField
        ref={dofEffect}
        target={[0, 1.3, 0]}
        worldFocusRange={0.5}
        bokehScale={7}
        height={480}
      />
      <Bloom
        mipmapBlur
        intensity={post.bloomIntensity}
        luminanceThreshold={post.bloomThreshold}
        luminanceSmoothing={0.3}
      />
      <SMAA />
    </EffectComposer>
  )
}

// Scene root: the model + the procedural scroll camera
export default function Scene() {
  const focusRef = useRef(new THREE.Vector3(0, 1.3, 0))
  const dofRef = useRef({ bokeh: 7, range: 0.5 })
  return (
    <>
      <GradientBackground />

      <Suspense fallback={null}>
        <Lights />
        <Man2 focusRef={focusRef} dofRef={dofRef} />
      </Suspense>

      <Post2 focusRef={focusRef} dofRef={dofRef} />
    </>
  )
}
