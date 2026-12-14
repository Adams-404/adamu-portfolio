import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { EYE_ANCHORS, FACE_RADIUS, type EyeAnchor } from '../data/faceAnchors'

// The scan has no separate eye meshes, so a lid cannot rotate. Instead each eye gets a
// small patch bowed around the face, and a shader sweeps a skin-coloured curtain down
// over it: the leading edge carries a lash line and the patch feathers into the skin, so
// the patch itself is invisible while open.
const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform float uClose;
  uniform vec3 uTint;
  uniform vec3 uLash;
  varying vec2 vUv;

  void main() {
    // vUv.y runs 0 at the top of the patch to 1 at the bottom
    float y = vUv.y;

    // The lid edge drops as uClose rises, with a shallow curve so it reads as a lid
    // rather than a shutter.
    float curve = sin(vUv.x * 3.14159) * 0.06 * uClose;
    float edge = uClose - curve;

    float aa = 0.03;
    float lid = 1.0 - smoothstep(edge - aa, edge + aa, y);

    // Feather only at the patch border: the middle must stay fully opaque when shut,
    // otherwise a rim of sclera survives the blink.
    float fx = smoothstep(0.5, 0.38, abs(vUv.x - 0.5));
    float fy = smoothstep(0.5, 0.40, abs(vUv.y - 0.5));
    lid *= fx * fy;

    // Lash line on the leading edge, plus a soft crease shadow higher up the lid
    float lash = smoothstep(edge - 0.34, edge - 0.02, y) * lid;
    float crease = smoothstep(0.12, 0.95, y);

    vec3 col = uTint * mix(0.86, 1.06, crease);
    col = mix(col, uLash, lash * 0.9);

    // The lid casts a soft shadow on the eyeball just under its leading edge: that
    // contact shadow is what makes the sweep read as a lid instead of a shade.
    float sh = (1.0 - lid) * (1.0 - smoothstep(edge + 0.03, edge + 0.26, y)) * fx * fy;
    col = mix(col, uLash * 0.6, sh * 0.5);

    gl_FragColor = vec4(col, max(lid, sh * 0.5));
  }
`

// One blink: fast close, brief hold, slower open. Returns 0 (open) to 1 (shut).
function blinkAt(t: number) {
  const CLOSE = 0.07
  const HOLD = 0.03
  const OPEN = 0.13
  if (t < 0) return 0
  if (t < CLOSE) {
    const k = t / CLOSE
    return 1 - (1 - k) * (1 - k) // ease-out: lids accelerate into the eye
  }
  if (t < CLOSE + HOLD) return 1
  if (t < CLOSE + HOLD + OPEN) {
    const k = (t - CLOSE - HOLD) / OPEN
    return 1 - (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)
  }
  return 0
}

const randomGap = () => 2.6 + Math.random() * 4.4

export default function Eyes({ anchors = EYE_ANCHORS }: { anchors?: EyeAnchor[] }) {
  // Geometries and materials are built once: the patches never change shape, only the
  // uClose uniform moves.
  const rig = useMemo(
    () =>
      anchors.map((a) => {
        const geo = new THREE.PlaneGeometry(a.size[0], a.size[1], 12, 8)
        // Bow the patch back at the edges so it hugs the face at every camera angle
        const pos = geo.attributes.position as THREE.BufferAttribute
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i)
          const y = pos.getY(i)
          const r = Math.min(Math.sqrt(x * x + y * y), FACE_RADIUS * 0.98)
          pos.setZ(i, -(FACE_RADIUS - Math.sqrt(FACE_RADIUS * FACE_RADIUS - r * r)))
        }
        pos.needsUpdate = true
        geo.computeVertexNormals()

        const mat = new THREE.ShaderMaterial({
          uniforms: {
            uClose: { value: 0 },
            uTint: { value: new THREE.Color(a.tint) },
            uLash: { value: new THREE.Color('#241512') },
          },
          vertexShader,
          fragmentShader,
          transparent: true,
          depthWrite: false,
        })
        return { anchor: a, geo, mat }
      }),
    [anchors]
  )

  // Release the patch geometry/material if the scene ever unmounts
  useEffect(
    () => () => {
      for (const r of rig) {
        r.geo.dispose()
        r.mat.dispose()
      }
    },
    [rig]
  )

  const blink = useRef({ t: 1, gap: 2.2, second: -1 })
  const reduced = useRef(
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
  // Dev tuning hook, same idea as window.__store: __eyeClose(1) holds the lids shut
  const forced = useRef<number | null>(null)
  if (import.meta.env.DEV) {
    ;(window as any).__eyeClose = (v: number | null) => {
      forced.current = v
    }
  }

  useFrame((_, dt) => {
    if (forced.current !== null) {
      for (const r of rig) r.mat.uniforms.uClose.value = forced.current * r.anchor.gain
      return
    }
    if (reduced.current) return
    const b = blink.current
    b.t += Math.min(dt, 0.1)

    if (b.t > b.gap + 0.4) {
      b.t = 0
      b.gap = randomGap()
      // Every so often the character blinks twice in quick succession
      b.second = Math.random() < 0.24 ? 0.3 : -1
    }

    const v = Math.max(blinkAt(b.t), b.second > 0 ? blinkAt(b.t - b.second) : 0)
    for (const r of rig) r.mat.uniforms.uClose.value = v * r.anchor.gain
  })

  return (
    <group>
      {rig.map((r) => (
        <mesh
          key={r.anchor.id}
          geometry={r.geo}
          material={r.mat}
          position={r.anchor.position}
          renderOrder={2}
        />
      ))}
    </group>
  )
}
