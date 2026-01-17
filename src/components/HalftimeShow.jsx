import React, { useRef, useMemo, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useScroll } from '@react-three/drei'
import * as THREE from 'three'
import { getTunnelCoords, getGridCoords, getTextCoords, getCircleCoords, getStarCoords } from '../utils/coordinates'

const PARTICLE_COUNT = 1000

/**
 * HalftimeShow - JavaScript-based Particle System
 * Uses linear interpolation (lerp) for position morphing instead of shaders
 * Easier to read and debug than the shader-based approach
 */
export default function HalftimeShow({ data }) {
  const pointsRef = useRef()
  const scroll = useScroll()
  
  // Track loaded text coordinates
  const [textCoords, setTextCoords] = useState(null)
  const [isReady, setIsReady] = useState(false)
  
  // Generate all coordinate arrays on mount
  const { tunnelCoords, gridCoords, shapeCoords } = useMemo(() => {
    // Choose shape based on aggression level
    const shapeGenerator = data.aggression >= 0.5 ? getStarCoords : getCircleCoords
    
    return {
      tunnelCoords: getTunnelCoords(PARTICLE_COUNT),
      gridCoords: getGridCoords(PARTICLE_COUNT),
      shapeCoords: shapeGenerator(PARTICLE_COUNT),
    }
  }, [data.aggression])
  
  // Load text coordinates asynchronously
  useEffect(() => {
    setIsReady(false)
    getTextCoords(data.school, PARTICLE_COUNT)
      .then((coords) => {
        setTextCoords(coords)
        setIsReady(true)
      })
      .catch((err) => {
        console.error('Failed to load text coords:', err)
        // Fallback to grid
        setTextCoords(gridCoords)
        setIsReady(true)
      })
  }, [data.school, gridCoords])
  
  // Create mutable position array for animation
  const currentPositions = useMemo(() => {
    return new Float32Array(PARTICLE_COUNT * 3)
  }, [])
  
  // Initialize positions to tunnel
  useEffect(() => {
    for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
      currentPositions[i] = tunnelCoords[i]
    }
  }, [currentPositions, tunnelCoords])
  
  // Create geometry with position attribute
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(currentPositions, 3))
    return geo
  }, [currentPositions])
  
  // Linear interpolation helper
  const lerp = (start, end, t) => {
    return start + (end - start) * t
  }
  
  // Smooth step function for easing
  const smoothstep = (edge0, edge1, x) => {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
    return t * t * (3 - 2 * t)
  }
  
  // Animation loop
  useFrame((state) => {
    if (!pointsRef.current || !isReady || !textCoords) return
    
    const time = state.clock.elapsedTime
    const offset = scroll.offset
    
    // Calculate blend factors for each zone transition
    const t1 = smoothstep(0.0, 0.2, offset)   // Tunnel -> Grid
    const t2 = smoothstep(0.2, 0.4, offset)   // Grid -> Text
    const t3 = smoothstep(0.4, 0.7, offset)   // Text -> Shape
    
    // BPM-based dance animation
    const bounceSpeed = 1 + data.normalizedBpm * 4
    const bounce = Math.sin(time * bounceSpeed) * 0.3
    
    // Update each particle position
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3
      
      // Get positions from each formation
      const tunnelX = tunnelCoords[i3]
      const tunnelY = tunnelCoords[i3 + 1]
      const tunnelZ = tunnelCoords[i3 + 2]
      
      const gridX = gridCoords[i3]
      const gridY = gridCoords[i3 + 1]
      const gridZ = gridCoords[i3 + 2]
      
      const textX = textCoords[i3]
      const textY = textCoords[i3 + 1]
      const textZ = textCoords[i3 + 2]
      
      const shapeX = shapeCoords[i3]
      const shapeY = shapeCoords[i3 + 1]
      const shapeZ = shapeCoords[i3 + 2]
      
      // Progressive lerp through formations
      // Step 1: Tunnel -> Grid
      let x = lerp(tunnelX, gridX, t1)
      let y = lerp(tunnelY, gridY, t1)
      let z = lerp(tunnelZ, gridZ, t1)
      
      // Step 2: Current -> Text
      x = lerp(x, textX, t2)
      y = lerp(y, textY, t2)
      z = lerp(z, textZ, t2)
      
      // Step 3: Current -> Shape
      x = lerp(x, shapeX, t3)
      y = lerp(y, shapeY, t3)
      z = lerp(z, shapeZ, t3)
      
      // Add BPM-driven bounce to Y axis (the "dance")
      y += bounce
      
      // Add vintage imprecision for older songs
      if (data.precision > 0) {
        const noiseScale = data.precision * 0.5
        x += Math.sin(x * 2 + time) * noiseScale
        y += Math.cos(y * 2 + time * 0.7) * noiseScale
        z += Math.sin(z * 2 + time * 1.3) * noiseScale
      }
      
      // Add ripple effect if "rah" flag is set
      if (data.hasRah) {
        const dist = Math.sqrt(x * x + z * z)
        const ripple = Math.sin(dist * 0.5 - time * 3) * 0.3
        y += ripple
      }
      
      // Chaos scatter at specific scroll position (0.8-0.9)
      if (data.hasNonsense && offset > 0.8 && offset < 0.9) {
        const chaosIntensity = Math.sin((offset - 0.8) * Math.PI * 10) * 5
        // Use particle index for pseudo-random but consistent scatter
        const seed = i * 0.001
        x += Math.sin(seed * 12.9898) * chaosIntensity
        y += Math.cos(seed * 78.233) * chaosIntensity
        z += Math.sin(seed * 43758.5453) * chaosIntensity
      }
      
      // Update current positions
      currentPositions[i3] = x
      currentPositions[i3 + 1] = y
      currentPositions[i3 + 2] = z
    }
    
    // Flag geometry for update
    pointsRef.current.geometry.attributes.position.needsUpdate = true
  })
  
  // School color
  const schoolColor = useMemo(() => {
    return new THREE.Color(data.primaryHex)
  }, [data.primaryHex])
  
  if (!isReady) {
    return null
  }
  
  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.2}
        color={schoolColor}
        transparent={true}
        opacity={0.8}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
