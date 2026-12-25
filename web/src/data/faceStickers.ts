// Die-cut vinyl stickers projected directly onto the 3D avatar's face mesh (me.glb).
//
// Each sticker is placed by raycasting from a point outside the face toward `target`
// (in model space: height ~0.85, base on y = 0, facing +Z, eyes at y ≈ 0.547).
// Because DecalGeometry projects onto the actual mesh triangles at the hit point, every
// sticker conforms smoothly to the contours of the forehead, cheeks, and temples.

export type FaceStickerId = 'github' | 'gcp' | 'aws' | 'linux' | 'dna' | 'ncbi' | 'blast'

export interface FaceStickerSpec {
  id: FaceStickerId
  label: string
  /** Target point near the face surface in model space (x, y, z) */
  target: [number, number, number]
  /** Azimuth (deg) of the incoming ray around +Z (negative = viewer's left, positive = viewer's right) */
  rayAz: number
  /** Elevation (deg) of the incoming ray */
  rayEl: number
  /** Decal width and height in model units (model height is ~0.85) */
  size: [number, number]
  /** Artistic tilt in degrees around the surface normal */
  tilt: number
}

// Anatomical reference from faceAnchors.ts & visual inspection:
//   Left eye (viewer's left):  [-0.0882, 0.5470, 0.2345]
//   Right eye (viewer's right): [ 0.0690, 0.5470, 0.2345]
//   Glasses frames span y ≈ 0.495..0.585; forehead spans y ≈ 0.605..0.695.
//
// All 7 stickers are placed with clean clearance from the glasses, eyebrows, nose,
// mouth, and jaw edge so every die-cut badge reads sharply from hero and scroll angles.
export const FACE_STICKERS: FaceStickerSpec[] = [
  {
    id: 'gcp',
    label: 'Google Cloud',
    target: [-0.084, 0.634, 0.16],
    rayAz: -12,
    rayEl: 8,
    size: [0.060, 0.060],
    tilt: -11,
  },
  {
    id: 'linux',
    label: 'Linux',
    target: [-0.004, 0.654, 0.16],
    rayAz: 0,
    rayEl: 10,
    size: [0.056, 0.056],
    tilt: 5,
  },
  {
    id: 'ncbi',
    label: 'NCBI',
    target: [0.076, 0.634, 0.16],
    rayAz: 14,
    rayEl: 8,
    size: [0.064, 0.064],
    tilt: 9,
  },
  {
    id: 'dna',
    label: 'DNA',
    target: [-0.088, 0.456, 0.16],
    rayAz: -16,
    rayEl: -2,
    size: [0.058, 0.058],
    tilt: -16,
  },
  {
    id: 'github',
    label: 'GitHub',
    target: [0.082, 0.458, 0.16],
    rayAz: 18,
    rayEl: -2,
    size: [0.056, 0.056],
    tilt: 12,
  },
  {
    id: 'aws',
    label: 'AWS',
    target: [-0.088, 0.414, 0.16],
    rayAz: -20,
    rayEl: -5,
    size: [0.054, 0.054],
    tilt: 8,
  },
  {
    id: 'blast',
    label: 'BLAST',
    target: [0.088, 0.414, 0.16],
    rayAz: 20,
    rayEl: -5,
    size: [0.056, 0.056],
    tilt: -9,
  },
]
