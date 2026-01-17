import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useScroll } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'

/**
 * OverlayContent - The actual HUD content
 */
function OverlayContent({ data, scrollOffset }) {
  // Determine formation type based on year (older = more fluid/organic)
  const formation = data.year < 1950 ? 'FLUID' : 'RIGID'
  
  // Determine aggression level
  const getAggressionLevel = (aggression) => {
    if (aggression < 0.25) return 'MINIMAL'
    if (aggression < 0.5) return 'MODERATE'
    if (aggression < 0.75) return 'HIGH'
    return 'MAXIMUM'
  }
  
  // Determine current zone and content
  const getZoneContent = () => {
    if (scrollOffset < 0.25) {
      return {
        zone: 'ZONE_01',
        title: 'IDENTITY',
        primary: data.school.toUpperCase(),
        secondary: `EST. ${data.year}`,
        tertiary: data.conference,
        accent: data.primaryHex,
      }
    } else if (scrollOffset < 0.5) {
      return {
        zone: 'ZONE_02',
        title: 'FORMATION',
        primary: formation,
        secondary: data.year < 1950 ? 'VINTAGE PRECISION' : 'MILITARY PRECISION',
        tertiary: `BPM: ${data.bpm}`,
        accent: data.primaryHex,
      }
    } else if (scrollOffset < 0.75) {
      return {
        zone: 'ZONE_03',
        title: 'AGGRESSION',
        primary: getAggressionLevel(data.aggression),
        secondary: `TROPE COUNT: ${data.tropeCount}`,
        tertiary: data.hasNonsense ? 'CHAOS: ENABLED' : 'CHAOS: DISABLED',
        accent: data.primaryHex,
      }
    } else {
      return {
        zone: 'ZONE_04',
        title: 'SOUL',
        primary: data.songName?.toUpperCase() || 'FIGHT SONG',
        secondary: data.writers !== 'Unknown' ? `BY ${data.writers.toUpperCase()}` : 'TRADITIONAL',
        tertiary: data.hasRah ? 'SPIRIT: RAH!' : 'SPIRIT: STEADY',
        accent: data.primaryHex,
      }
    }
  }
  
  const content = getZoneContent()
  const progressPercent = Math.round(scrollOffset * 100)
  
  return (
    <div style={styles.container}>
      {/* Top Left - Zone Indicator */}
      <div style={styles.topLeft}>
        <div style={{ ...styles.zoneLabel, color: content.accent }}>
          {content.zone}
        </div>
        <div style={styles.zoneTitle}>{content.title}</div>
      </div>
      
      {/* Center - Main Content */}
      <div style={styles.center}>
        <div style={{ ...styles.primaryText, textShadow: `0 0 30px ${content.accent}, 0 0 60px ${content.accent}` }}>
          {content.primary}
        </div>
        <div style={styles.secondaryText}>
          {content.secondary}
        </div>
        <div style={{ ...styles.tertiaryText, color: content.accent }}>
          {content.tertiary}
        </div>
      </div>
      
      {/* Bottom Left - Progress */}
      <div style={styles.bottomLeft}>
        <div style={styles.progressLabel}>PROGRESS</div>
        <div style={styles.progressBar}>
          <div 
            style={{ 
              ...styles.progressFill, 
              width: `${progressPercent}%`,
              backgroundColor: content.accent,
              boxShadow: `0 0 10px ${content.accent}`,
            }} 
          />
        </div>
        <div style={styles.progressPercent}>{progressPercent}%</div>
      </div>
      
      {/* Bottom Right - Data Readout */}
      <div style={styles.bottomRight}>
        <div style={styles.dataRow}>
          <span style={styles.dataLabel}>BPM</span>
          <span style={styles.dataValue}>{data.bpm}</span>
        </div>
        <div style={styles.dataRow}>
          <span style={styles.dataLabel}>DUR</span>
          <span style={styles.dataValue}>{data.duration}s</span>
        </div>
        <div style={styles.dataRow}>
          <span style={styles.dataLabel}>AGG</span>
          <span style={{ ...styles.dataValue, color: content.accent }}>
            {Math.round(data.aggression * 100)}%
          </span>
        </div>
      </div>
      
      {/* Corner Brackets */}
      <div style={{ ...styles.cornerBracket, ...styles.topLeftBracket, borderColor: content.accent }} />
      <div style={{ ...styles.cornerBracket, ...styles.topRightBracket, borderColor: content.accent }} />
      <div style={{ ...styles.cornerBracket, ...styles.bottomLeftBracket, borderColor: content.accent }} />
      <div style={{ ...styles.cornerBracket, ...styles.bottomRightBracket, borderColor: content.accent }} />
      
      {/* Scan Lines Effect */}
      <div style={styles.scanLines} />
    </div>
  )
}

/**
 * Smart HUD Overlay
 * Wraps content and portals to document body
 * Uses useScroll from drei to get scroll position
 */
export default function Overlay({ data }) {
  const scroll = useScroll()
  const [scrollOffset, setScrollOffset] = useState(0)
  const [mounted, setMounted] = useState(false)
  
  // Ensure we only render portal after mount (SSR safety)
  useEffect(() => {
    setMounted(true)
  }, [])
  
  // Update scroll offset in animation frame
  useFrame(() => {
    setScrollOffset(scroll.offset)
  })
  
  // Don't render until mounted
  if (!mounted) return null
  
  // Portal the overlay to document body
  return createPortal(
    <OverlayContent data={data} scrollOffset={scrollOffset} />,
    document.body
  )
}

const styles = {
  container: {
    position: 'fixed',
    inset: 0,
    pointerEvents: 'none',
    fontFamily: '"JetBrains Mono", "Fira Code", "SF Mono", monospace',
    color: 'rgba(255, 255, 255, 0.9)',
    zIndex: 1000,
    padding: '40px',
  },
  
  // Top Left
  topLeft: {
    position: 'absolute',
    top: '100px',
    left: '40px',
  },
  zoneLabel: {
    fontSize: '11px',
    letterSpacing: '4px',
    marginBottom: '4px',
    opacity: 0.8,
  },
  zoneTitle: {
    fontSize: '14px',
    letterSpacing: '6px',
    fontWeight: 300,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  
  // Center
  center: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    textAlign: 'center',
  },
  primaryText: {
    fontSize: '48px',
    fontWeight: 700,
    letterSpacing: '8px',
    marginBottom: '16px',
    color: '#fff',
  },
  secondaryText: {
    fontSize: '14px',
    letterSpacing: '4px',
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: '8px',
  },
  tertiaryText: {
    fontSize: '12px',
    letterSpacing: '3px',
    opacity: 0.8,
  },
  
  // Bottom Left
  bottomLeft: {
    position: 'absolute',
    bottom: '80px',
    left: '40px',
  },
  progressLabel: {
    fontSize: '10px',
    letterSpacing: '3px',
    color: 'rgba(255, 255, 255, 0.5)',
    marginBottom: '8px',
  },
  progressBar: {
    width: '150px',
    height: '2px',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: '8px',
  },
  progressFill: {
    height: '100%',
    transition: 'width 0.1s ease-out',
  },
  progressPercent: {
    fontSize: '11px',
    letterSpacing: '2px',
    color: 'rgba(255, 255, 255, 0.6)',
  },
  
  // Bottom Right
  bottomRight: {
    position: 'absolute',
    bottom: '80px',
    right: '40px',
    textAlign: 'right',
  },
  dataRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '16px',
    marginBottom: '4px',
  },
  dataLabel: {
    fontSize: '10px',
    letterSpacing: '2px',
    color: 'rgba(255, 255, 255, 0.4)',
  },
  dataValue: {
    fontSize: '12px',
    letterSpacing: '1px',
    fontWeight: 600,
    minWidth: '40px',
  },
  
  // Corner Brackets
  cornerBracket: {
    position: 'absolute',
    width: '30px',
    height: '30px',
    borderStyle: 'solid',
    borderWidth: '1px',
    opacity: 0.4,
  },
  topLeftBracket: {
    top: '20px',
    left: '20px',
    borderRight: 'none',
    borderBottom: 'none',
  },
  topRightBracket: {
    top: '20px',
    right: '20px',
    borderLeft: 'none',
    borderBottom: 'none',
  },
  bottomLeftBracket: {
    bottom: '20px',
    left: '20px',
    borderRight: 'none',
    borderTop: 'none',
  },
  bottomRightBracket: {
    bottom: '20px',
    right: '20px',
    borderLeft: 'none',
    borderTop: 'none',
  },
  
  // Scan Lines
  scanLines: {
    position: 'absolute',
    inset: 0,
    background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 0, 0, 0.03) 2px, rgba(0, 0, 0, 0.03) 4px)',
    pointerEvents: 'none',
  },
}
