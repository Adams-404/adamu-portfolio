// Where the character's eyes sit in model space.
//
// The glb is a single static scan: there is no eye geometry to rotate, the eyes are
// painted into the base colour texture. These anchors place the procedural lid patches
// that blink (see scene/Eyes.tsx). Coordinates are in the model's own space (height
// 0.85, base on y = 0, facing +Z) and were measured by raycasting the glb from a
// head-on camera with the same recentring Scene.tsx applies:
//
//   x, y  centre of the visible eye opening
//   z     the lid patch sits a couple of millimetres proud of the face surface
//   size  width/height of the patch (just larger than the opening)
//   tint  socket colour, sampled from a render around each eye, so the swept lid
//         blends into the skin instead of reading as a band
//   gain  1 = closes fully, < 1 leaves a sliver of iris, as a real lid does
export interface EyeAnchor {
  id: 'left' | 'right'
  position: [number, number, number]
  size: [number, number]
  tint: string
  gain: number
}

export const EYE_ANCHORS: EyeAnchor[] = [
  {
    id: 'left',
    position: [-0.0882, 0.5470, 0.2345],
    size: [0.075, 0.038],
    tint: '#634a49',
    gain: 1,
  },
  {
    id: 'right',
    position: [0.069, 0.5470, 0.2345],
    size: [0.071, 0.038],
    tint: '#5e464a',
    gain: 1,
  },
]

// Radius used to bow the lid patch around the face, so it follows the head instead of
// cutting into it when the camera swings to the timeline stops.
export const FACE_RADIUS = 0.12
