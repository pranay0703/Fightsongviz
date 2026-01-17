import Papa from 'papaparse'
import { getSchoolColor, getSchoolSecondaryColor, hexToRgb } from './schoolColors'

// BPM range in the dataset (approximately)
const BPM_MIN = 116
const BPM_MAX = 172

// Year range for precision calculation
const YEAR_OLD_THRESHOLD = 1950

// Conference geography for weather
const NORTH_CONFERENCES = ['Big Ten', 'ACC']
const SOUTH_CONFERENCES = ['SEC', 'Big 12']
const WEST_CONFERENCES = ['Pac-12']

/**
 * Parse the fight songs CSV and normalize values for visualization
 */
export async function parseCSV(url) {
  return new Promise((resolve, reject) => {
    Papa.parse(url, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsed = results.data
          .filter((row) => row.school && row.school.trim() !== '')
          .map((row) => normalizeSchoolData(row))
        resolve(parsed)
      },
      error: (error) => {
        reject(error)
      },
    })
  })
}

/**
 * Generate a drive path based on song duration
 * Short songs: Straight line to endzone
 * Long songs: Winding snake path
 * Returns array of [x, y, z] points for CatmullRomLine
 */
function generateDrivePath(duration) {
  const points = []
  const fieldLength = 90 // -45 to +45 yards
  const fieldWidth = 40  // -20 to +20 sideline to sideline
  
  // Complexity based on duration
  // Short (<40s): 2-3 points (straight)
  // Medium (40-60s): 4-5 points (slight curves)
  // Long (>60s): 6-8 points (winding snake)
  let complexity
  if (duration < 40) {
    complexity = 2
  } else if (duration < 60) {
    complexity = 4
  } else {
    complexity = 8
  }
  
  // Generate waypoints from start zone to end zone
  for (let i = 0; i <= complexity; i++) {
    const t = i / complexity
    const z = -45 + t * fieldLength // -45 to +45
    
    // Add lateral movement for longer songs (snake pattern)
    let x = 0
    if (complexity > 2) {
      // Sinusoidal snake pattern
      const amplitude = (complexity / 8) * (fieldWidth / 3)
      x = Math.sin(t * Math.PI * (complexity / 2)) * amplitude
    }
    
    const y = 0.2 // Slightly above field surface
    points.push([x, y, z])
  }
  
  return points
}

/**
 * Determine weather type based on conference geography
 * North: Snow particles
 * South: Haze/Humidity
 * West: Clear/Starry
 */
function getWeatherType(conference) {
  if (NORTH_CONFERENCES.includes(conference)) {
    return 'snow'
  } else if (SOUTH_CONFERENCES.includes(conference)) {
    return 'haze'
  } else if (WEST_CONFERENCES.includes(conference)) {
    return 'clear'
  }
  // Default for independents or unknown
  return 'clear'
}

/**
 * Get weather uniform value for shader
 * 0 = clear, 1 = snow, 2 = haze
 */
function getWeatherUniform(weatherType) {
  switch (weatherType) {
    case 'snow': return 1.0
    case 'haze': return 2.0
    case 'clear':
    default: return 0.0
  }
}

/**
 * Normalize a single school's data for shader consumption
 */
function normalizeSchoolData(row) {
  const school = row.school.trim()
  const conference = row.conference || 'Independent'
  const bpm = parseInt(row.bpm, 10) || 130
  const year = parseInt(row.year, 10) || 1950
  const numberOfFights = parseInt(row.number_fights, 10) || 1
  const duration = parseInt(row.sec_duration, 10) || 45
  
  // Primary color from hardcoded mapping
  const primaryHex = getSchoolColor(school)
  const secondaryHex = getSchoolSecondaryColor(school)
  
  // Normalize BPM to 0-1 range
  const normalizedBpm = Math.max(0, Math.min(1, (bpm - BPM_MIN) / (BPM_MAX - BPM_MIN)))
  
  // Year -> Precision: older songs have more "vintage imperfection"
  const precision = year < YEAR_OLD_THRESHOLD ? 0.3 : 0.0
  
  // number_fights -> spikeFactor (1-3 in data -> 0-1)
  const spikeFactor = Math.max(0, Math.min(1, (numberOfFights - 1) / 2))
  
  // Boolean flags
  const hasNonsense = row.nonsense === 'Yes'
  const hasRah = row.rah === 'Yes'
  const hasSpelling = row.spelling === 'Yes'
  const hasOpponents = row.opponents === 'Yes' // For rivalry sideline spikes
  
  // Trope count for overall "aggression" (higher = more intense)
  const tropeCount = parseInt(row.trope_count, 10) || 0
  const aggression = Math.max(0, Math.min(1, tropeCount / 11)) // Max is 11 in data
  
  // Aggression scaled to 0-10 for yard lines (how many lines glow)
  const aggressionLines = Math.round(aggression * 10)
  
  // Generate drive path based on duration
  const drivePath = generateDrivePath(duration)
  
  // Weather based on conference geography
  const weatherType = getWeatherType(conference)
  const weatherUniform = getWeatherUniform(weatherType)
  
  return {
    // Raw data
    school,
    conference,
    songName: row.song_name,
    writers: row.writers,
    year,
    bpm,
    duration,
    numberOfFights,
    
    // Colors (hex and RGB arrays for shaders)
    primaryHex,
    secondaryHex,
    primaryRgb: hexToRgb(primaryHex),
    secondaryRgb: hexToRgb(secondaryHex),
    
    // Normalized values for shaders (0-1 range)
    normalizedBpm,
    precision,
    spikeFactor,
    aggression,
    
    // Holo-Field data
    aggressionLines,     // 0-10 for yard line glow
    drivePath,           // Array of [x,y,z] waypoints
    hasOpponents,        // For rivalry sideline spikes
    
    // Weather
    weatherType,         // 'snow', 'haze', or 'clear'
    weatherUniform,      // 0, 1, or 2 for shader
    
    // Boolean flags
    hasNonsense,
    hasRah,
    hasSpelling,
    
    // Raw trope count
    tropeCount,
  }
}

export default parseCSV
