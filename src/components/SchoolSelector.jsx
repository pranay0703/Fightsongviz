import React from 'react'

export default function SchoolSelector({ schools, selected, onChange }) {
  return (
    <div className="school-selector">
      <label>Select School</label>
      <select value={selected} onChange={(e) => onChange(e.target.value)}>
        {schools.sort().map((school) => (
          <option key={school} value={school}>
            {school}
          </option>
        ))}
      </select>
    </div>
  )
}
