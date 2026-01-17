import React from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import ParticleArena from './ParticleArena'
import HoloField from './HoloField'
import { useScrollStore } from '../stores/useScrollStore'

/**
 * THE SONIC COLISEUM - Experience
 * 
 * Combines:
 * - ParticleArena: 10,000 particles forming stadium architecture
 * - HoloField: Readable data dashboard on the field turf
 * 
 * Camera choreography for the fluid morph:
 * - Stadium View: Wide angle from the stands (see full architecture)
 * - Transition: Swoop down to field level (see HoloField)
 * - Data View: Orbital around the sculpture
 */

export default function Experience({ data }) {
  // Read scroll offset from Zustand store (set by ScrollHandler in App.jsx)
  const scrollOffset = useScrollStore((state) => state.scrollOffset)
  
  useFrame((state, delta) => {
    const offset = scrollOffset
    const camera = state.camera
    
    let targetPos
    let targetLookAt = new THREE.Vector3(0, 5, 0)
    
    if (offset < 0.3) {
      // STADIUM VIEW - Wide shot from the stands
      // Elevated position to see the full stadium architecture
      const t = offset / 0.3
      const angle = t * Math.PI * 0.3 // Slight rotation
      const radius = THREE.MathUtils.lerp(70, 50, t)
      const height = THREE.MathUtils.lerp(40, 30, t)
      
      targetPos = new THREE.Vector3(
        Math.sin(angle) * radius,
        height,
        Math.cos(angle) * radius
      )
      
      // Look at stadium center
      targetLookAt = new THREE.Vector3(0, 8, 0)
    } else if (offset < 0.6) {
      // TRANSITION - Swoop down toward the field
      // This is where we see the HoloField yard lines light up
      const t = (offset - 0.3) / 0.3
      const angle = 0.3 * Math.PI + t * Math.PI * 0.4
      const radius = THREE.MathUtils.lerp(50, 35, t)
      const height = THREE.MathUtils.lerp(30, 15, t)
      
      targetPos = new THREE.Vector3(
        Math.sin(angle) * radius,
        height,
        Math.cos(angle) * radius
      )
      
      // Look at field level as we descend
      targetLookAt = new THREE.Vector3(0, THREE.MathUtils.lerp(5, 3, t), 0)
    } else {
      // DATA VIEW - Orbital around the sculpture / field
      const t = (offset - 0.6) / 0.4
      const angle = 0.7 * Math.PI + t * Math.PI * 0.8
      const radius = THREE.MathUtils.lerp(35, 30, t)
      const height = THREE.MathUtils.lerp(15, 25, t)
      
      targetPos = new THREE.Vector3(
        Math.sin(angle) * radius,
        height,
        Math.cos(angle) * radius
      )
      
      // Look at the data sculpture center
      targetLookAt = new THREE.Vector3(0, 10, 0)
    }
    
    // Smooth camera movement with damping
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetPos.x, 3, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetPos.y, 3, delta)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetPos.z, 3, delta)
    
    camera.lookAt(targetLookAt)
  })

  return (
    <group>
      {/* The Particle Arena - 10,000 particles forming stadium */}
      <ParticleArena data={data} />
      
      {/* The Holo-Field - Yard lines, drive path, sidelines, text */}
      <HoloField data={data} />
      
      {/* Ground plane - the field turf (dark) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshBasicMaterial color="#030303" transparent opacity={0.8} />
      </mesh>
      
      {/* Fog for atmosphere - adjusted for stadium scale */}
      <fog attach="fog" args={['#050505', 50, 150]} />
      
      {/* Ambient light for HoloField visibility */}
      <ambientLight intensity={0.5} />
    </group>
  )
}
