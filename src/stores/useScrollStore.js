import { create } from 'zustand'

/**
 * Zustand store for syncing scroll state between R3F and DOM components
 */
export const useScrollStore = create((set) => ({
  scrollOffset: 0,
  setScrollOffset: (offset) => set({ scrollOffset: offset }),
}))

export default useScrollStore
