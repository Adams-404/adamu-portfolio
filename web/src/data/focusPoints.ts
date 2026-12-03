// Timeline focus anchors: the names of the `focus-*` empties inside the glb, in the same
// order as the résumé entries (Resume.tsx).
// This is the single source of truth for “résumé entry count / camera stops” — both
// Scene.tsx and Resume.tsx read it. When adding or removing entries, change only this
// list plus Résumé's entries; everything else (node count M, frame ranges) is derived
// automatically by Scene.tsx.
//
// Frame convention for the camera animation (the CameraAction clip in the glb):
//   frame 0        → hero shot (hero anchor: `focus-start` or `focus-0`; both names work)
//   frame 50·k     → the k-th timeline node (k = 1…M, matching FOCUS_POINTS[k-1])
//   last frame     → works-section shot (`focus-works`; if absent the last timeline node is reused)
// Each node is FRAMES_PER_NODE frames apart; the stretch from the last node to the works
// shot is the “works” segment, length = camera clip total frames − 50·M, and can be any
// length (the current me.glb uses 100 frames of entrance + horizontal travel).
//
// Both naming schemes are supported: this repo's glb uses meaningful slugs (below), while
// a one-click intro3d export uses uniform numbering `focus-0` (hero) + `focus-1…M`
// (timeline); in that case swap the list below for ['focus-1','focus-2',…].
// ⚠️ The names must match the timeline focus empties in the glb one-to-one, and the count
// must equal Resume.tsx's entry count.
// The hero anchor focus-0 (or the old name focus-start) + the works anchor focus-works are
// detected automatically by Scene.tsx and are not listed here.
// Currently a 5-node glb with uniform naming (focus-1…5). When changing the entry count,
// add/remove entries here and in Resume.tsx together.
export const FOCUS_POINTS = ['focus-1', 'focus-2', 'focus-3', 'focus-4', 'focus-5'] as const

// Frames each timeline node occupies in the camera animation (node k lands on frame k·FRAMES_PER_NODE).
export const FRAMES_PER_NODE = 50
