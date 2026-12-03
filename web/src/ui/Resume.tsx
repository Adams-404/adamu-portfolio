import { motion } from 'framer-motion'
import { SOCIAL_ICONS } from './SocialIcons'
import { FOCUS_POINTS } from '../data/focusPoints'

const SOCIAL_LINKS = [
  { id: 'github', label: 'GitHub', href: 'https://github.com/Adams-404' },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/mohammed-aliyu-853a7a254',
  },
  { id: 'x', label: 'X', href: 'https://x.com/_Adam_Alee' },
  { id: 'instagram', label: 'Instagram', href: 'https://instagram.com/_adam_alee' },
  { id: 'email', label: 'Email', href: 'mailto:muhammadadamualiyu33@gmail.com' },
]

// Résumé data
interface ResumeGroup {
  heading?: string
  sub?: string
  link?: string
  items?: string[]
  links?: { id: string; label: string; href: string }[]
}
interface ResumeEntry {
  period: string
  place: string
  role?: string
  link?: string
  points?: string[]
  groups?: ResumeGroup[]
}
const RESUME: { title: string; entries: ResumeEntry[] } = {
  title: 'Résumé',
  entries: [
    {
      period: 'TBD – Present',
      place: 'BIAS (Basira Institute for Advanced Science)',
      role: 'Director',
      link: 'https://bias.science',
      points: [
        'Science and technology institute with three divisions: BIAS Labs, BIAS Studio, BIAS AI',
      ],
    },
    {
      period: 'TBD – Present',
      place: 'Evergreeners',
      role: 'Creator',
      link: 'https://evergreeners.dev',
      points: ['Accountability community and academy for developers who want steady progress'],
    },
    {
      period: 'TBD – July 2026',
      place: 'Propabridge',
      role: 'Fullstack and AI Engineer',
      points: ['Built PropaAI, a WhatsApp-based real estate AI agent for Abuja'],
    },
    {
      period: 'TBD – November 2026',
      place: 'Gombe State University',
      role: 'B.Sc. Biological Science and Computer Science',
      points: ['Graduated Nov 2026; largely self-taught in computer science alongside the degree'],
    },
  ],
}

// Résumé entries map in order to the camera stops. The list is the single source of truth,
// see data/focusPoints.ts (Scene.tsx reads it too).
const POINT_ORDER = FOCUS_POINTS

const EASE = [0.22, 1, 0.36, 1]
const containerV = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
}
const itemV = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
}

function Group({ group }: { group: ResumeGroup }) {
  const heading = group.link ? (
    <a className="about-link" href={group.link} target="_blank" rel="noopener noreferrer">
      {group.heading}
    </a>
  ) : (
    <span>{group.heading}</span>
  )

  return (
    <motion.div className="tl-group" variants={itemV}>
      <div className="tl-group-head">
        {heading}
        {group.sub && <span className="tl-group-sub">{group.sub}</span>}
      </div>
      {group.items && (
        <ul className="tl-points">
          {group.items.map((it, i) => (
            <li key={i}>{it}</li>
          ))}
        </ul>
      )}
      {group.links && (
        <div className="tl-logos">
          {group.links.map((l) => {
            const Icon = SOCIAL_ICONS[l.id as keyof typeof SOCIAL_ICONS]
            return (
              <a
                key={l.id}
                className="tl-logo"
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={l.label}
                title={l.label}
              >
                <Icon />
              </a>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}

function Entry({ entry, index }: { entry: ResumeEntry; index: number }) {
  return (
    <motion.div
      className="tl-entry"
      data-point={POINT_ORDER[index]}
      variants={containerV}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
    >
      <motion.span className="tl-dot" variants={itemV} aria-hidden="true" />
      {/* The tl-body wrapper holds the text content (the dot stays outside as the timeline
          marker); it hugs the content height on mobile so it can carry a card background. */}
      <div className="tl-body">
        <motion.div className="tl-period" variants={itemV}>
          {entry.period}
        </motion.div>
        <motion.div className="tl-head" variants={itemV}>
          {entry.link ? (
            <a
              className="tl-place about-link"
              href={entry.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              {entry.place}
            </a>
          ) : (
            <h3 className="tl-place">{entry.place}</h3>
          )}
        </motion.div>
        {entry.role && (
          <motion.div className="tl-role" variants={itemV}>
            {entry.role}
          </motion.div>
        )}
        {entry.points && (
          <motion.ul className="tl-points" variants={itemV}>
            {entry.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </motion.ul>
        )}
        {entry.groups && entry.groups.map((g, i) => <Group key={i} group={g} />)}
      </div>
    </motion.div>
  )
}

export default function Resume() {
  const data = RESUME
  return (
    <section className="resume" lang="en">
      <motion.h2
        className="resume-title"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        {data.title}
      </motion.h2>
      <div className="timeline">
        {data.entries.map((e, i) => (
          <Entry key={i} entry={e} index={i} />
        ))}
      </div>

      <motion.div
        className="tl-social"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <span className="tl-social-label">Elsewhere</span>
        <div className="tl-logos">
          {SOCIAL_LINKS.map((l) => {
            const Icon = SOCIAL_ICONS[l.id as keyof typeof SOCIAL_ICONS]
            return (
              <a
                key={l.id}
                className="tl-logo"
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={l.label}
                title={l.label}
              >
                <Icon />
              </a>
            )
          })}
        </div>
        <a
          className="tl-social-site"
          href="https://adamu.me"
          target="_blank"
          rel="noopener noreferrer"
        >
          adamu.me
        </a>
      </motion.div>
    </section>
  )
}
