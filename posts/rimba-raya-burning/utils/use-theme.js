import { useEffect } from 'react'
import { useThemeUI } from 'theme-ui'
import useBasemap from './use-basemap'
import { FIRE_LAYERS } from './style'

function useTheme(map) {
  const { theme } = useThemeUI()
  const { primary, red, background } = theme.rawColors
  const basemapLayers = useBasemap()

  useEffect(() => {
    // re-apply basemap colors for the current color mode
    basemapLayers.forEach(({ id, paint = {} }) => {
      Object.entries(paint).forEach(([property, value]) =>
        map.setPaintProperty(id, property, value)
      )
    })

    map.setPaintProperty('project-fill', 'fill-color', primary)
    map.setPaintProperty('project-fill', 'fill-opacity', 1)
    FIRE_LAYERS.forEach((layer) =>
      map.setPaintProperty(`fires-${layer}`, 'fill-color', red)
    )
    map.setPaintProperty('project-label', 'text-color', primary)
    map.setPaintProperty('project-label', 'text-opacity', 1)
    map.setPaintProperty('project-label', 'text-halo-color', background)
  }, [map, primary, red, background, basemapLayers])
}

export default useTheme
