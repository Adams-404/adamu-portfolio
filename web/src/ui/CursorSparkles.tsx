import { useEffect, useRef } from 'react'

// A short trail of sparks under the pointer on the hero. Kept out of React state on
// purpose: each spark is a single element animated with the Web Animations API and
// removed on finish, so dragging the mouse costs no renders.
export default function CursorSparkles() {
  const layer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = layer.current
    if (!el) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    let lastAt = 0
    let lx = 0
    let ly = 0

    const onMove = (e: PointerEvent) => {
      // The trail belongs to the hero: stop once the résumé is in view
      if (window.scrollY > window.innerHeight * 0.8) return
      if (e.pointerType !== 'mouse') return
      const now = performance.now()
      if (now - lastAt < 60) return
      const dx = e.clientX - lx
      const dy = e.clientY - ly
      if (dx * dx + dy * dy < 484) return // only every ~22px
      if (el.childElementCount > 36) return
      lastAt = now
      lx = e.clientX
      ly = e.clientY
      spark(el, e.clientX, e.clientY)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return <div ref={layer} className="sparkle-layer" aria-hidden="true" />
}

function spark(layer: HTMLDivElement, x: number, y: number) {
  const size = 5 + Math.random() * 7
  const s = document.createElement('span')
  s.className = 'sparkle'
  s.style.width = `${size}px`
  s.style.height = `${size}px`
  s.style.left = `${x}px`
  s.style.top = `${y}px`
  s.style.opacity = '0'
  layer.appendChild(s)

  const driftX = (Math.random() - 0.5) * 52
  const driftY = -26 - Math.random() * 54
  const spin = (Math.random() - 0.5) * 140

  const anim = s.animate(
    [
      { transform: 'translate(-50%, -50%) scale(0.2) rotate(0deg)', opacity: 0 },
      {
        transform: `translate(-50%, -50%) scale(1) rotate(${spin * 0.25}deg)`,
        opacity: 0.9,
        offset: 0.16,
      },
      {
        transform: `translate(calc(-50% + ${driftX}px), calc(-50% + ${driftY}px)) scale(0.15) rotate(${spin}deg)`,
        opacity: 0,
      },
    ],
    { duration: 720 + Math.random() * 420, easing: 'cubic-bezier(0.22, 0.7, 0.3, 1)' }
  )
  anim.onfinish = () => s.remove()
  anim.oncancel = () => s.remove()
}
