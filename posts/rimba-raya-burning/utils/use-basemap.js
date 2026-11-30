import { useMemo } from 'react'
import { useColorMode, useThemeUI, get } from 'theme-ui'
import { layers, namedFlavor } from '@protomaps/basemaps'

// adapted from carbonplan/offsets-db-web components/use-map-theme.js

export const BASEMAP_PMTILES_URL =
  'https://carbonplan-maps.s3.us-west-2.amazonaws.com/basemaps/pmtiles/global.pmtiles'

const FONT = 'Relative Faux Pro Book'

const transparent = 'transparent'

// emphasize country and region labels over cities
const LABEL_OVERRIDES = {
  places_country: {
    'text-size': ['interpolate', ['linear'], ['zoom'], 3, 13, 8, 20],
    'text-letter-spacing': 0.15,
  },
  places_region: {
    // default shows abbreviations below zoom 6; always show the full name
    'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
    'text-size': ['interpolate', ['linear'], ['zoom'], 3, 11, 8, 15],
    'text-letter-spacing': 0.1,
  },
  places_locality: {
    'text-size': ['interpolate', ['linear'], ['zoom'], 4, 9, 10, 12],
    'text-anchor': 'center',
    'text-justify': 'center',
    'text-letter-spacing': 0.05,
  },
}

const useBasemap = () => {
  const [colorMode] = useColorMode()
  const { theme } = useThemeUI()
  const flavorName = colorMode === 'dark' ? 'black' : 'white'
  const hinted = get(theme, 'rawColors.hinted')
  const primary = get(theme, 'rawColors.primary')
  const secondary = get(theme, 'rawColors.secondary')
  const muted = get(theme, 'rawColors.muted')
  const background = get(theme, 'rawColors.background')

  const flavor = useMemo(
    () => ({
      ...namedFlavor(flavorName),
      background: transparent,
      earth: transparent,
      park_a: transparent,
      park_b: transparent,
      hospital: transparent,
      industrial: transparent,
      school: transparent,
      wood_a: transparent,
      wood_b: transparent,
      pedestrian: transparent,
      scrub_a: transparent,
      scrub_b: transparent,
      glacier: transparent,
      sand: transparent,
      beach: transparent,
      aerodrome: transparent,
      runway: transparent,
      zoo: transparent,
      military: transparent,
      buildings: muted,

      water: hinted,

      bridges_other_casing: background,
      bridges_minor_casing: background,
      bridges_link_casing: background,
      bridges_major_casing: background,
      bridges_highway_casing: background,
      bridges_other: muted,
      bridges_minor: muted,
      bridges_link: muted,
      bridges_major: muted,
      bridges_highway: muted,

      minor_service_casing: background,
      minor_casing: background,
      link_casing: background,
      major_casing_late: background,
      highway_casing_late: background,
      other: muted,
      minor_service: muted,
      minor_a: muted,
      minor_b: muted,
      link: muted,
      major_casing_early: background,
      major: muted,
      highway_casing_early: background,
      highway: muted,
      pier: muted,

      railway: muted,
      boundaries: muted,

      roads_label_minor: muted,
      roads_label_minor_halo: background,
      roads_label_major: muted,
      roads_label_major_halo: background,
      ocean_label: muted,
      subplace_label: muted,
      subplace_label_halo: background,
      city_label: secondary,
      city_label_halo: background,
      state_label: primary,
      state_label_halo: background,
      country_label: primary,
      address_label: muted,
      address_label_halo: background,

      regular: FONT,
      bold: FONT,
      italic: FONT,
    }),
    [flavorName, hinted, primary, secondary, muted, background]
  )

  return useMemo(
    () =>
      layers('basemap', flavor, { lang: 'en' }).map((layer) => {
        if (layer.type !== 'symbol') return layer
        // no sprite is loaded, so drop icons (e.g. town dots)
        const layout = { ...layer.layout }
        delete layout['icon-image']
        delete layout['text-variable-anchor']
        return {
          ...layer,
          layout: {
            ...layout,
            'text-letter-spacing': 0.05,
            ...LABEL_OVERRIDES[layer.id],
          },
          // flavors have no country_label_halo, so match the other label halos
          paint: { ...layer.paint, 'text-halo-color': background },
        }
      }),
    [flavor, background]
  )
}

export default useBasemap
