import { create } from 'zustand'

// Site-wide interaction state: the open domain / hovered domain / whether entered
interface StoreState {
  active: string | null // currently open domain id (null = overview)
  hovered: string | null // hovered domain id
  entered: boolean // whether the entrance has been passed
  setActive: (id: string | null) => void
  setHovered: (id: string | null) => void
  enter: () => void
}

export const useStore = create<StoreState>((set) => ({
  active: null,
  hovered: null,
  entered: false,
  setActive: (id) => set({ active: id }),
  setHovered: (id) => set({ hovered: id }),
  enter: () => set({ entered: true }),
}))

// Dev debug hook: __store.getState().setActive('ads') from the console
declare global {
  interface Window {
    __store?: typeof useStore
  }
}
if (import.meta.env.DEV) window.__store = useStore
