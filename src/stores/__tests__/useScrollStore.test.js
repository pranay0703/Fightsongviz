import { describe, it, expect, beforeEach } from 'vitest'
import { useScrollStore } from '../useScrollStore'

describe('useScrollStore', () => {
  beforeEach(() => {
    // Reset store state
    useScrollStore.setState({ scrollOffset: 0 })
  })

  it('should initialize with 0 scroll offset', () => {
    const { scrollOffset } = useScrollStore.getState()
    expect(scrollOffset).toBe(0)
  })

  it('should update scroll offset', () => {
    useScrollStore.getState().setScrollOffset(0.5)
    
    const { scrollOffset } = useScrollStore.getState()
    expect(scrollOffset).toBe(0.5)
  })

  it('should handle rapid updates', () => {
    useScrollStore.getState().setScrollOffset(0.1)
    useScrollStore.getState().setScrollOffset(0.2)
    useScrollStore.getState().setScrollOffset(0.3)
    
    expect(useScrollStore.getState().scrollOffset).toBe(0.3)
  })
})
