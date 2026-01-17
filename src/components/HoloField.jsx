import React, { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text, Line } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'

/**
 * HOLO-FIELD - The Readable Data Layer
 * 
 * A holographic data-dashboard projected onto the field turf:
 * - Yard Lines: 11 lines that glow based on aggression (0-10)
 * - Drive Path: CatmullRomLine showing song "journey" complexity
 * - Sideline Spikes: Red spikes if opponents are mentioned (rivalry)
 * - Endzone Text: School name in the endzone
 */

const FIELD_LENGTH = 90  // -45 to +45
const FIELD_WIDTH = 53.3 // Standard football field width in yards
const YARD_LINE_COUNT = 11 // 0-10 yard lines (every 10 yards)

/**
 * YardLines - 11 planes that glow based on aggression level
 */
function YardLines({ aggressionLines, primaryColor, secondaryColor }) {
  const linesRef = useRef([])
  const materialsRef = useRef([])
  
  // Create refs array
  useEffect(() => {
    linesRef.current = linesRef.current.slice(0, YARD_LINE_COUNT)
    materialsRef.current = materialsRef.current.slice(0, YARD_LINE_COUNT)
  }, [])
  
  // Animate yard line glow when aggression changes
  useEffect(() => {
    materialsRef.current.forEach((mat, index) => {
      if (!mat) return
      
      const isLit = index <= aggressionLines
      const targetIntensity = isLit ? 2.0 : 0.1
      const targetColor = isLit ? primaryColor : '#333333'
      
      gsap.to(mat, {
        emissiveIntensity: targetIntensity,
        duration: 0.5,
        ease: 'power2.out',
        delay: index * 0.05, // Cascade effect
      })
      
      gsap.to(mat.emissive, {
        r: new THREE.Color(targetColor).r,
        g: new THREE.Color(targetColor).g,
        b: new THREE.Color(targetColor).b,
        duration: 0.5,
        ease: 'power2.out',
        delay: index * 0.05,
      })
    })
  }, [aggressionLines, primaryColor])
  
  // Pulse animation
  useFrame((state) => {
    const time = state.clock.elapsedTime
    materialsRef.current.forEach((mat, index) => {
      if (!mat) return
      if (index <= aggressionLines) {
        // Subtle pulse for lit lines
        mat.emissiveIntensity = 1.5 + Math.sin(time * 2 + index * 0.3) * 0.5
      }
    })
  })
  
  return (
    <group>
      {Array.from({ length: YARD_LINE_COUNT }).map((_, index) => {
        const z = -45 + (index * 9) // Spread across field
        
        return (
          <mesh
            key={index}
            ref={(el) => (linesRef.current[index] = el)}
            position={[0, 0.05, z]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[FIELD_WIDTH, 0.3]} />
            <meshStandardMaterial
              ref={(el) => (materialsRef.current[index] = el)}
              color="#111111"
              emissive="#333333"
              emissiveIntensity={0.1}
              transparent
              opacity={0.8}
              side={THREE.DoubleSide}
            />
          </mesh>
        )
      })}
    </group>
  )
}

/**
 * DrivePath - Holographic line showing the "drive" journey
 */
function DrivePath({ drivePath, primaryColor }) {
  const lineRef = useRef()
  
  // Convert drive path array to Vector3 points
  const points = useMemo(() => {
    if (!drivePath || drivePath.length < 2) {
      // Default straight path if none provided
      return [
        new THREE.Vector3(0, 0.3, -45),
        new THREE.Vector3(0, 0.3, 45),
      ]
    }
    return drivePath.map(([x, y, z]) => new THREE.Vector3(x, y + 0.1, z))
  }, [drivePath])
  
  // Animate color on change
  useEffect(() => {
    if (lineRef.current) {
      gsap.to(lineRef.current.material.color, {
        r: new THREE.Color(primaryColor).r * 0.5,
        g: new THREE.Color(primaryColor).g * 0.5 + 0.5, // Add cyan tint
        b: new THREE.Color(primaryColor).b * 0.5 + 0.8,
        duration: 0.8,
        ease: 'power2.inOut',
      })
    }
  }, [primaryColor])
  
  return (
    <Line
      ref={lineRef}
      points={points}
      color="#00ffff"
      lineWidth={3}
      transparent
      opacity={0.8}
      dashed={false}
    />
  )
}

/**
 * SidelineSpikes - Red jagged spikes for rivalry songs
 */
function SidelineSpikes({ hasOpponents, primaryColor }) {
  const spikesRef = useRef()
  const materialRef = useRef()
  
  // Animate visibility
  useEffect(() => {
    if (materialRef.current) {
      gsap.to(materialRef.current, {
        opacity: hasOpponents ? 0.9 : 0,
        duration: 0.5,
        ease: 'power2.out',
      })
    }
  }, [hasOpponents])
  
  // Create spike geometry
  const spikePositions = useMemo(() => {
    const positions = []
    const spikeCount = 20
    
    // Left sideline
    for (let i = 0; i < spikeCount; i++) {
      const z = -45 + (i / spikeCount) * 90
      positions.push({ x: -FIELD_WIDTH / 2 - 2, z, side: 'left' })
    }
    
    // Right sideline
    for (let i = 0; i < spikeCount; i++) {
      const z = -45 + (i / spikeCount) * 90
      positions.push({ x: FIELD_WIDTH / 2 + 2, z, side: 'right' })
    }
    
    return positions
  }, [])
  
  if (!hasOpponents) return null
  
  return (
    <group ref={spikesRef}>
      {spikePositions.map((pos, index) => (
        <mesh
          key={index}
          position={[pos.x, 0, pos.z]}
          rotation={[0, pos.side === 'left' ? Math.PI / 2 : -Math.PI / 2, 0]}
        >
          <coneGeometry args={[1.5, 4, 4]} />
          <meshStandardMaterial
            ref={index === 0 ? materialRef : null}
            color="#ff0000"
            emissive="#ff3300"
            emissiveIntensity={1.5}
            transparent
            opacity={0.9}
          />
        </mesh>
      ))}
    </group>
  )
}

/**
 * EndzoneText - School name in the endzone
 */
function EndzoneText({ school, primaryColor }) {
  const textRef = useRef()
  
  // Animate color on school change
  useEffect(() => {
    if (textRef.current) {
      gsap.to(textRef.current, {
        fillOpacity: 0,
        duration: 0.3,
        ease: 'power2.in',
        onComplete: () => {
          gsap.to(textRef.current, {
            fillOpacity: 1,
            duration: 0.5,
            ease: 'power2.out',
          })
        },
      })
    }
  }, [school])
  
  return (
    <group position={[0, 0.1, -42]}>
      <Text
        ref={textRef}
        fontSize={6}
        color={primaryColor}
        anchorX="center"
        anchorY="middle"
        rotation={[-Math.PI / 2, 0, 0]}
        outlineWidth={0.15}
        outlineColor="#000000"
      >
        {school.toUpperCase()}
      </Text>
    </group>
  )
}

/**
 * FieldGrid - Subtle grid overlay for spatial reference
 */
function FieldGrid({ primaryColor }) {
  return (
    <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[FIELD_WIDTH + 10, FIELD_LENGTH + 10]} />
      <meshBasicMaterial
        color="#050505"
        transparent
        opacity={0.3}
      />
    </mesh>
  )
}

/**
 * Main HoloField Component
 */
export default function HoloField({ data }) {
  const groupRef = useRef()
  
  // Extract data with defaults
  const {
    school = 'TEAM',
    aggressionLines = 5,
    drivePath = [],
    hasOpponents = false,
    primaryHex = '#ffffff',
    secondaryHex = '#cccccc',
  } = data || {}
  
  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Field base grid */}
      <FieldGrid primaryColor={primaryHex} />
      
      {/* Yard lines - glow based on aggression */}
      <YardLines
        aggressionLines={aggressionLines}
        primaryColor={primaryHex}
        secondaryColor={secondaryHex}
      />
      
      {/* Drive path - complexity based on duration */}
      <DrivePath
        drivePath={drivePath}
        primaryColor={primaryHex}
      />
      
      {/* Sideline spikes - rivalry indicator */}
      <SidelineSpikes
        hasOpponents={hasOpponents}
        primaryColor={primaryHex}
      />
      
      {/* Endzone school name */}
      <EndzoneText
        school={school}
        primaryColor={primaryHex}
      />
    </group>
  )
}
