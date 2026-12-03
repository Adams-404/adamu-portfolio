// Works data. Two main sections → click through to a work detail.
// Purely data-driven: adding / removing sections or works only touches this file,
// Works.tsx just renders it.
//
// Section fields:
//   id        unique id (used for the framer layoutId shared-element animation)
//   no        index number '01'…'NN'
//   title     section title
//   tagline   one-liner on the right of the index row
//   items[]   flat work list: { name, meta?, tags?, link?, slug? }
//             Clicking an item opens a full-screen detail; the copy lives in
//             src/content/works/<slug>.md (frontmatter + markdown body).
//   groups[]  grouped works (either this or items): { heading, items: string[] }
//   awards[]  award chips (optional)
//   footer    one footer line for tech notes (optional)

export interface WorkListItem {
  name: string
  meta?: string
  tags?: string[]
  link?: string
  slug?: string
}

export interface WorkGroup {
  heading: string
  items: string[]
}

export interface WorkSection {
  id: string
  no: string
  title: string
  tagline: string
  items?: WorkListItem[]
  groups?: WorkGroup[]
  awards?: string[]
  footer?: string
}

export interface WorksLang {
  title: string
  closeLabel: string
  openLabel: string
  hint: string
  awardsLabel: string
  visitLabel: string
  detailPlaceholder: string
  phImageLabel: string
  phButtonLabel: string
  countLabel: (n: number) => string
  sections: WorkSection[]
}

export const WORKS: WorksLang = {
  title: 'Works',
  closeLabel: 'Back',
  openLabel: 'Explore',
  hint: 'Keep scrolling',
  awardsLabel: 'Awards',
  visitLabel: 'Visit site',
  detailPlaceholder: 'Your work description',
  phImageLabel: 'Image / Video',
  phButtonLabel: 'Link button',
  countLabel: (n) => `${n} works`,
  sections: [
    {
      id: 'science',
      no: '01',
      title: 'Science & AI',
      tagline: 'Software that works on real data',
      items: [
        { name: 'CellScope', meta: 'Computer vision', tags: ['Biology'], slug: 'cellscope' },
        {
          name: 'FastFind360',
          meta: 'Property intelligence',
          tags: ['Satellite', 'AI'],
          slug: 'fastfind360',
        },
        { name: 'ARIA', meta: 'Agentic assistant', tags: ['WhatsApp'], slug: 'aria' },
        {
          name: 'Kasa',
          meta: 'NASA Space Apps 2026',
          tags: ['Earth data'],
          link: 'https://runtime.earth',
          slug: 'kasa',
        },
        {
          name: 'Myelin',
          meta: 'Biology study companion',
          tags: ['Android', 'Gemini'],
          link: 'https://github.com/Adams-404/Myelin',
          slug: 'myelin',
        },
      ],
    },
    {
      id: 'platforms',
      no: '02',
      title: 'Platforms',
      tagline: 'Products people use',
      items: [
        {
          name: 'Campus Deal',
          meta: 'Campus commerce',
          tags: ['Flutter', 'React'],
          link: 'https://campusdeal.ng',
          slug: 'campus-deal',
        },
        {
          name: 'DevFest Arena',
          meta: 'Live multiplayer game',
          tags: ['Realtime'],
          link: 'https://devfest-arena.vercel.app',
          slug: 'devfest-arena',
        },
        { name: 'PropaAI', meta: 'Real estate AI', tags: ['WhatsApp'], slug: 'propaai' },
        {
          name: 'MindBridge',
          meta: 'Mental health platform',
          tags: ['Health', 'Flutter'],
          link: 'https://github.com/Adams-404/mindbridge',
          slug: 'mindbridge',
        },
      ],
    },
    {
      id: 'tools',
      no: '03',
      title: 'Tools',
      tagline: 'Open source, built to be used',
      items: [
        {
          name: 'Linksy',
          meta: 'Reverse USB tethering',
          tags: ['Linux', 'CLI'],
          link: 'https://github.com/Adams-404/linksy',
          slug: 'linksy',
        },
        {
          name: 'Clearport',
          meta: 'Local AI chat client',
          tags: ['Flutter', 'Local AI'],
          link: 'https://github.com/Adams-404/clearport',
          slug: 'clearport',
        },
        {
          name: 'GhostLink',
          meta: 'Captive portal research',
          tags: ['Security'],
          link: 'https://github.com/Adams-404/GhostLink',
          slug: 'ghostlink',
        },
        {
          name: 'Cryo-hypr',
          meta: 'Hyprland desktop',
          tags: ['Linux'],
          link: 'https://github.com/Adams-404/cryo-hypr',
          slug: 'cryo-hypr',
        },
      ],
    },
  ],
}

// Section cover images (full-height cover on the left of each gallery card).
// Put them under public/works/covers/. When an image is missing the left column falls
// back to a big-number gradient placeholder, so an empty map is a valid start.
export const SECTION_COVERS: Record<string, string> = {}

// Count the works in a section (items or summed groups) for the index row hover state
export function sectionCount(section: WorkSection): number {
  if (section.items) return section.items.length
  if (section.groups) return section.groups.reduce((n, g) => n + g.items.length, 0)
  return 0
}
