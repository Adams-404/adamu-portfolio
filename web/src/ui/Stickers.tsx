import { useCallback, useState } from 'react'
import { motion, type MotionValue } from 'framer-motion'
import { useStore } from '../store'

interface Sticker {
  id: string
  label: string
  note: string
  accent: string
  rotate: number
  pos: { left?: string; right?: string; top?: string; bottom?: string }
}

// Short notes only: these are meant to read like things stuck onto the page, not copy
// blocks. English, no em dashes, and nothing that repeats the About paragraph word for
// word.
const STICKERS: Sticker[] = [
  {
    id: 'bio',
    label: 'biology x code',
    note: 'B.Sc. Biological Science and Computer Science, self-taught in CS alongside it.',
    accent: '#ffcf9e',
    rotate: -8,
    pos: { left: '3%', top: '26%' },
  },
  {
    id: 'bias',
    label: 'BIAS',
    note: 'Basira Institute for Advanced Science: labs, studio and AI.',
    accent: '#a9d4ff',
    rotate: 7,
    pos: { right: '3%', top: '29%' },
  },
  {
    id: 'evergreeners',
    label: 'ships weekly',
    note: 'Evergreeners, an accountability community for developers who want steady progress.',
    accent: '#b7e7c2',
    rotate: -5,
    pos: { right: '4%', bottom: '27%' },
  },
  {
    id: 'gombe',
    label: 'Gombe, NG',
    note: 'Building software and computational tools from Gombe, Nigeria.',
    accent: '#ffbdb0',
    rotate: 6,
    pos: { left: '4%', bottom: '30%' },
  },
]

function StickerCard({ sticker }: { sticker: Sticker }) {
  const setGaze = useStore((s) => s.setGaze)
  const [open, setOpen] = useState(false)

  // Point the character at the sticker: its centre in viewport-normalised (-1..1) space,
  // the same space the scene reads the pointer in.
  const point = useCallback(
    (el: HTMLElement) => {
      const r = el.getBoundingClientRect()
      setGaze({
        x: ((r.left + r.width / 2) / window.innerWidth) * 2 - 1,
        y: -(((r.top + r.height / 2) / window.innerHeight) * 2 - 1),
      })
    },
    [setGaze]
  )

  return (
    <button
      type="button"
      className={`sticker${open ? ' is-open' : ''}`}
      style={
        {
          ...sticker.pos,
          transform: `rotate(${open ? 0 : sticker.rotate}deg)`,
          '--accent': sticker.accent,
          animationDelay: `${sticker.rotate * 0.12}s`,
        } as React.CSSProperties
      }
      aria-expanded={open}
      onMouseEnter={(e) => point(e.currentTarget)}
      onFocus={(e) => point(e.currentTarget)}
      onMouseLeave={() => {
        setGaze(null)
        setOpen(false)
      }}
      onBlur={() => setGaze(null)}
      onClick={(e) => {
        const next = !open
        setOpen(next)
        if (next) point(e.currentTarget)
        else setGaze(null)
      }}
    >
      <span className="sticker-label">
        <span className="sticker-dot" aria-hidden="true" />
        {sticker.label}
      </span>
      <span className="sticker-note">{sticker.note}</span>
    </button>
  )
}

export default function Stickers({ opacity }: { opacity: MotionValue<number> }) {
  return (
    <motion.div className="sticker-layer" style={{ opacity }}>
      {STICKERS.map((s) => (
        <StickerCard key={s.id} sticker={s} />
      ))}
    </motion.div>
  )
}
