// Camera stops for the timeline, in the same order as the résumé entries (Resume.tsx).
//
// The 3D model is a single static mesh with no baked camera animation, so the camera is
// driven procedurally: this list is the single source of truth for how many timeline
// stops exist, and Scene.tsx interpolates a framing between them as you scroll.
//
// Stop 0 is the hero (top of the page); stop k (1-based) is the k-th résumé entry; the
// works-section framing is appended automatically by Scene.tsx.
//
// Adding or removing an entry means changing this list and Resume.tsx's entries together;
// node count, camera stops and depth-of-field blending are all derived from it.
export const FOCUS_POINTS = ['focus-1', 'focus-2', 'focus-3', 'focus-4'] as const

// Legacy: frames per node in the original baked-camera convention. The procedural camera
// no longer uses frames, but the constant is kept so scroll timing/documentation that
// references it stays valid.
export const FRAMES_PER_NODE = 50
