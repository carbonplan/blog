import { useEffect } from 'react'
import useTheme from './use-theme'
import { FIRE_DAYS, FIRE_LAYERS, fireFeature } from './style'

export default function Enhancers({ map, time }) {
  useTheme(map)

  useEffect(() => {
    FIRE_LAYERS.forEach((layer) =>
      FIRE_DAYS.forEach((day) =>
        map.setFeatureState(fireFeature(layer, day), { visible: day <= time })
      )
    )
  }, [map, time])

  return null
}
