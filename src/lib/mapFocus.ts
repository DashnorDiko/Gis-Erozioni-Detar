import type { FocusRequest, FocusTarget, RegionConfig, SubZone } from '../types/gis'

export function focusFromRegion(region: Pick<RegionConfig, 'qendra' | 'zoom'>): FocusTarget {
  return {
    qendra: region.qendra,
    zoom: region.zoom,
  }
}

export function focusFromSubZone(subZone: Pick<SubZone, 'qendra' | 'zoom'>): FocusTarget {
  return {
    qendra: subZone.qendra,
    zoom: subZone.zoom,
  }
}

export function createFocusRequest(target: FocusTarget, currentId: number): FocusRequest {
  return {
    id: currentId + 1,
    qendra: target.qendra,
    zoom: target.zoom,
  }
}
