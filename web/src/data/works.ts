// Works data. Four main sections → click through to a work detail.
// Purely data-driven: adding / removing sections or works only touches this file,
// Works.tsx just renders it.
//
// Section fields:
//   id        unique id (used for the framer layoutId shared-element animation)
//   no        index number '01'…'04'
//   title     section title
//   tagline   one-liner on the right of the index row
//   items[]   flat work list: { name, meta?, tags?, link? }
//             Clicking an item opens a full-screen detail; optional media/copy fields:
//             { image?, video?, year?, desc? } (missing media shows a placeholder,
//             missing intro falls back to meta/tags)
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
      id: 'ad',
      no: '01',
      title: 'Advertising',
      tagline: 'HOTSAR · Bad Printer',
      items: [
        { name: 'Who’s Talking About Guqin', meta: 'Interactive', slug: 'guqin' },
        { name: 'Lianhe Zaobao · Campus Time Machine', meta: 'Interactive', slug: 'time-machine' },
        { name: 'Animation Reel', meta: 'Animation', slug: 'animation-collection' },
        { name: 'Other works', slug: 'other-works' },
      ],
      awards: ['Tiger Roar', 'FWA', 'Awwwards'],
    },
    {
      id: 'maker',
      no: '02',
      title: 'Content Creator',
      tagline: '230K followers',
      items: [
        {
          name: '“I Turned the Studio’s Glass Wall into a Game Console”',
          meta: '17M views',
          tags: ['Bilibili Weekly Picks', 'Bilibili Trending'],
          slug: 'glass-wall-arcade',
        },
        {
          name: '“I Wrote Code into My Dog’s Clothes”',
          meta: '9M views',
          tags: ['Trending on Weibo / Douyin / Bilibili'],
          slug: 'dog-code-clothes',
        },
        {
          name: '“I Made a 10× Switch into a Smart Cat House”',
          meta: '5M views',
          tags: ['Bilibili Weekly Picks'],
          slug: 'switch-cat-house',
        },
        { name: '“We Got Married in an 80s Famicom Game!!”', slug: 'retro-game-wedding' },
      ],
      footer: 'Tech: 3D modeling · 3D printing · PCB design · embedded · software · motion graphics',
    },
    {
      id: 'product',
      no: '03',
      title: 'Products',
      tagline: 'ZOOOP',
      items: [
        { name: 'ZOOOP', meta: 'AI-native creation platform', link: 'https://zooop.ai/', slug: 'zooop' },
      ],
    },
    {
      id: 'graphics',
      no: '04',
      title: 'Side Projects',
      tagline: 'Raymarching · WebGL · Blender',
      items: [
        { name: 'Raymarching', slug: 'raymarching' },
        { name: 'WebGL', slug: 'webgl' },
        { name: 'Blender', slug: 'blender' },
        { name: 'Other side projects', slug: 'other-side-works' },
      ],
    },
  ],
}

// Section cover images (full-height cover on the left of each gallery card).
// Put them under public/works/covers/. When an image is missing the left column
// falls back to a big-number gradient placeholder and lights up once provided.
export const SECTION_COVERS: Record<string, string> = {
  ad: `${import.meta.env.BASE_URL}works/covers/ad.jpg`,
  maker: `${import.meta.env.BASE_URL}works/covers/maker.jpg`,
  product: `${import.meta.env.BASE_URL}works/covers/product.jpg`,
  graphics: `${import.meta.env.BASE_URL}works/covers/graphics.jpg`,
}

// Count the works in a section (items or summed groups) for the index row hover state
export function sectionCount(section: WorkSection): number {
  if (section.items) return section.items.length
  if (section.groups) return section.groups.reduce((n, g) => n + g.items.length, 0)
  return 0
}
