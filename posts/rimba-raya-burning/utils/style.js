import { BASEMAP_PMTILES_URL } from './use-basemap'
import DATES from './dates'
import PROJECT_BOUNDARY from '../project-boundary.json'

// built by build-tiles.sh
const FIRES_PMTILES_URL =
  'https://carbonplan-forest-offsets.s3.us-west-1.amazonaws.com/rimba-raya-burning/fires.pmtiles'

export const FIRE_DAYS = Object.keys(DATES).map(Number)

// tile zooms 4-5 hold national cells and 6-8 regional cells (see
// build-tiles.sh), so while one zoom's tiles load the other dataset fills in
export const FIRE_LAYERS = ['national', 'regional']

// feature ids are day + 1; the slider toggles whole days via feature-state
export const fireFeature = (sourceLayer, day) => ({
  source: 'fires',
  sourceLayer,
  id: day + 1,
})

const fireLayer = (sourceLayer) => ({
  id: `fires-${sourceLayer}`,
  type: 'fill',
  source: 'fires',
  'source-layer': sourceLayer,
  paint: {
    'fill-color': 'black',
    'fill-opacity': [
      'case',
      ['boolean', ['feature-state', 'visible'], false],
      1,
      0,
    ],
    'fill-antialias': false,
  },
})

// data layers draw above the basemap fills but below its labels
const dataLayers = [
  {
    id: 'project-fill',
    type: 'fill',
    source: 'project',
    paint: {
      'fill-color': 'black',
      'fill-opacity': 0,
    },
  },
  fireLayer('national'),
  fireLayer('regional'),
]

const labelLayers = [
  {
    id: 'project-label',
    type: 'symbol',
    source: 'project-label',
    paint: {
      'text-color': 'white',
      'text-opacity': 0,
      'text-halo-color': 'black',
      'text-halo-width': 1.5,
    },
    // always shown, and basemap labels (e.g. INDONESIA) are hidden where they
    // would collide with it
    layout: {
      'text-allow-overlap': true,
      'text-font': ['Relative Faux Pro Book'],
      'text-size': 20,
      'text-justify': 'right',
      'text-anchor': 'right',
      'text-offset': [-0.5, 0],
      'text-field': ['format', ['get', 'description']],
    },
  },
]

const getStyle = (basemapLayers) => {
  const firstLabel = basemapLayers.findIndex((layer) => layer.type === 'symbol')

  return {
    version: 8,
    glyphs:
      'https://carbonplan-maps.s3.us-west-2.amazonaws.com/basemaps/fonts/{fontstack}/{range}.pbf',
    sources: {
      basemap: {
        type: 'vector',
        url: `pmtiles://${BASEMAP_PMTILES_URL}`,
        attribution:
          '<a href="https://protomaps.com">Protomaps</a> © <a href="https://openstreetmap.org">OpenStreetMap</a>',
      },
      project: {
        type: 'geojson',
        data: PROJECT_BOUNDARY,
      },
      fires: {
        type: 'vector',
        url: `pmtiles://${FIRES_PMTILES_URL}`,
      },
      'project-label': {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              properties: {
                description: 'RIMBA RAYA\nVCS674',
              },
              geometry: {
                type: 'Point',
                coordinates: [112.2, -2.95],
              },
            },
          ],
        },
      },
    },
    layers: [
      ...basemapLayers.slice(0, firstLabel),
      ...dataLayers,
      ...basemapLayers.slice(firstLabel),
      ...labelLayers,
    ],
  }
}

export default getStyle
