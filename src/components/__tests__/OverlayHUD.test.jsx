import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import OverlayHUD from '../OverlayHUD'
import { useScrollStore } from '../../stores/useScrollStore'

// Mock the store
vi.mock('../../stores/useScrollStore', () => ({
  useScrollStore: vi.fn(),
}))

describe('OverlayHUD', () => {
  const mockData = {
    school: 'Test University',
    conference: 'Big Ten',
    songName: 'Fight Song',
    bpm: 130,
    aggression: 0.8,
    hasNonsense: true,
    hasOpponents: false,
    aggressionLines: 8,
    primaryHex: '#FF0000',
    weatherType: 'snow',
    year: 1950,
    duration: 45,
  }

  beforeEach(() => {
    // Reset mock
    useScrollStore.mockImplementation((selector) => selector({
      scrollOffset: 0,
    }))
  })

  it('renders Zone 1 (The Arena) at initial scroll', () => {
    // Mock scroll offset 0
    useScrollStore.mockImplementation((selector) => selector({
      scrollOffset: 0,
    }))

    render(<OverlayHUD data={mockData} />)

    expect(screen.getByText('THE ARENA')).toBeInTheDocument()
    expect(screen.getByText('TEST UNIVERSITY')).toBeInTheDocument() // It uppercases
    expect(screen.getByText('CIRCULAR BOWL')).toBeInTheDocument() // Big Ten defaults to bowl
  })

  it('renders Zone 2 (The Field) at 40% scroll', () => {
    useScrollStore.mockImplementation((selector) => selector({
      scrollOffset: 0.4,
    }))

    render(<OverlayHUD data={mockData} />)

    expect(screen.getByText('THE FIELD')).toBeInTheDocument()
    expect(screen.getByText('HOLO-FIELD')).toBeInTheDocument()
    // Check dynamic data
    expect(screen.getByText(/AGGRESSION: 8\/10/)).toBeInTheDocument()
  })

  it('renders Zone 3 (The Data) at 70% scroll', () => {
    useScrollStore.mockImplementation((selector) => selector({
      scrollOffset: 0.7,
    }))

    render(<OverlayHUD data={mockData} />)

    expect(screen.getByText('THE DATA')).toBeInTheDocument()
    // High aggression -> VORTEX
    expect(screen.getByText('VORTEX')).toBeInTheDocument() 
    expect(screen.getByText(/BPM: 130/)).toBeInTheDocument()
  })

  it('renders Zone 4 (The Soul) at 90% scroll', () => {
    useScrollStore.mockImplementation((selector) => selector({
      scrollOffset: 0.9,
    }))

    render(<OverlayHUD data={mockData} />)

    expect(screen.getByText('THE SOUL')).toBeInTheDocument()
    // Has Nonsense -> Chaos
    // 'CHAOS' appears as primary title and in the stats list
    const chaosElements = screen.getAllByText('CHAOS')
    expect(chaosElements.length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('NONSENSE ACTIVATED')).toBeInTheDocument()
  })

  it('displays correct weather icon for Snow', () => {
    render(<OverlayHUD data={mockData} />)
    // Snow icon
    expect(screen.getByText('❄')).toBeInTheDocument()
    expect(screen.getByText('SNOW')).toBeInTheDocument()
  })
})
