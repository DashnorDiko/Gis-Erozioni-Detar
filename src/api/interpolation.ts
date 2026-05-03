import type { Coordinate } from '../types/gis'

export interface WeightedPoint {
  coordinate: Coordinate
  value: number
}

export interface InterpolationOptions {
  power?: number
  maxDistanceKm?: number
  minPoints?: number
}

const EARTH_RADIUS_KM = 6_371

function toRadians(value: number): number {
  return (value * Math.PI) / 180
}

function haversineDistanceKm(a: Coordinate, b: Coordinate): number {
  const [latA, lngA] = a
  const [latB, lngB] = b
  const deltaLat = toRadians(latB - latA)
  const deltaLng = toRadians(lngB - lngA)
  const latARad = toRadians(latA)
  const latBRad = toRadians(latB)

  const sinLat = Math.sin(deltaLat / 2)
  const sinLng = Math.sin(deltaLng / 2)
  const h = sinLat * sinLat + Math.cos(latARad) * Math.cos(latBRad) * sinLng * sinLng
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))

  return EARTH_RADIUS_KM * c
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function idwInterpolate(
  target: Coordinate,
  samples: WeightedPoint[],
  options?: InterpolationOptions,
): number | null {
  const power = options?.power ?? 2
  const maxDistanceKm = options?.maxDistanceKm ?? 20
  const minPoints = options?.minPoints ?? 2

  const withinRange = samples
    .map((sample) => {
      const distanceKm = haversineDistanceKm(target, sample.coordinate)
      return { sample, distanceKm }
    })
    .filter((entry) => Number.isFinite(entry.distanceKm) && entry.distanceKm <= maxDistanceKm)
    .sort((left, right) => left.distanceKm - right.distanceKm)

  if (withinRange.length === 0) {
    return null
  }

  const nearest = withinRange[0]
  if (nearest.distanceKm < 0.001) {
    return nearest.sample.value
  }

  if (withinRange.length < minPoints) {
    return nearest.sample.value
  }

  let weightedTotal = 0
  let weightSum = 0
  for (const entry of withinRange) {
    const safeDistance = clamp(entry.distanceKm, 0.001, Number.MAX_SAFE_INTEGER)
    const weight = 1 / Math.pow(safeDistance, power)
    weightedTotal += entry.sample.value * weight
    weightSum += weight
  }

  if (weightSum === 0) {
    return null
  }

  return weightedTotal / weightSum
}

export function segmentizeLine(points: Coordinate[]): Array<{ start: Coordinate; end: Coordinate; index: number }> {
  const segments: Array<{ start: Coordinate; end: Coordinate; index: number }> = []
  for (let index = 0; index < points.length - 1; index += 1) {
    segments.push({
      start: points[index],
      end: points[index + 1],
      index,
    })
  }
  return segments
}
