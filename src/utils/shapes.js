import * as THREE from 'three'

/**
 * THE MORPHING ARENA - Shape Generator
 * 
 * Stadium Architectures:
 * - SEC/Big 12: Square Coliseum (towering rectangular stands)
 * - Big Ten/ACC: Circular Bowl (classic wide stadium)
 * - Pac-12: Spiral Ramp (futuristic rising spiral)
 * 
 * Data Sculptures:
 * - Sphere Pulse: For BPM visualization (pulsing like a subwoofer)
 * - Tornado: For Aggression visualization (spinning vortex)
 * - Confetti: For Nonsense visualization (chaotic scatter)
 */

// Helper: Random point on sphere surface
const randomOnSphere = (radius) => {
  const u = Math.random()
  const v = Math.random()
  const theta = 2 * Math.PI * u
  const phi = Math.acos(2 * v - 1)
  return [
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta),
    radius * Math.cos(phi)
  ]
}

// Helper: Random point inside sphere volume
const randomInSphere = (radius) => {
  const [x, y, z] = randomOnSphere(1)
  const r = Math.cbrt(Math.random()) * radius
  return [x * r, y * r, z * r]
}

/**
 * STADIUM SHAPES - The Giant Architecture
 */

// Big Ten / ACC: Classic Wide Circular Bowl
export function getBowlStadium(count, baseRadius = 30, height = 15) {
  const positions = new Float32Array(count * 3)
  
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const angle = (i / count) * Math.PI * 2
    
    // Vary radius for bowl depth
    const radiusVariation = Math.random() * 8
    const r = baseRadius + radiusVariation
    
    // Bowl curve: outer = higher
    const bowlCurve = Math.pow(radiusVariation / 8, 2) * height
    const y = bowlCurve + Math.random() * 3
    
    positions[i3] = Math.cos(angle) * r
    positions[i3 + 1] = y
    positions[i3 + 2] = Math.sin(angle) * r
  }
  
  return positions
}

// SEC / Big 12: Square Coliseum with Four Towering Stands
export function getSquareStadium(count, size = 35, height = 20) {
  const positions = new Float32Array(count * 3)
  const pointsPerSide = Math.floor(count / 4)
  
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const side = Math.floor(i / pointsPerSide) % 4
    const t = (i % pointsPerSide) / pointsPerSide
    
    let x, z
    const depth = Math.random() * 8 // Stand depth
    
    switch (side) {
      case 0: // North stand
        x = (t - 0.5) * size * 2
        z = -size - depth
        break
      case 1: // East stand
        x = size + depth
        z = (t - 0.5) * size * 2
        break
      case 2: // South stand
        x = (0.5 - t) * size * 2
        z = size + depth
        break
      case 3: // West stand
        x = -size - depth
        z = (0.5 - t) * size * 2
        break
    }
    
    // Towering height with variation
    const y = Math.random() * height + (depth * 0.5)
    
    positions[i3] = x
    positions[i3 + 1] = y
    positions[i3 + 2] = z
  }
  
  return positions
}

// Pac-12 / Independent: Futuristic Rising Spiral
export function getSpiralStadium(count, turns = 3, maxRadius = 35, height = 25) {
  const positions = new Float32Array(count * 3)
  
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const t = i / count
    
    const angle = t * Math.PI * 2 * turns
    const radius = 15 + t * (maxRadius - 15) + Math.random() * 5
    const y = t * height + Math.random() * 2
    
    positions[i3] = Math.cos(angle) * radius
    positions[i3 + 1] = y
    positions[i3 + 2] = Math.sin(angle) * radius
  }
  
  return positions
}

/**
 * DATA SCULPTURES - The Playful Visualizations
 */

// BPM Visualization: Pulsing Sphere (like a ferrofluid subwoofer)
export function getSpherePulse(count, radius = 12) {
  const positions = new Float32Array(count * 3)
  
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const [x, y, z] = randomOnSphere(radius * (0.8 + Math.random() * 0.4))
    
    positions[i3] = x
    positions[i3 + 1] = y + 10 // Lifted to center field height
    positions[i3 + 2] = z
  }
  
  return positions
}

// Aggression Visualization: Tornado/Vortex
export function getTornado(count, height = 25, maxRadius = 15) {
  const positions = new Float32Array(count * 3)
  
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const t = i / count // 0 to 1 (bottom to top)
    
    // Tornado gets wider at top
    const radius = t * maxRadius + Math.random() * 3
    const angle = t * Math.PI * 8 + Math.random() * 0.5 // Spiral up
    const y = t * height
    
    positions[i3] = Math.cos(angle) * radius
    positions[i3 + 1] = y + 2
    positions[i3 + 2] = Math.sin(angle) * radius
  }
  
  return positions
}

// Nonsense Visualization: Chaotic Confetti
export function getConfetti(count, size = 40) {
  const positions = new Float32Array(count * 3)
  
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    
    // Random positions in a cube volume
    positions[i3] = (Math.random() - 0.5) * size
    positions[i3 + 1] = Math.random() * size * 0.6 + 5
    positions[i3 + 2] = (Math.random() - 0.5) * size
  }
  
  return positions
}

/**
 * Master Generator - Picks shapes based on school data
 */
export function generateGeometries(count, schoolData) {
  const conference = schoolData?.conference || 'Big Ten'
  const aggression = schoolData?.aggression || 0.5
  const hasNonsense = schoolData?.hasNonsense || false
  const normalizedBpm = schoolData?.normalizedBpm || 0.5
  
  // Stadium shape based on conference
  let stadium
  if (conference === 'SEC' || conference === 'Big 12') {
    stadium = getSquareStadium(count)
  } else if (conference === 'Pac-12' || conference === 'Independent') {
    stadium = getSpiralStadium(count)
  } else {
    // Big Ten, ACC, and default
    stadium = getBowlStadium(count)
  }
  
  // Data shape based on metrics
  let dataShape
  if (aggression > 0.6) {
    // High aggression = Tornado
    dataShape = getTornado(count)
  } else {
    // Default = Pulsing Sphere
    dataShape = getSpherePulse(count)
  }
  
  // Chaos shape for nonsense
  const chaos = getConfetti(count)
  
  return {
    stadium,
    dataShape,
    chaos,
    // Return metadata for shader configuration
    meta: {
      conference,
      aggression,
      hasNonsense,
      normalizedBpm,
      isSquare: conference === 'SEC' || conference === 'Big 12',
      isSpiral: conference === 'Pac-12' || conference === 'Independent',
      isTornado: aggression > 0.6,
    }
  }
}

export default {
  getBowlStadium,
  getSquareStadium,
  getSpiralStadium,
  getSpherePulse,
  getTornado,
  getConfetti,
  generateGeometries,
}
