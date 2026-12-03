import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'

// Full-screen loading mask: reads three's LoadingManager progress (useProgress) and,
// once everything (models/textures) has loaded (progress reached 100), fades out and
// unmounts so the scene is ready on entry.
// Pure dynamic UI: a spinning ring that fills with real progress, no text.
// Fade-out/unmount use CSS transitions + setTimeout (no rAF dependency, reliable in
// background tabs and off-screen).
export default function LoadingScreen() {
  const { progress } = useProgress()
  // reached: whether progress ever hit 100% (one-way false→true, avoiding jitter from
  // assets registering in batches)
  const [reached, setReached] = useState(false)
  const [hiding, setHiding] = useState(false) // has started fading out
  const [removed, setRemoved] = useState(false) // fully unmounted
  // Track the peak progress so the ring doesn't shrink as assets register in batches
  const peak = useRef(0)
  peak.current = Math.max(peak.current, Math.min(Math.max(progress, 0), 100))

  useEffect(() => {
    if (progress >= 100) setReached(true)
  }, [progress])

  // After reaching 100%: hold briefly → fade out → unmount (one-shot, locked against
  // later progress changes)
  useEffect(() => {
    if (!reached) return
    const t1 = setTimeout(() => setHiding(true), 400)
    const t2 = setTimeout(() => setRemoved(true), 1100)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [reached])

  if (removed) return null

  const R = 34
  const C = 2 * Math.PI * R
  const offset = C * (1 - peak.current / 100)

  return (
    <div className={`loading-screen${hiding ? ' is-hidden' : ''}`} aria-hidden="true">
      <div className="loading-ring">
        <svg viewBox="0 0 80 80">
          <circle className="lr-track" cx="40" cy="40" r={R} />
          <circle
            className="lr-arc"
            cx="40"
            cy="40"
            r={R}
            style={{ strokeDasharray: C, strokeDashoffset: offset }}
          />
        </svg>
      </div>
    </div>
  )
}
