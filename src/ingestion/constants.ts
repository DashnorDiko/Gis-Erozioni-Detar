export const WATER_DOMAIN_LIMITS = {
  ph: { min: 0, max: 14 },
  dissolvedOxygenMgL: { min: 0, max: 20 },
  turbidityNtu: { min: 0, max: 1000 },
  nitrateMgL: { min: 0, max: 50 },
} as const

export const COORDINATE_LIMITS = {
  latitude: { min: -90, max: 90 },
  longitude: { min: -180, max: 180 },
} as const
