// Safety Engine & AI Risk Prediction Model for AURA Safety

// Default center coordinates (e.g. Metro City Center)
export const DEFAULT_LOCATION = {
  lat: 40.7128,
  lng: -74.0060,
  address: "Downtown Metro Avenue, Central District",
  city: "New York, NY"
};

// Mock Safe Havens near user
export const MOCK_SAFE_HAVENS = [
  {
    id: 'sh-1',
    name: 'Central Metro Police Command 1st Precinct',
    type: 'police',
    distance: '0.3 km',
    lat: 40.7145,
    lng: -74.0040,
    phone: '911 / 212-555-0199',
    open24h: true,
    verified: true,
    address: '128 Centre St, New York'
  },
  {
    id: 'sh-2',
    name: 'St. Jude 24/7 Emergency Hospital & Safe Shelter',
    type: 'hospital',
    distance: '0.6 km',
    lat: 40.7100,
    lng: -74.0090,
    phone: '212-555-0144',
    open24h: true,
    verified: true,
    address: '45 Hospital Plaza'
  },
  {
    id: 'sh-3',
    name: 'Guardian 24/7 Verified Women Haven & Cafe',
    type: 'haven',
    distance: '0.2 km',
    lat: 40.7135,
    lng: -74.0080,
    phone: '212-555-7890',
    open24h: true,
    verified: true,
    address: '89 Main Street'
  },
  {
    id: 'sh-4',
    name: 'CVS 24-Hour Pharmacy & Lighted Transit Hub',
    type: 'pharmacy',
    distance: '0.4 km',
    lat: 40.7115,
    lng: -74.0020,
    phone: '212-555-3211',
    open24h: true,
    verified: true,
    address: '210 Broadway'
  }
];

// Mock Danger / Unsafe Heatmap Circles
export const MOCK_HEATMAP_ZONES = [
  {
    id: 'zone-1',
    lat: 40.7160,
    lng: -74.0010,
    radius: 320,
    riskLevel: 'HIGH',
    riskScore: 84,
    reason: 'Poor street lighting, 3 recent harassment reports',
    color: '#ff2e63'
  },
  {
    id: 'zone-2',
    lat: 40.7085,
    lng: -74.0120,
    radius: 280,
    riskLevel: 'MEDIUM',
    riskScore: 62,
    reason: 'Isolated alleyways, low pedestrian density after 10 PM',
    color: '#ff9900'
  },
  {
    id: 'zone-3',
    lat: 40.7180,
    lng: -74.0110,
    radius: 400,
    riskLevel: 'HIGH',
    riskScore: 79,
    reason: 'Under construction area, CCTV offline',
    color: '#ff2e63'
  }
];

// Calculate AI Safety Score (0 to 100) based on factors
export function calculateSafetyScore(params = {}) {
  const {
    timeHour = new Date().getHours(),
    streetLighting = 85, // 0 to 100
    crowdDensity = 70, // 0 to 100
    recentIncidents = 1 // count in area
  } = params;

  let baseScore = 90;

  // Time penalty (night time 10 PM - 5 AM drops safety)
  if (timeHour >= 22 || timeHour <= 5) {
    baseScore -= 25;
  } else if (timeHour >= 19 || timeHour < 22) {
    baseScore -= 12;
  }

  // Lighting factor
  baseScore += (streetLighting - 50) * 0.2;

  // Crowd factor
  if (crowdDensity < 30) {
    baseScore -= 15;
  } else {
    baseScore += 5;
  }

  // Incidents penalty
  baseScore -= recentIncidents * 8;

  // Clamp 10 to 98
  const finalScore = Math.max(12, Math.min(98, Math.round(baseScore)));
  
  let riskLevel = 'SAFE';
  let badgeColor = '#00f5d4';

  if (finalScore < 45) {
    riskLevel = 'HIGH RISK';
    badgeColor = '#ff2e63';
  } else if (finalScore < 75) {
    riskLevel = 'MODERATE RISK';
    badgeColor = '#ff9900';
  }

  return {
    score: finalScore,
    riskLevel,
    badgeColor,
    factors: {
      lightingScore: `${streetLighting}% Well-lit`,
      crowdStatus: crowdDensity > 50 ? 'Moderate Pedestrian Flow' : 'Isolated Area',
      incidentRating: recentIncidents === 0 ? 'Clear (No recent alerts)' : `${recentIncidents} recent flags reported`,
      timeFactor: (timeHour >= 22 || timeHour <= 5) ? 'Night-time High Alert' : 'Daylight Hours'
    }
  };
}

// Safest Route vs Fastest Route mock data generator
export function getRouteComparison() {
  return {
    fastest: {
      name: 'Direct Shortcut (Via Oak Alley)',
      distance: '1.2 km',
      duration: '14 mins walk',
      safetyScore: 48,
      riskLevel: 'HIGH',
      color: '#ff2e63',
      warnings: ['Poor lighting between 5th & 7th St', 'Isolated passage behind construction site'],
      path: [
        [40.7128, -74.0060],
        [40.7145, -74.0040],
        [40.7160, -74.0010],
        [40.7180, -74.0020]
      ]
    },
    safest: {
      name: 'AURA AI Safest Route (Via Main Ave & Police Precinct)',
      distance: '1.5 km',
      duration: '18 mins walk',
      safetyScore: 92,
      riskLevel: 'OPTIMAL',
      color: '#00f5d4',
      features: [
        '100% Well-lit main avenues with active streetlights',
        'Passes 1st Precinct Police Station & 24/7 Safe Haven Cafe',
        'Continuous HD CCTV Coverage & High Pedestrian Density'
      ],
      path: [
        [40.7128, -74.0060],
        [40.7135, -74.0080],
        [40.7115, -74.0020],
        [40.7145, -74.0040],
        [40.7180, -74.0020]
      ]
    }
  };
}
