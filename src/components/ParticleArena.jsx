import React, { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { generateGeometries } from '../utils/shapes'
import { useScrollStore } from '../stores/useScrollStore'

const PARTICLE_COUNT = 10000

/**
 * THE SONIC COLISEUM - Particle Arena
 * 
 * 10,000 glowing fireflies that form:
 * 1. A massive stadium architecture (based on conference)
 * 2. Dissolve and swirl into data sculptures as you scroll
 * 3. Weather effects based on geography (snow, haze, clear)
 * 
 * The transition is fluid, physics-based, not a cut.
 * Uses GSAP for zero-lag school switching.
 */

// Vertex Shader - The fluid morphing magic with weather
const vertexShader = /* glsl */ `
  // Morph targets
  attribute vec3 aStadium;
  attribute vec3 aData;
  attribute vec3 aChaos;
  
  // Uniforms
  uniform float uTime;
  uniform float uScroll;        // 0 = Stadium, 1 = Data
  uniform float uBpm;           // Normalized BPM for pulse
  uniform float uAggression;    // For tornado spin speed
  uniform float uChaos;         // Nonsense activation
  uniform float uWeather;       // 0=clear, 1=snow, 2=haze
  uniform vec3 uMousePos;       // For playful interaction
  uniform float uMouseRadius;   // Push radius
  
  // Varyings
  varying float vAlpha;
  varying float vDistFromCenter;
  varying float vMorphProgress;
  varying float vWeatherEffect;
  
  // Simplex noise for fluid movement
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  
  float snoise(vec3 v) {
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ *ns.x + ns.yyyy;
    vec4 y = y_ *ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }
  
  // Curl noise for fluid movement
  vec3 curlNoise(vec3 p) {
    const float e = 0.1;
    vec3 dx = vec3(e, 0.0, 0.0);
    vec3 dy = vec3(0.0, e, 0.0);
    vec3 dz = vec3(0.0, 0.0, e);
    
    float n1 = snoise(p + dy) - snoise(p - dy);
    float n2 = snoise(p + dz) - snoise(p - dz);
    float n3 = snoise(p + dx) - snoise(p - dx);
    float n4 = snoise(p + dz) - snoise(p - dz);
    float n5 = snoise(p + dx) - snoise(p - dx);
    float n6 = snoise(p + dy) - snoise(p - dy);
    
    return normalize(vec3(n1 - n2, n3 - n4, n5 - n6));
  }
  
  void main() {
    // === PHASE 1: Base Position Morphing ===
    // Smooth transition between Stadium -> Data -> Chaos
    
    float stadiumToData = smoothstep(0.0, 0.6, uScroll);
    float dataToChaos = smoothstep(0.7, 1.0, uScroll) * uChaos;
    
    // Blend positions
    vec3 pos = mix(aStadium, aData, stadiumToData);
    pos = mix(pos, aChaos, dataToChaos);
    
    // === PHASE 2: Fluid Movement (Curl Noise) ===
    // Add liquid-like swirling during transition
    float transitionIntensity = sin(stadiumToData * 3.14159);
    vec3 noisePos = pos * 0.05 + uTime * 0.1;
    vec3 curl = curlNoise(noisePos) * transitionIntensity * 3.0;
    pos += curl;
    
    // === PHASE 3: BPM Pulse ===
    // The entire stadium breathes/scales at BPM
    float pulseSpeed = 1.0 + uBpm * 4.0;
    float pulse = sin(uTime * pulseSpeed) * 0.5 + 0.5;
    
    // Stadium breathing effect
    float breatheScale = 1.0 + pulse * 0.05;
    pos *= breatheScale;
    
    // The data shape pulses like a subwoofer
    if (stadiumToData > 0.3) {
      // Ferrofluid spike effect for high BPM
      float spikeIntensity = uBpm * pulse * 2.0;
      vec3 centerDir = normalize(pos - vec3(0.0, 10.0, 0.0));
      pos += centerDir * spikeIntensity * stadiumToData;
    }
    
    // === PHASE 4: Tornado Spin (Aggression) ===
    if (uAggression > 0.5 && stadiumToData > 0.3) {
      float spinSpeed = uAggression * 2.0;
      float angle = uTime * spinSpeed + length(pos.xz) * 0.1;
      float radius = length(pos.xz);
      pos.x = cos(angle) * radius;
      pos.z = sin(angle) * radius;
    }
    
    // === PHASE 5: Weather Effects ===
    vWeatherEffect = 0.0;
    
    // SNOW (uWeather == 1.0): Particles drift downward
    if (uWeather > 0.5 && uWeather < 1.5) {
      // Snow falling effect - wrap around when reaching bottom
      float snowSpeed = 2.0;
      float snowDrift = mod(uTime * snowSpeed + pos.x * 0.1 + pos.z * 0.1, 40.0);
      pos.y -= snowDrift * 0.5;
      
      // Add gentle horizontal drift
      pos.x += sin(uTime * 0.3 + pos.y * 0.1) * 0.5;
      pos.z += cos(uTime * 0.4 + pos.y * 0.1) * 0.5;
      
      vWeatherEffect = 1.0;
    }
    
    // HAZE (uWeather == 2.0): Subtle horizontal shimmer
    if (uWeather > 1.5) {
      // Humidity haze - wavy shimmer effect
      float hazeWave = sin(uTime * 0.5 + pos.z * 0.1) * 0.8;
      pos.x += hazeWave;
      
      // Vertical heat ripple
      pos.y += sin(uTime * 2.0 + pos.x * 0.2 + pos.z * 0.2) * 0.3;
      
      vWeatherEffect = 0.5;
    }
    
    // CLEAR (uWeather == 0.0): Standard starry night - just gentle twinkle
    if (uWeather < 0.5) {
      // Subtle twinkle
      pos.y += sin(uTime * 0.5 + pos.x * 0.1) * 0.2;
    }
    
    // === PHASE 6: Mouse Interaction (Playful Push) ===
    vec3 toMouse = pos - uMousePos;
    float mouseDist = length(toMouse);
    if (mouseDist < uMouseRadius && mouseDist > 0.01) {
      vec3 pushDir = normalize(toMouse);
      float pushStrength = (1.0 - mouseDist / uMouseRadius) * 5.0;
      pos += pushDir * pushStrength;
    }
    
    // Transform to clip space
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    
    // Size attenuation with distance
    float baseSize = 250.0; // Increased base size for better visibility
    float sizeAttenuation = baseSize / -mvPosition.z;
    gl_PointSize = clamp(sizeAttenuation, 4.0, 150.0); // Increased min/max size
    
    // Make particles larger during transition (more visible swirl)
    gl_PointSize *= 1.0 + transitionIntensity * 0.5;
    
    // Snow particles slightly smaller
    if (uWeather > 0.5 && uWeather < 1.5) {
      gl_PointSize *= 0.7;
    }
    
    // Pass to fragment shader
    // Increased fade distance to ensure visibility from far camera (z=70)
    vAlpha = 1.0 - smoothstep(120.0, 180.0, -mvPosition.z);
    vDistFromCenter = length(pos.xz) / 40.0;
    vMorphProgress = stadiumToData;
    
    gl_Position = projectionMatrix * mvPosition;
  }
`

// Fragment Shader - Glowing particles with weather tinting
const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSecondaryColor;
  uniform float uTime;
  uniform float uWeather;
  
  varying float vAlpha;
  varying float vDistFromCenter;
  varying float vMorphProgress;
  varying float vWeatherEffect;
  
  void main() {
    // Soft circular particle
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    
    // Glow falloff
    float glow = 1.0 - dist * 2.0;
    glow = pow(glow, 2.5);
    
    // Color gradient: Stadium color -> Data color
    vec3 stadiumColor = uColor;
    vec3 dataColor = mix(uColor, vec3(1.0), 0.3); // Brighter in data form
    vec3 finalColor = mix(stadiumColor, dataColor, vMorphProgress);
    
    // Weather color tinting
    // Snow: Add cool blue tint
    if (uWeather > 0.5 && uWeather < 1.5) {
      vec3 snowTint = vec3(0.8, 0.9, 1.0);
      finalColor = mix(finalColor, snowTint, 0.3 * vWeatherEffect);
    }
    
    // Haze: Add warm orange tint (humidity/heat)
    if (uWeather > 1.5) {
      vec3 hazeTint = vec3(1.0, 0.95, 0.85);
      finalColor = mix(finalColor, hazeTint, 0.2 * vWeatherEffect);
    }
    
    // Hot white core
    finalColor = mix(finalColor, vec3(1.0), glow * 0.4);
    
    // Pulsing glow - multiply by 2.0 for bloom effect
    float pulse = sin(uTime * 2.0) * 0.1 + 0.9;
    finalColor *= 2.0; // Boost for bloom
    
    // Final alpha
    float alpha = glow * vAlpha * pulse;
    
    // Particles closer to center glow more during morph
    if (vMorphProgress > 0.3 && vDistFromCenter < 0.5) {
      alpha *= 1.0 + (1.0 - vDistFromCenter) * 0.5;
    }
    
    gl_FragColor = vec4(finalColor, alpha);
  }
`

export default function ParticleArena({ data }) {
  const pointsRef = useRef()
  const materialRef = useRef()
  const { mouse, viewport } = useThree()
  // Read scroll from Zustand store (set by ScrollHandler in App.jsx)
  const scrollOffset = useScrollStore((state) => state.scrollOffset)
  
  // Generate all geometry buffers
  const geometries = useMemo(() => {
    return generateGeometries(PARTICLE_COUNT, data)
  }, [data])
  
  // Create buffer geometry with morph targets
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    
    // Initial position (start at stadium)
    geo.setAttribute('position', new THREE.BufferAttribute(geometries.stadium.slice(), 3))
    
    // Morph targets
    geo.setAttribute('aStadium', new THREE.BufferAttribute(geometries.stadium, 3))
    geo.setAttribute('aData', new THREE.BufferAttribute(geometries.dataShape, 3))
    geo.setAttribute('aChaos', new THREE.BufferAttribute(geometries.chaos, 3))
    
    return geo
  }, [geometries])
  
  // Shader uniforms
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uBpm: { value: data.normalizedBpm || 0.5 },
    uAggression: { value: data.aggression || 0.5 },
    uChaos: { value: data.hasNonsense ? 1.0 : 0.0 },
    uWeather: { value: data.weatherUniform || 0.0 },
    uColor: { value: new THREE.Color(data.primaryHex || '#E03A3E') },
    uSecondaryColor: { value: new THREE.Color(data.secondaryHex || '#FFD520') },
    uMousePos: { value: new THREE.Vector3(0, 0, 0) },
    uMouseRadius: { value: 8.0 },
  }), [data])
  
  // GSAP transitions when data changes - Zero-Lag Strategy
  useEffect(() => {
    if (!materialRef.current) return
    
    const uniforms = materialRef.current.uniforms
    
    // Tween BPM
    gsap.to(uniforms.uBpm, {
      value: data.normalizedBpm || 0.5,
      duration: 0.8,
      ease: 'power2.inOut',
    })
    
    // Tween Aggression
    gsap.to(uniforms.uAggression, {
      value: data.aggression || 0.5,
      duration: 0.8,
      ease: 'power2.inOut',
    })
    
    // Tween Chaos
    gsap.to(uniforms.uChaos, {
      value: data.hasNonsense ? 1.0 : 0.0,
      duration: 0.5,
      ease: 'power2.out',
    })
    
    // Tween Weather
    gsap.to(uniforms.uWeather, {
      value: data.weatherUniform || 0.0,
      duration: 1.0,
      ease: 'power2.inOut',
    })
    
    // Tween Color (RGB components)
    const newColor = new THREE.Color(data.primaryHex || '#E03A3E')
    gsap.to(uniforms.uColor.value, {
      r: newColor.r,
      g: newColor.g,
      b: newColor.b,
      duration: 0.8,
      ease: 'power2.inOut',
    })
    
    const newSecondaryColor = new THREE.Color(data.secondaryHex || '#FFD520')
    gsap.to(uniforms.uSecondaryColor.value, {
      r: newSecondaryColor.r,
      g: newSecondaryColor.g,
      b: newSecondaryColor.b,
      duration: 0.8,
      ease: 'power2.inOut',
    })
  }, [data])
  
  // Animation loop
  useFrame((state) => {
    if (!materialRef.current) return
    
    const time = state.clock.elapsedTime
    
    // Update time
    materialRef.current.uniforms.uTime.value = time
    
    // Update scroll from Zustand store
    materialRef.current.uniforms.uScroll.value = scrollOffset
    
    // Mouse interaction - project mouse to 3D space
    const mouseX = (mouse.x * viewport.width) / 2
    const mouseZ = (mouse.y * viewport.height) / 2
    materialRef.current.uniforms.uMousePos.value.set(mouseX * 2, 10, mouseZ * 2)
  })
  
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
