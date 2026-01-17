import * as THREE from 'three'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'

/**
 * Helper: Generate a random point on a sphere surface
 * @param {number} radius - Sphere radius
 * @returns {THREE.Vector3} - Random point on sphere
 */
export function getRandomSpherePoint(radius = 1) {
  const theta = Math.random() * Math.PI * 2
  const phi = Math.acos(2 * Math.random() - 1)
  
  return new THREE.Vector3(
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta),
    radius * Math.cos(phi)
  )
}

/**
 * Generator 1: The Tunnel
 * Points distributed on a hollow cylinder surface along Z-axis
 * Used for the "warp speed" tunnel effect in Zone 0
 * 
 * @param {number} count - Number of particles
 * @param {number} radius - Cylinder radius
 * @param {number} length - Cylinder length along Z axis
 * @returns {Float32Array} - Flat array of [x,y,z, x,y,z, ...]
 */
export function getTunnelCoords(count = 1000, radius = 5, length = 50) {
  const positions = new Float32Array(count * 3)
  
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    
    // Random angle around the cylinder
    const theta = Math.random() * Math.PI * 2
    
    // Random position along the length (centered at origin)
    const z = (Math.random() - 0.5) * length
    
    // Position on cylinder surface
    positions[i3] = Math.cos(theta) * radius
    positions[i3 + 1] = Math.sin(theta) * radius
    positions[i3 + 2] = z
  }
  
  return positions
}

/**
 * Generator 2: The Grid
 * Points distributed in a flat 2D square grid on X/Z plane
 * Used for the "military block" formation in Zone 1
 * 
 * @param {number} count - Number of particles
 * @param {number} spacing - Distance between grid points
 * @returns {Float32Array} - Flat array of [x,y,z, x,y,z, ...]
 */
export function getGridCoords(count = 1000, spacing = 0.5) {
  const positions = new Float32Array(count * 3)
  
  // Calculate grid dimensions (approximately square)
  const gridSize = Math.ceil(Math.sqrt(count))
  const halfSize = (gridSize * spacing) / 2
  
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    
    const row = Math.floor(i / gridSize)
    const col = i % gridSize
    
    // Position in X/Z plane, centered at origin, flat on Y=0
    positions[i3] = col * spacing - halfSize
    positions[i3 + 1] = 0
    positions[i3 + 2] = row * spacing - halfSize
  }
  
  return positions
}

/**
 * Generator 3a: The Circle (Low Aggression)
 * Points distributed on a ring/circle in the X/Y plane
 * Represents calm, smooth, less aggressive fight songs
 * 
 * @param {number} count - Number of particles
 * @param {number} radius - Circle radius
 * @param {number} thickness - Ring thickness (scatter around the circle)
 * @returns {Float32Array} - Flat array of [x,y,z, x,y,z, ...]
 */
export function getCircleCoords(count = 1000, radius = 10, thickness = 1) {
  const positions = new Float32Array(count * 3)
  
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    
    // Distribute points evenly around the circle with some randomness
    const baseAngle = (i / count) * Math.PI * 2
    const angleJitter = (Math.random() - 0.5) * 0.2
    const theta = baseAngle + angleJitter
    
    // Add thickness variation
    const r = radius + (Math.random() - 0.5) * thickness
    
    // Small Z variation for depth
    const zOffset = (Math.random() - 0.5) * thickness * 0.5
    
    positions[i3] = Math.cos(theta) * r
    positions[i3 + 1] = Math.sin(theta) * r
    positions[i3 + 2] = zOffset
  }
  
  return positions
}

/**
 * Generator 3b: The Star (High Aggression)
 * Points forming a 5-point star shape
 * Represents intense, aggressive, high-energy fight songs
 * 
 * @param {number} count - Number of particles
 * @param {number} outerRadius - Distance to star points
 * @param {number} innerRadius - Distance to inner vertices
 * @returns {Float32Array} - Flat array of [x,y,z, x,y,z, ...]
 */
export function getStarCoords(count = 1000, outerRadius = 12, innerRadius = 5) {
  const positions = new Float32Array(count * 3)
  const numPoints = 5
  
  // Pre-calculate star vertices
  const starVertices = []
  for (let i = 0; i < numPoints * 2; i++) {
    const angle = (i * Math.PI) / numPoints - Math.PI / 2
    const radius = i % 2 === 0 ? outerRadius : innerRadius
    starVertices.push({
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    })
  }
  
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    
    // Choose a random edge of the star
    const edgeIndex = Math.floor(Math.random() * (numPoints * 2))
    const nextIndex = (edgeIndex + 1) % (numPoints * 2)
    
    // Random position along the edge
    const t = Math.random()
    const v1 = starVertices[edgeIndex]
    const v2 = starVertices[nextIndex]
    
    // Interpolate between vertices
    const x = v1.x + (v2.x - v1.x) * t
    const y = v1.y + (v2.y - v1.y) * t
    
    // Add some scatter for thickness
    const scatter = (Math.random() - 0.5) * 1.5
    const scatterAngle = Math.atan2(y, x)
    
    positions[i3] = x + Math.cos(scatterAngle) * scatter
    positions[i3 + 1] = y + Math.sin(scatterAngle) * scatter
    positions[i3 + 2] = (Math.random() - 0.5) * 2 // Z depth variation
  }
  
  return positions
}

/**
 * Generator 4: The Text
 * Points sampled from 3D text geometry surface
 * Used for spelling out the school name in Zone 2
 * 
 * @param {string} text - Text to render
 * @param {number} count - Number of particles
 * @returns {Promise<Float32Array>} - Flat array of [x,y,z, x,y,z, ...]
 */
export async function getTextCoords(text, count = 1000) {
  return new Promise((resolve, reject) => {
    const loader = new FontLoader()
    
    // Load helvetiker font from Three.js examples
    loader.load(
      'https://threejs.org/examples/fonts/helvetiker_bold.typeface.json',
      (font) => {
        // Create text geometry
        const geometry = new TextGeometry(text.toUpperCase(), {
          font: font,
          size: 4,
          height: 0.5,
          curveSegments: 12,
          bevelEnabled: true,
          bevelThickness: 0.1,
          bevelSize: 0.05,
          bevelSegments: 3,
        })
        
        // Center the geometry
        geometry.computeBoundingBox()
        const bbox = geometry.boundingBox
        const centerX = (bbox.max.x + bbox.min.x) / 2
        const centerY = (bbox.max.y + bbox.min.y) / 2
        const centerZ = (bbox.max.z + bbox.min.z) / 2
        geometry.translate(-centerX, -centerY, -centerZ)
        
        // Sample random points on the geometry surface
        const positions = samplePointsOnGeometry(geometry, count)
        
        geometry.dispose()
        resolve(positions)
      },
      undefined,
      (error) => {
        console.error('Failed to load font:', error)
        // Fallback: return scattered points forming rough text shape
        resolve(getFallbackTextCoords(text, count))
      }
    )
  })
}

/**
 * Sample random points on a geometry's surface using triangle-weighted distribution
 */
function samplePointsOnGeometry(geometry, count) {
  const positions = new Float32Array(count * 3)
  
  // Get position attribute from geometry
  const positionAttr = geometry.getAttribute('position')
  
  if (!positionAttr) {
    return getFallbackTextCoords('TEXT', count)
  }
  
  const vertices = []
  for (let i = 0; i < positionAttr.count; i++) {
    vertices.push(new THREE.Vector3(
      positionAttr.getX(i),
      positionAttr.getY(i),
      positionAttr.getZ(i)
    ))
  }
  
  // Get faces (triangles)
  const index = geometry.getIndex()
  const triangles = []
  
  if (index) {
    for (let i = 0; i < index.count; i += 3) {
      triangles.push([
        vertices[index.getX(i)],
        vertices[index.getX(i + 1)],
        vertices[index.getX(i + 2)],
      ])
    }
  } else {
    for (let i = 0; i < vertices.length; i += 3) {
      if (vertices[i] && vertices[i + 1] && vertices[i + 2]) {
        triangles.push([vertices[i], vertices[i + 1], vertices[i + 2]])
      }
    }
  }
  
  if (triangles.length === 0) {
    return getFallbackTextCoords('TEXT', count)
  }
  
  // Calculate triangle areas for weighted sampling
  const areas = triangles.map((tri) => {
    const ab = new THREE.Vector3().subVectors(tri[1], tri[0])
    const ac = new THREE.Vector3().subVectors(tri[2], tri[0])
    return ab.cross(ac).length() / 2
  })
  
  const totalArea = areas.reduce((sum, a) => sum + a, 0)
  const cumulativeAreas = []
  let cumulative = 0
  for (const area of areas) {
    cumulative += area
    cumulativeAreas.push(cumulative)
  }
  
  // Sample points weighted by triangle area
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    
    // Pick a random triangle weighted by area
    const r = Math.random() * totalArea
    let triIndex = 0
    for (let j = 0; j < cumulativeAreas.length; j++) {
      if (r <= cumulativeAreas[j]) {
        triIndex = j
        break
      }
    }
    
    const tri = triangles[triIndex]
    
    // Random point within the triangle using barycentric coordinates
    let u = Math.random()
    let v = Math.random()
    if (u + v > 1) {
      u = 1 - u
      v = 1 - v
    }
    const w = 1 - u - v
    
    positions[i3] = tri[0].x * w + tri[1].x * u + tri[2].x * v
    positions[i3 + 1] = tri[0].y * w + tri[1].y * u + tri[2].y * v
    positions[i3 + 2] = tri[0].z * w + tri[1].z * u + tri[2].z * v
  }
  
  return positions
}

/**
 * Fallback: Generate scattered points roughly forming text shape
 */
function getFallbackTextCoords(text, count) {
  const positions = new Float32Array(count * 3)
  const charWidth = 3
  const totalWidth = text.length * charWidth
  const startX = -totalWidth / 2
  
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    // Distribute points across the text width
    positions[i3] = startX + Math.random() * totalWidth
    positions[i3 + 1] = (Math.random() - 0.5) * 4
    positions[i3 + 2] = (Math.random() - 0.5) * 1
  }
  return positions
}

/**
 * Utility: Get shape coords based on aggression level
 * Blends between circle (low) and star (high) based on aggression
 * 
 * @param {number} count - Number of particles
 * @param {number} aggression - 0 (circle) to 1 (star)
 * @returns {Float32Array} - Position array
 */
export function getShapeCoords(count = 1000, aggression = 0.5) {
  if (aggression < 0.5) {
    return getCircleCoords(count)
  } else {
    return getStarCoords(count)
  }
}

/**
 * Get all coordinate sets for a school
 * Returns an object with all morph targets
 */
export async function getAllCoords(schoolName, count = 1000, aggression = 0.5) {
  const tunnel = getTunnelCoords(count)
  const grid = getGridCoords(count)
  const text = await getTextCoords(schoolName, count)
  const circle = getCircleCoords(count)
  const star = getStarCoords(count)
  const shape = getShapeCoords(count, aggression)
  
  return { tunnel, grid, text, circle, star, shape }
}

export default {
  getRandomSpherePoint,
  getTunnelCoords,
  getGridCoords,
  getCircleCoords,
  getStarCoords,
  getTextCoords,
  getShapeCoords,
  getAllCoords,
}
