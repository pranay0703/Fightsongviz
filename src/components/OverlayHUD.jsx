import React from 'react'
import { useScrollStore } from '../stores/useScrollStore'

/**
 * THE SONIC COLISEUM - HUD Overlay
 * 
 * Displays contextual information as the stadium morphs into data:
 * - Zone 1: THE ARENA (Stadium architecture)
 * - Zone 2: THE DISSOLUTION (Transition)
 * - Zone 3: THE DATA (Sculpture visualization)
 * - Zone 4: THE SOUL (Chaos/Spirit)
 * 
 * Also displays:
 * - Weather indicator (Snow/Haze/Clear based on geography)
 * - Aggression yard lines (0-10)
 * - Drive path complexity
 */

export default function OverlayHUD({ data }) {
  const scrollOffset = useScrollStore((state) => state.scrollOffset)
  
  // Determine stadium type based on conference
  const getStadiumType = () => {
    const conf = data.conference
    if (conf === 'SEC' || conf === 'Big 12') return 'SQUARE COLISEUM'
    if (conf === 'Pac-12' || conf === 'Independent') return 'SPIRAL ARENA'
    return 'CIRCULAR BOWL'
  }
  
  // Determine data sculpture type
  const getDataType = () => {
    if (data.aggression > 0.6) return 'VORTEX'
    return 'PULSE SPHERE'
  }
  
  // Get weather icon/label
  const getWeatherDisplay = () => {
    switch (data.weatherType) {
      case 'snow':
        return { icon: '❄', label: 'SNOW', color: '#88ccff' }
      case 'haze':
        return { icon: '☀', label: 'HAZE', color: '#ffaa44' }
      case 'clear':
      default:
        return { icon: '★', label: 'CLEAR', color: '#ffffff' }
    }
  }
  
  // Get drive path complexity
  const getDriveComplexity = () => {
    if (data.duration < 40) return { label: 'STRAIGHT', level: 1 }
    if (data.duration < 60) return { label: 'CURVED', level: 2 }
    return { label: 'WINDING', level: 3 }
  }
  
  // Get zone content based on scroll
  const getZoneContent = () => {
    // Phase 00: Intro (0% - 10% scroll)
    if (scrollOffset < 0.1) {
      return {
        zone: 'THE BLUEPRINT',
        phase: '00',
        primary: 'SYSTEM ONLINE',
        secondary: 'INITIALIZING TWIN...',
        tertiary: 'SCROLL TO BEGIN',
        accent: data.primaryHex,
        description: 'AWAITING USER INPUT',
        isIntro: true
      }
    } else if (scrollOffset < 0.3) {
      return {
        zone: 'THE ARENA',
        phase: '01',
        primary: data.school.toUpperCase(),
        secondary: getStadiumType(),
        tertiary: `${data.conference} CONFERENCE`,
        accent: data.primaryHex,
        description: '10,000 PARTICLES FORMING ARCHITECTURE',
        isIntro: false // Hide legend in phase 01 so it's not cluttered
      }
    } else if (scrollOffset < 0.6) {
      // ... existing code ...
      return {
        zone: 'THE FIELD',
        phase: '02',
        primary: 'HOLO-FIELD',
        secondary: `AGGRESSION: ${data.aggressionLines || 0}/10 YARDS`,
        tertiary: `DRIVE: ${getDriveComplexity().label}`,
        accent: data.primaryHex,
        description: 'DATA DASHBOARD ACTIVATED'
      }
    } else if (scrollOffset < 0.85) {
      return {
        zone: 'THE DATA',
        phase: '03',
        primary: getDataType(),
        secondary: `BPM: ${data.bpm} • AGG: ${Math.round(data.aggression * 100)}%`,
        tertiary: data.songName?.toUpperCase() || 'FIGHT SONG',
        accent: data.primaryHex,
        description: 'SONG METRICS VISUALIZED'
      }
    } else {
      return {
        zone: 'THE SOUL',
        phase: '04',
        primary: data.hasNonsense ? 'CHAOS' : 'SPIRIT',
        secondary: data.hasNonsense ? 'NONSENSE ACTIVATED' : 'PURE ENERGY',
        tertiary: `EST. ${data.year}`,
        accent: data.primaryHex,
        description: data.hasNonsense ? 'PARTICLES SCATTER' : 'UNIFIED FORM'
      }
    }
  }
  
  const content = getZoneContent()
  const progressPercent = Math.round(scrollOffset * 100)
  const weather = getWeatherDisplay()
  const drive = getDriveComplexity()
  
  return (
    <div style={styles.container}>
      {/* Top Left - Phase Indicator */}
      <div style={styles.topLeft}>
        <div style={{ ...styles.phaseNumber, color: content.accent }}>
          {content.phase}
        </div>
        <div style={styles.zoneName}>{content.zone}</div>
        <div style={styles.description}>{content.description}</div>
      </div>

      {/* Intro Legend - Only visible in Zone 00 */}
      {content.isIntro && (
        <div style={styles.introLegend}>
          <div style={styles.legendTitle}>VISUALIZATION KEY</div>
          <div style={{...styles.legendItem, marginBottom: '20px'}}>
            <span style={styles.legendDesc}>
              You are looking at a "Digital Twin" of the fight song. The 10,000 particles you see are generated from real musical data.
            </span>
          </div>
          
          <div style={styles.legendTitle}>HOW TO READ IT</div>
          
          <div style={styles.legendItem}>
            <span style={styles.legendLabel}>SHAPE (STADIUM)</span>
            <span style={styles.legendDesc}>The stadium architecture changes based on the school's <strong style={{color: 'white'}}>Conference</strong>.</span>
            <span style={styles.legendSub}>Example: Big Ten = Bowl, SEC = Square.</span>
          </div>

          <div style={{...styles.legendItem, marginTop: '8px'}}>
            <span style={styles.legendLabel}>COLOR</span>
            <span style={styles.legendDesc}>The neon glow is the school's official <strong style={{color: 'white'}}>Primary Color</strong>.</span>
          </div>

          <div style={{...styles.legendItem, marginTop: '8px'}}>
            <span style={styles.legendLabel}>PULSE</span>
            <span style={styles.legendDesc}>The entire structure breathes in sync with the song's <strong style={{color: 'white'}}>BPM (Tempo)</strong>.</span>
          </div>
          
          <div style={{...styles.legendItem, marginTop: '8px'}}>
            <span style={styles.legendLabel}>FIELD (DATA)</span>
            <span style={styles.legendDesc}>The holographic yard lines show the song's <strong style={{color: 'white'}}>Aggression</strong> (0-10).</span>
          </div>
        </div>
      )}
      
      {/* Top Right - Weather & Geography */}
      <div style={styles.topRight}>
        <div style={styles.weatherContainer}>
          <span style={{ ...styles.weatherIcon, color: weather.color }}>
            {weather.icon}
          </span>
          <span style={{ ...styles.weatherLabel, color: weather.color }}>
            {weather.label}
          </span>
        </div>
        <div style={styles.conferenceGeo}>
          {data.conference}
        </div>
      </div>
      
      {/* Center - Main Content */}
      <div style={styles.center}>
        <div style={{ 
          ...styles.primaryText, 
          textShadow: `0 0 40px ${content.accent}, 0 0 80px ${content.accent}, 0 0 120px ${content.accent}`,
          color: content.accent 
        }}>
          {content.primary}
        </div>
        <div style={styles.secondaryText}>
          {content.secondary}
        </div>
        <div style={{ ...styles.tertiaryText, color: content.accent }}>
          {content.tertiary}
        </div>
      </div>
      
      {/* Bottom Left - Morph Progress */}
      <div style={styles.bottomLeft}>
        <div style={styles.progressLabel}>MORPH PROGRESS</div>
        <div style={styles.progressBar}>
          <div 
            style={{ 
              ...styles.progressFill, 
              width: `${progressPercent}%`,
              backgroundColor: content.accent,
              boxShadow: `0 0 15px ${content.accent}`,
            }} 
          />
        </div>
        <div style={styles.progressPercent}>{progressPercent}%</div>
      </div>
      
      {/* Bottom Right - Particle Stats */}
      <div style={styles.bottomRight}>
        <div style={styles.statLabel}>PARTICLES</div>
        <div style={{ ...styles.statValue, color: content.accent }}>10,000</div>
        
        {/* Yard Lines Indicator (Aggression) */}
        <div style={styles.yardLinesContainer}>
          <div style={styles.dataLabel}>AGGRESSION</div>
          <div style={styles.yardLines}>
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                style={{
                  ...styles.yardLine,
                  backgroundColor: i < (data.aggressionLines || 0) 
                    ? content.accent 
                    : 'rgba(255,255,255,0.1)',
                  boxShadow: i < (data.aggressionLines || 0) 
                    ? `0 0 5px ${content.accent}` 
                    : 'none',
                }}
              />
            ))}
          </div>
        </div>
        
        <div style={styles.dataRow}>
          <span style={styles.dataLabel}>BPM</span>
          <span style={styles.dataValue}>{data.bpm}</span>
        </div>
        <div style={styles.dataRow}>
          <span style={styles.dataLabel}>DRIVE</span>
          <span style={styles.dataValue}>{drive.label}</span>
        </div>
        <div style={styles.dataRow}>
          <span style={styles.dataLabel}>RIVALRY</span>
          <span style={{ ...styles.dataValue, color: data.hasOpponents ? '#ff4444' : '#666' }}>
            {data.hasOpponents ? 'YES' : 'NO'}
          </span>
        </div>
        <div style={styles.dataRow}>
          <span style={styles.dataLabel}>CHAOS</span>
          <span style={{ ...styles.dataValue, color: data.hasNonsense ? '#00ff00' : '#666' }}>
            {data.hasNonsense ? 'ON' : 'OFF'}
          </span>
        </div>
      </div>
      
      {/* Corner Brackets */}
      <div style={{ ...styles.cornerBracket, ...styles.topLeftBracket, borderColor: content.accent }} />
      <div style={{ ...styles.cornerBracket, ...styles.topRightBracket, borderColor: content.accent }} />
      <div style={{ ...styles.cornerBracket, ...styles.bottomLeftBracket, borderColor: content.accent }} />
      <div style={{ ...styles.cornerBracket, ...styles.bottomRightBracket, borderColor: content.accent }} />
      
      {/* Scan Lines */}
      <div style={styles.scanLines} />
    </div>
  )
}

const styles = {
  container: {
    position: 'fixed',
    inset: 0,
    pointerEvents: 'none',
    fontFamily: '"JetBrains Mono", "Fira Code", "SF Mono", monospace',
    color: 'rgba(255, 255, 255, 0.9)',
    zIndex: 100,
    padding: '40px',
  },
  
  // Top Left - Phase
  topLeft: {
    position: 'absolute',
    top: '100px',
    left: '40px',
  },
  phaseNumber: {
    fontSize: '64px',
    fontWeight: 800,
    lineHeight: 1,
    opacity: 0.3,
  },
  zoneName: {
    fontSize: '18px',
    letterSpacing: '8px',
    fontWeight: 600,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: '-10px',
  },
  description: {
    fontSize: '10px',
    letterSpacing: '2px',
    color: 'rgba(255, 255, 255, 0.4)',
    marginTop: '8px',
  },
  
  // Top Right - Weather
  topRight: {
    position: 'absolute',
    top: '100px',
    right: '40px',
    textAlign: 'right',
  },
  weatherContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: '10px',
    marginBottom: '8px',
  },
  weatherIcon: {
    fontSize: '24px',
  },
  weatherLabel: {
    fontSize: '14px',
    letterSpacing: '3px',
    fontWeight: 600,
  },
  conferenceGeo: {
    fontSize: '10px',
    letterSpacing: '2px',
    color: 'rgba(255, 255, 255, 0.4)',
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
    fontSize: '72px',
    fontWeight: 800,
    letterSpacing: '16px',
    marginBottom: '16px',
  },
  secondaryText: {
    fontSize: '16px',
    letterSpacing: '6px',
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: '12px',
  },
  tertiaryText: {
    fontSize: '14px',
    letterSpacing: '4px',
    opacity: 0.8,
  },
  
  // Bottom Left - Progress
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
    width: '200px',
    height: '3px',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: '8px',
    borderRadius: '2px',
  },
  progressFill: {
    height: '100%',
    borderRadius: '2px',
    transition: 'width 0.1s ease-out',
  },
  progressPercent: {
    fontSize: '24px',
    letterSpacing: '2px',
    fontWeight: 600,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  
  // Bottom Right - Stats
  bottomRight: {
    position: 'absolute',
    bottom: '80px',
    right: '40px',
    textAlign: 'right',
  },
  statLabel: {
    fontSize: '10px',
    letterSpacing: '3px',
    color: 'rgba(255, 255, 255, 0.4)',
  },
  statValue: {
    fontSize: '32px',
    fontWeight: 700,
    letterSpacing: '2px',
    marginBottom: '12px',
  },
  
  // Yard Lines (Aggression Meter)
  yardLinesContainer: {
    marginBottom: '12px',
  },
  yardLines: {
    display: 'flex',
    gap: '3px',
    justifyContent: 'flex-end',
    marginTop: '4px',
  },
  yardLine: {
    width: '12px',
    height: '20px',
    borderRadius: '2px',
    transition: 'all 0.3s ease',
  },
  
  dataRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '20px',
    marginBottom: '6px',
  },
  dataLabel: {
    fontSize: '11px',
    letterSpacing: '2px',
    color: 'rgba(255, 255, 255, 0.4)',
  },
  dataValue: {
    fontSize: '14px',
    letterSpacing: '1px',
    fontWeight: 600,
    minWidth: '50px',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  
  // Corner Brackets
  cornerBracket: {
    position: 'absolute',
    width: '40px',
    height: '40px',
    borderStyle: 'solid',
    borderWidth: '2px',
    opacity: 0.5,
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
    background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 0, 0, 0.02) 2px, rgba(0, 0, 0, 0.02) 4px)',
    pointerEvents: 'none',
  },

  // Intro Legend
  introLegend: {
    position: 'absolute',
    top: '200px',
    left: '40px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    paddingLeft: '15px',
    borderLeft: '2px solid rgba(255, 255, 255, 0.1)',
  },
  legendTitle: {
    fontSize: '10px',
    letterSpacing: '2px',
    fontWeight: 700,
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: '4px',
  },
  legendItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  legendLabel: {
    fontSize: '9px',
    letterSpacing: '1px',
    color: 'rgba(255, 255, 255, 0.4)',
  },
  legendValue: {
    fontSize: '11px',
    letterSpacing: '1px',
    fontWeight: 600,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  legendDesc: {
    fontSize: '10px',
    lineHeight: '1.4',
    color: 'rgba(255, 255, 255, 0.7)',
    maxWidth: '200px',
  },
  legendSub: {
    fontSize: '9px',
    color: 'rgba(255, 255, 255, 0.5)',
    fontStyle: 'italic',
    marginTop: '2px',
  },
}
