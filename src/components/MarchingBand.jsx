import React, { useRef, useMemo, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useScroll } from '@react-three/drei'
import * as THREE from 'three'
import { getTunnelCoords, getGridCoords, getTextCoords, getCircleCoords, getStarCoords } from '../utils/coordinates'

const PARTICLE_COUNT = 1000

// Vertex Shader - handles position morphing and animation
const vertexShader = /* glsl */ `
  // Morph target attributes
  attribute vec3 aTunnel;
  attribute vec3 aGrid;
  attribute vec3 aText;
  attribute vec3 aShape;
  
  // Animation uniforms
  uniform float uTime;
  uniform float uScroll;
  uniform float uBpm;
  uniform float uPrecision;
  uniform float uChaos;
  uniform float uRipple;
  
  // Output to fragment shader
  varying float vAlpha;
  varying float vDistance;
  
  // Pseudo-random function
  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
  }
  
  void main() {
    // Calculate blend factors based on scroll position
    // Zone 0: 0.0-0.2 (Tunnel)
    // Zone 1: 0.2-0.4 (Grid)
    // Zone 2: 0.4-0.7 (Text)
    // Zone 3: 0.7-1.0 (Shape)
    
    float t1 = smoothstep(0.0, 0.2, uScroll);   // Tunnel -> Grid
    float t2 = smoothstep(0.2, 0.4, uScroll);   // Grid -> Text
    float t3 = smoothstep(0.4, 0.7, uScroll);   // Text -> Shape
    
    // Progressive blending between morph targets
    vec3 pos = mix(aTunnel, aGrid, t1);
    pos = mix(pos, aText, t2);
    pos = mix(pos, aShape, t3);
    
    // Add vintage imprecision for older songs
    if (uPrecision > 0.0) {
      float noiseX = sin(pos.x * 2.0 + uTime) * uPrecision;
      float noiseY = cos(pos.y * 2.0 + uTime * 0.7) * uPrecision;
      float noiseZ = sin(pos.z * 2.0 + uTime * 1.3) * uPrecision;
      pos += vec3(noiseX, noiseY, noiseZ);
    }
    
    // BPM-driven bounce animation
    float bounceSpeed = 1.0 + uBpm * 4.0; // Scale bpm for visible effect
    float bounce = sin(uTime * bounceSpeed) * 0.3;
    pos.y += bounce;
    
    // Ripple effect (if "rah" flag is set)
    if (uRipple > 0.0) {
      float dist = length(pos.xz);
      float ripple = sin(dist * 0.5 - uTime * 3.0) * uRipple * 0.5;
      pos.y += ripple;
    }
    
    // Chaos scatter effect (if "nonsense" flag is set)
    // Triggers at 0.85 scroll position
    if (uChaos > 0.0 && uScroll > 0.8 && uScroll < 0.9) {
      float chaosIntensity = sin((uScroll - 0.8) * 31.4) * uChaos;
      float randX = random(vec2(float(gl_VertexID), 0.0)) - 0.5;
      float randY = random(vec2(float(gl_VertexID), 1.0)) - 0.5;
      float randZ = random(vec2(float(gl_VertexID), 2.0)) - 0.5;
      pos += vec3(randX, randY, randZ) * chaosIntensity * 10.0;
    }
    
    // Transform to view space
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    
    // Size attenuation - particles smaller when far, larger when close
    float baseSize = 80.0;
    float sizeAttenuation = 1.0 / -mvPosition.z;
    gl_PointSize = baseSize * sizeAttenuation;
    
    // Clamp size for very close/far particles
    gl_PointSize = clamp(gl_PointSize, 2.0, 100.0);
    
    // Pass data to fragment shader
    vAlpha = 1.0;
    vDistance = -mvPosition.z;
    
    gl_Position = projectionMatrix * mvPosition;
  }
`

// Fragment Shader - renders soft glowing circles
const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  
  varying float vAlpha;
  varying float vDistance;
  
  void main() {
    // Create soft circular gradient
    float dist = distance(gl_PointCoord, vec2(0.5));
    
    // Discard pixels outside the circle
    if (dist > 0.5) discard;
    
    // Soft glow falloff (cubic for nice bloom interaction)
    float strength = 1.0 - dist * 2.0;
    strength = pow(strength, 3.0);
    
    // Subtle pulse based on time
    float pulse = 0.9 + 0.1 * sin(uTime * 2.0);
    
    // Core is brighter/whiter for legibility
    vec3 coreColor = mix(uColor, vec3(1.0), strength * 0.5);
    
    // Distance-based fade for depth
    float depthFade = clamp(1.0 - vDistance / 80.0, 0.3, 1.0);
    
    // Final color with glow
    vec3 finalColor = coreColor * pulse;
    float finalAlpha = strength * vAlpha * depthFade;
    
    gl_FragColor = vec4(finalColor, finalAlpha);
  }
`

export default function MarchingBand({ data }) {
  const pointsRef = useRef()
  const materialRef = useRef()
  const scroll = useScroll()
  
  // Track if text coords are loaded
  const [textCoords, setTextCoords] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  
  // Load text coordinates asynchronously
  useEffect(() => {
    setIsLoading(true)
    getTextCoords(data.school, PARTICLE_COUNT)
      .then((coords) => {
        setTextCoords(coords)
        setIsLoading(false)
      })
      .catch((err) => {
        console.error('Failed to load text coords:', err)
        // Fallback to scattered points
        setTextCoords(getGridCoords(PARTICLE_COUNT))
        setIsLoading(false)
      })
  }, [data.school])
  
  // Generate static coordinate buffers
  // Use Circle for low aggression (<0.5), Star for high aggression (>=0.5)
  const { tunnelCoords, gridCoords, shapeCoords } = useMemo(() => {
    const shapeGenerator = data.aggression < 0.5 ? getCircleCoords : getStarCoords
    return {
      tunnelCoords: getTunnelCoords(PARTICLE_COUNT),
      gridCoords: getGridCoords(PARTICLE_COUNT),
      shapeCoords: shapeGenerator(PARTICLE_COUNT),
    }
  }, [data.aggression])
  
  // Update geometry attributes when text coords are ready
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    
    // Initial position (start at tunnel)
    geo.setAttribute('position', new THREE.BufferAttribute(tunnelCoords.slice(), 3))
    
    // Morph targets
    geo.setAttribute('aTunnel', new THREE.BufferAttribute(tunnelCoords, 3))
    geo.setAttribute('aGrid', new THREE.BufferAttribute(gridCoords, 3))
    geo.setAttribute('aText', new THREE.BufferAttribute(
      textCoords || gridCoords, // Use grid as fallback while loading
      3
    ))
    geo.setAttribute('aShape', new THREE.BufferAttribute(shapeCoords, 3))
    
    return geo
  }, [tunnelCoords, gridCoords, shapeCoords, textCoords])
  
  // Update text attribute when loaded
  useEffect(() => {
    if (textCoords && pointsRef.current) {
      const geo = pointsRef.current.geometry
      geo.setAttribute('aText', new THREE.BufferAttribute(textCoords, 3))
      geo.attributes.aText.needsUpdate = true
    }
  }, [textCoords])
  
  // Shader uniforms
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uColor: { value: new THREE.Color(...data.primaryRgb) },
    uBpm: { value: data.normalizedBpm },
    uPrecision: { value: data.precision },
    uChaos: { value: data.hasNonsense ? 1.0 : 0.0 },
    uRipple: { value: data.hasRah ? 1.0 : 0.0 },
  }), [data])
  
  // Update uniforms when data changes
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uColor.value.set(...data.primaryRgb)
      materialRef.current.uniforms.uBpm.value = data.normalizedBpm
      materialRef.current.uniforms.uPrecision.value = data.precision
      materialRef.current.uniforms.uChaos.value = data.hasNonsense ? 1.0 : 0.0
      materialRef.current.uniforms.uRipple.value = data.hasRah ? 1.0 : 0.0
    }
  }, [data])
  
  // Animation loop
  useFrame((state, delta) => {
    if (!materialRef.current) return
    
    // Update time
    materialRef.current.uniforms.uTime.value = state.clock.elapsedTime
    
    // Update scroll position
    materialRef.current.uniforms.uScroll.value = scroll.offset
  })
  
  if (isLoading) {
    return null // Or a loading placeholder
  }
  
  return (
    <points ref={pointsRef} geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
