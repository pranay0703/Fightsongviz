import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import SchoolSelector from '../SchoolSelector'

describe('SchoolSelector', () => {
  const mockSchools = ['Maryland', 'Texas', 'Michigan', 'Oregon']
  const mockOnChange = vi.fn()

  it('renders a select dropdown with options', () => {
    render(
      <SchoolSelector
        schools={mockSchools}
        selected="Maryland"
        onChange={mockOnChange}
      />
    )

    // Check if the label exists (based on CSS/structure in component)
    // The component might just be a select or have a label
    // Checking for the select element itself
    const select = screen.getByRole('combobox') // Selects usually have combobox role
    expect(select).toBeInTheDocument()
    expect(select).toHaveValue('Maryland')

    // Check options
    mockSchools.forEach(school => {
      expect(screen.getByRole('option', { name: school })).toBeInTheDocument()
    })
  })

  it('calls onChange when selection changes', () => {
    render(
      <SchoolSelector
        schools={mockSchools}
        selected="Maryland"
        onChange={mockOnChange}
      />
    )

    const select = screen.getByRole('combobox')
    
    fireEvent.change(select, { target: { value: 'Texas' } })
    
    expect(mockOnChange).toHaveBeenCalledTimes(1)
    expect(mockOnChange).toHaveBeenCalledWith('Texas')
  })
})
