import React, { Suspense, useState, useEffect, useRef, useCallback } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import Experience from './components/Experience'
import SchoolSelector from './components/SchoolSelector'
import OverlayHUD from './components/OverlayHUD'
import { parseCSV } from './utils/dataParser'
import { useScrollStore } from './stores/useScrollStore'

// Custom scroll handler that updates Zustand store
function ScrollHandler() {
  const setScrollOffset = useScrollStore((state) => state.setScrollOffset)
  
  useEffect(() => {
    const handleScroll = () => {
      const scrollContainer = document.getElementById('scroll-container')
      if (scrollContainer) {
        const scrollTop = scrollContainer.scrollTop
        const scrollHeight = scrollContainer.scrollHeight - scrollContainer.clientHeight
        const offset = scrollHeight > 0 ? scrollTop / scrollHeight : 0
        setScrollOffset(Math.min(1, Math.max(0, offset)))
      }
    }
    
    const scrollContainer = document.getElementById('scroll-container')
    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', handleScroll, { passive: true })
      // Initial call
      handleScroll()
    }
    
    return () => {
      if (scrollContainer) {
        scrollContainer.removeEventListener('scroll', handleScroll)
      }
    }
  }, [setScrollOffset])
  
  return null
}

// Scene component that reads scroll from Zustand
function Scene({ data }) {
  return (
    <>
      <color attach="background" args={['#050505']} />
      <Suspense fallback={null}>
        <Experience data={data} />
      </Suspense>
      <EffectComposer>
        <Bloom
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
          intensity={2.0}
          radius={0.8}
        />
      </EffectComposer>
    </>
  )
}

export default function App() {
  const [data, setData] = useState(null)
  const [selectedSchool, setSelectedSchool] = useState('Maryland')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    parseCSV('/data/fight-songs-updated.csv')
      .then((parsed) => {
        setData(parsed)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Failed to load data:', err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return <div className="loading">Loading</div>
  }

  if (!data) {
    return <div className="loading">Failed to load data</div>
  }

  const schoolData = data.find((d) => d.school === selectedSchool) || data[0]

  return (
    <div className="app-container">
      {/* Scroll Handler */}
      <ScrollHandler />
      
      {/* Scrollable container - this drives the animation */}
      <div id="scroll-container" className="scroll-container">
        <div className="scroll-content">
          {/* Empty scrollable content - 5 pages worth */}
        </div>
      </div>
      
      {/* Fixed Canvas behind scroll container */}
      <Canvas
        className="canvas-fixed"
        gl={{ antialias: true, alpha: false }}
        dpr={[1, 2]}
        camera={{ position: [0, 40, 70], fov: 60, near: 0.1, far: 200 }}
        eventSource={document.getElementById('root')}
        eventPrefix="client"
      >
        <Scene data={schoolData} />
      </Canvas>
      
      {/* UI Overlays */}
      <SchoolSelector
        schools={data.map((d) => d.school)}
        selected={selectedSchool}
        onChange={setSelectedSchool}
      />
      
      <OverlayHUD data={schoolData} />
      
      <div className="scroll-hint">↓ Scroll to explore ↓</div>
    </div>
  )
}
