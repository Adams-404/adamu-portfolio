import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Slow dust motes drifting around the bust: they catch the bloom pass and give the
// otherwise empty stage a bit of air. Positions are in model space so the cloud keeps
// its scale if the model is swapped.
const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uHeight;
  attribute float aSeed;
  attribute float aSize;
  varying float vAlpha;

  void main() {
    vec3 p = position;

    // rise, wrap around, and wander so no two motes follow the same path
    float rise = mod(p.y + uTime * (0.018 + 0.022 * aSeed), uHeight + 0.3);
    p.y = rise - 0.12;
    p.x += sin(uTime * 0.22 + aSeed * 6.283) * 0.035;
    p.z += cos(uTime * 0.17 + aSeed * 4.71) * 0.05;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * (1.6 / max(0.2, -mv.z));

    float twinkle = 0.45 + 0.55 * sin(uTime * (0.9 + aSeed * 1.6) + aSeed * 11.0);
    // fade at the bottom and top of the column so motes never pop in or out
    vAlpha = twinkle * smoothstep(0.0, 0.25, rise) * (1.0 - smoothstep(uHeight, uHeight + 0.25, rise));
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    // soft round mote with a bright core
    float a = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(uColor * (1.0 + 0.8 * vAlpha), a * vAlpha * uOpacity);
  }
`

export default function Sparkles({ height, count = 90 }: { height: number; count?: number }) {
  const material = useRef<THREE.ShaderMaterial>(null)

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    const size = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      // a loose ring around the figure, with a few motes in front of it
      const a = Math.random() * Math.PI * 2
      const r = 0.22 + Math.pow(Math.random(), 0.7) * 0.45
      pos[i * 3] = Math.cos(a) * r
      pos[i * 3 + 1] = Math.random() * (height + 0.35)
      pos[i * 3 + 2] = Math.sin(a) * r * 0.7 + 0.12
      seed[i] = Math.random()
      size[i] = 1.4 + Math.random() * 2.0
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    return geo
  }, [count, height])

  useFrame((state) => {
    const m = material.current
    if (m) m.uniforms.uTime.value = state.clock.elapsedTime
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uHeight: { value: height + 0.35 },
          uColor: { value: new THREE.Color('#ffe3bd') },
          uOpacity: { value: 0.62 },
        }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
