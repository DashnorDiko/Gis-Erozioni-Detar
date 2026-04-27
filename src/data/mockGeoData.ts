import type { Coordinate, ErosionSegment, RegionConfig, WaterStation } from '../types/gis'

export const DEFAULT_CENTER: Coordinate = [41.55, 19.5]
export const DEFAULT_ZOOM = 9

export const regionetKryesore: RegionConfig[] = [
  {
    id: 'lezhe',
    emri: 'Qarku Lezhë',
    fokusi: 'Erozioni',
    statistika: 'Humbja mesatare: 1.5m-2.5m/vit',
    qendra: [41.74, 19.575],
    zoom: 11,
    nenZona: [
      { id: 'shengjin', emri: 'Shëngjin', qendra: [41.81, 19.59], zoom: 13 },
      { id: 'kuna-vain', emri: 'Kuna-Vain', qendra: [41.77, 19.57], zoom: 14 },
      { id: 'tale', emri: 'Tale', qendra: [41.705, 19.585], zoom: 14 },
    ],
  },
  {
    id: 'durres',
    emri: 'Qarku Durrës',
    fokusi: 'Cilësia e ujit',
    statistika: 'Stacionet jashtë normës: 25%',
    qendra: [41.33, 19.47],
    zoom: 11,
    nenZona: [
      { id: 'lalzi', emri: 'Lalzi', qendra: [41.52, 19.5], zoom: 13 },
      { id: 'golem', emri: 'Golem', qendra: [41.28, 19.49], zoom: 14 },
    ],
  },
]

export const segmentetErozionit: ErosionSegment[] = [
  {
    id: 'kuna-vain',
    emri: 'Kuna-Vain',
    koordinata: [
      [41.785, 19.555],
      [41.776, 19.565],
      [41.765, 19.575],
      [41.755, 19.585],
    ],
    pershkrimi: 'Toka mes kësaj vije dhe ujit aktual është humbur nga erozioni.',
  },
  {
    id: 'tale',
    emri: 'Tale',
    koordinata: [
      [41.715, 19.575],
      [41.71, 19.58],
      [41.7, 19.59],
    ],
    pershkrimi: 'Toka mes kësaj vije dhe ujit aktual është humbur nga erozioni.',
  },
]

export const stacionetUjit: WaterStation[] = [
  { id: 'iliria', emri: 'Plazhi Iliria', koordinata: [41.315, 19.45], statusi: 'Dobët' },
  {
    id: 'kavaja-rock',
    emri: 'Shkëmbi i Kavajës',
    koordinata: [41.3, 19.47],
    statusi: 'Mjaftueshëm',
  },
  { id: 'golem-north', emri: 'Golem Veri', koordinata: [41.28, 19.49], statusi: 'Shkëlqyer' },
  { id: 'port-area', emri: 'Zona e Portit', koordinata: [41.325, 19.44], statusi: 'Dobët' },
  {
    id: 'lalzi-center',
    emri: 'Gjiri i Lalzit Qendër',
    koordinata: [41.52, 19.5],
    statusi: 'Shkëlqyer',
  },
]
