// Hardcoded official school colors (primary color)
// Research from official university branding guidelines

export const schoolColors = {
  // SEC
  'Alabama': '#9E1B32',
  'Auburn': '#0C2340',
  'Georgia': '#BA0C2F',
  'Florida': '#0021A5',
  'LSU': '#461D7C',
  'Tennessee': '#FF8200',
  'Texas A&M': '#500000',
  'Ole Miss': '#CE1126',
  'Mississippi State': '#660000',
  'Arkansas': '#9D2235',
  'South Carolina': '#73000A',
  'Kentucky': '#0033A0',
  'Vanderbilt': '#CFAE70',
  'Missouri': '#F1B82D',
  
  // Big Ten
  'Ohio State': '#BB0000',
  'Michigan': '#00274C',
  'Penn State': '#041E42',
  'Wisconsin': '#C5050C',
  'Iowa': '#FFCD00',
  'Nebraska': '#E41C38',
  'Minnesota': '#7A0019',
  'Illinois': '#E84A27',
  'Northwestern': '#4E2A84',
  'Purdue': '#CEB888',
  'Indiana': '#990000',
  'Michigan State': '#18453B',
  'Maryland': '#E03A3E',
  'Rutgers': '#CC0033',
  'USC': '#990000',
  'UCLA': '#2D68C4',
  'Oregon': '#154733',
  'Washington': '#4B2E83',
  
  // Big 12
  'Texas': '#BF5700',
  'Oklahoma': '#841617',
  'Oklahoma State': '#FF6600',
  'Kansas': '#0051BA',
  'Kansas State': '#512888',
  'Iowa State': '#C8102E',
  'Baylor': '#154734',
  'TCU': '#4D1979',
  'West Virginia': '#002855',
  'Cincinnati': '#E00122',
  'Houston': '#C8102E',
  'BYU': '#002E5D',
  'UCF': '#BA9B37',
  'Arizona': '#CC0033',
  'Arizona State': '#8C1D40',
  'Colorado': '#CFB87C',
  'Utah': '#CC0000',
  
  // ACC
  'Clemson': '#F56600',
  'Florida State': '#782F40',
  'Miami': '#F47321',
  'North Carolina': '#7BAFD4',
  'NC State': '#CC0000',
  'Virginia': '#232D4B',
  'Virginia Tech': '#660000',
  'Duke': '#003087',
  'Wake Forest': '#9E7E38',
  'Louisville': '#AD0000',
  'Pittsburgh': '#003594',
  'Syracuse': '#F76900',
  'Boston College': '#98002E',
  'Georgia Tech': '#B3A369',
  
  // Independent
  'Notre Dame': '#0C2340',
  'Army': '#000000',
}

// Secondary colors for potential dual-color schemes
export const schoolSecondaryColors = {
  'Alabama': '#FFFFFF',
  'Auburn': '#F26522',
  'Georgia': '#000000',
  'Florida': '#FA4616',
  'LSU': '#FDD023',
  'Tennessee': '#FFFFFF',
  'Texas A&M': '#FFFFFF',
  'Ole Miss': '#14213D',
  'Mississippi State': '#FFFFFF',
  'Arkansas': '#FFFFFF',
  'South Carolina': '#000000',
  'Kentucky': '#FFFFFF',
  'Vanderbilt': '#000000',
  'Missouri': '#000000',
  'Ohio State': '#666666',
  'Michigan': '#FFCB05',
  'Penn State': '#FFFFFF',
  'Wisconsin': '#FFFFFF',
  'Iowa': '#000000',
  'Nebraska': '#FFFFFF',
  'Minnesota': '#FFCC33',
  'Illinois': '#13294B',
  'Northwestern': '#FFFFFF',
  'Purdue': '#000000',
  'Indiana': '#FFFFFF',
  'Michigan State': '#FFFFFF',
  'Maryland': '#FFD520',
  'Rutgers': '#FFFFFF',
  'USC': '#FFC72C',
  'UCLA': '#FFD100',
  'Oregon': '#FEE123',
  'Washington': '#B7A57A',
  'Texas': '#FFFFFF',
  'Oklahoma': '#FFFFFF',
  'Oklahoma State': '#000000',
  'Kansas': '#E8000D',
  'Kansas State': '#FFFFFF',
  'Iowa State': '#F1BE48',
  'Baylor': '#FFB81C',
  'TCU': '#A3A9AC',
  'West Virginia': '#EAAA00',
  'Cincinnati': '#000000',
  'Houston': '#FFFFFF',
  'BYU': '#FFFFFF',
  'UCF': '#000000',
  'Arizona': '#003366',
  'Arizona State': '#FFC627',
  'Colorado': '#000000',
  'Utah': '#FFFFFF',
  'Clemson': '#522D80',
  'Florida State': '#CEB888',
  'Miami': '#005030',
  'North Carolina': '#FFFFFF',
  'NC State': '#FFFFFF',
  'Virginia': '#F84C1E',
  'Virginia Tech': '#CF4420',
  'Duke': '#FFFFFF',
  'Wake Forest': '#000000',
  'Louisville': '#000000',
  'Pittsburgh': '#FFB81C',
  'Syracuse': '#FFFFFF',
  'Boston College': '#BC9B6A',
  'Georgia Tech': '#003057',
  'Notre Dame': '#C99700',
  'Army': '#D4AF37',
}

export function getSchoolColor(schoolName) {
  return schoolColors[schoolName] || '#FFFFFF'
}

export function getSchoolSecondaryColor(schoolName) {
  return schoolSecondaryColors[schoolName] || '#000000'
}

// Convert hex to THREE.js Color-compatible RGB array (0-1 range)
export function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (result) {
    return [
      parseInt(result[1], 16) / 255,
      parseInt(result[2], 16) / 255,
      parseInt(result[3], 16) / 255,
    ]
  }
  return [1, 1, 1] // Default white
}
