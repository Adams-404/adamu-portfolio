import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js'
import { FACE_STICKERS, type FaceStickerSpec } from '../data/faceStickers'
import { createDieCutStickerTexture } from './stickerTextures'

interface ProjectedSticker {
  id: string
  geometry: THREE.BufferGeometry
  material: THREE.MeshPhysicalMaterial
  texture: THREE.CanvasTexture
}

/**
 * Finds the primary mesh inside the cloned avatar group.
 */
function findPrimaryMesh(root: THREE.Object3D): THREE.Mesh | null {
  let found: THREE.Mesh | null = null
  root.traverse((obj) => {
    if (!found && (obj as THREE.Mesh).isMesh) {
      found = obj as THREE.Mesh
    }
  })
  return found
}

/**
 * Projects a single die-cut sticker onto the avatar mesh using raycasting + DecalGeometry,
 * in the avatar's base `body`-local coordinate space so it moves seamlessly with head motion.
 */
function buildProjectedSticker(
  mesh: THREE.Mesh,
  spec: FaceStickerSpec,
  raycaster: THREE.Raycaster
): ProjectedSticker | null {
  const target = new THREE.Vector3(...spec.target)
  const az = THREE.MathUtils.degToRad(spec.rayAz)
  const el = THREE.MathUtils.degToRad(spec.rayEl)

  // Ray originates 0.9 units outside the face along (az, el) and shoots straight at `target`
  const rayDirOut = new THREE.Vector3(
    Math.sin(az) * Math.cos(el),
    Math.sin(el),
    Math.cos(az) * Math.cos(el)
  ).normalize()
  const origin = target.clone().addScaledVector(rayDirOut, 0.9)
  const dir = rayDirOut.clone().negate()

  raycaster.set(origin, dir)
  const hits = raycaster.intersectObject(mesh, false)
  if (hits.length === 0) return null

  const hit = hits[0]
  const hitPoint = hit.point.clone()

  // Compute the outward surface normal in the same space as mesh.matrixWorld
  const normal = hit.face
    ? hit.face.normal
        .clone()
        .applyMatrix3(new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld))
        .normalize()
    : rayDirOut.clone()

  // Blend slightly with the incoming ray normal so decals on curved cheeks never pinch
  normal.lerp(rayDirOut, 0.25).normalize()

  // Orient the decal projector: +Z along outward normal, +Y upright, then artistic Z-tilt
  const helper = new THREE.Object3D()
  helper.position.copy(hitPoint)
  helper.up.set(0, 1, 0)
  helper.lookAt(hitPoint.clone().add(normal))
  helper.rotateZ(THREE.MathUtils.degToRad(spec.tilt))
  helper.updateMatrix()

  const size = new THREE.Vector3(spec.size[0], spec.size[1], 0.085)
  const geometry = new DecalGeometry(mesh, hitPoint, helper.rotation, size)

  // Push vertices 1.3 mm outward along their normals so the vinyl sticker sits cleanly
  // proud of the skin mesh with zero z-fighting under DoF or shadows
  const posAttr = geometry.attributes.position as THREE.BufferAttribute
  const normAttr = geometry.attributes.normal as THREE.BufferAttribute
  if (posAttr && normAttr) {
    const LIFT = 0.0014
    for (let i = 0; i < posAttr.count; i++) {
      posAttr.setXYZ(
        i,
        posAttr.getX(i) + normAttr.getX(i) * LIFT,
        posAttr.getY(i) + normAttr.getY(i) * LIFT,
        posAttr.getZ(i) + normAttr.getZ(i) * LIFT
      )
    }
    posAttr.needsUpdate = true
  }

  const texture = createDieCutStickerTexture(spec.id)
  const material = new THREE.MeshPhysicalMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.04,
    roughness: 0.32,
    metalness: 0.02,
    clearcoat: 0.5,
    clearcoatRoughness: 0.22,
    depthWrite: true,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  })

  return {
    id: spec.id,
    geometry,
    material,
    texture,
  }
}

export default function FaceStickers({
  model,
  stickers = FACE_STICKERS,
}: {
  model: THREE.Object3D
  stickers?: FaceStickerSpec[]
}) {
  const projected = useMemo(() => {
    const mesh = findPrimaryMesh(model)
    if (!mesh) return []

    // Compute matrices in model's own base space (detached from any runtime parent motion)
    const prevParent = model.parent
    model.parent = null
    model.updateMatrixWorld(true)

    const raycaster = new THREE.Raycaster()
    const list: ProjectedSticker[] = []
    for (const spec of stickers) {
      const item = buildProjectedSticker(mesh, spec, raycaster)
      if (item) list.push(item)
    }

    model.parent = prevParent
    model.updateMatrixWorld(true)
    return list
  }, [model, stickers])

  useEffect(
    () => () => {
      for (const s of projected) {
        s.geometry.dispose()
        s.material.dispose()
        s.texture.dispose()
      }
    },
    [projected]
  )

  return (
    <group name="face-stickers">
      {projected.map((s) => (
        <mesh
          key={s.id}
          geometry={s.geometry}
          material={s.material}
          receiveShadow
          renderOrder={3}
        />
      ))}
    </group>
  )
}
