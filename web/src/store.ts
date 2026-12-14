import { create } from 'zustand'

// Site-wide interaction state: the open domain / hovered domain / whether entered,
// plus the hero sticker the character should look at.
interface StoreState {
  active: string | null // currently open domain id (null = overview)
  hovered: string | null // hovered domain id
  entered: boolean // whether the entrance has been passed
  // Viewport-normalised (-1..1) point the 3D character turns its head toward, set while
  // a hero sticker is hovered or focused; null = follow the cursor as usual.
  gaze: { x: number; y: number } | null
  setActive: (id: string | null) => void
  setHovered: (id: string | null) => void
  setGaze: (gaze: { x: number; y: number } | null) => void
  enter: () => void
}

export const useStore = create<StoreState>((set) => ({
  active: null,
  hovered: null,
  entered: false,
  gaze: null,
  setActive: (id) => set({ active: id }),
  setHovered: (id) => set({ hovered: id }),
  setGaze: (gaze) => set({ gaze }),
  enter: () => set({ entered: true }),
}))

// Dev debug hook: __store.getState().setActive('ads') from the console
declare global {
  interface Window {
    __store?: typeof useStore
  }
}
if (import.meta.env.DEV) window.__store = useStore
