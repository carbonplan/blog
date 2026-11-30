import { Box, Flex, useThemeUI } from 'theme-ui'
import { useState, useEffect, useRef, useMemo } from 'react'
import { Slider } from '@carbonplan/components'
import maplibregl from 'maplibre-gl'
import { Protocol } from 'pmtiles'
import getStyle from './utils/style'
import useBasemap from './utils/use-basemap'
import DATES from './utils/dates'
import Enhancers from './utils/enhancers'

const MAX_TIME = Object.keys(DATES).length - 1
const MIN_ZOOM = 4.5
const MAX_ZOOM = 8.5

const Map = () => {
  const container = useRef(null)
  const [map, setMap] = useState(null)
  const [time, setTime] = useState(MAX_TIME)
  const basemapLayers = useBasemap()
  const { theme } = useThemeUI()
  const { primary, secondary } = theme.rawColors

  useEffect(() => {
    const protocol = new Protocol()
    maplibregl.addProtocol('pmtiles', protocol.tile)

    const map = new maplibregl.Map({
      container: container.current,
      style: getStyle(basemapLayers),
      center: [112.3131, -3.0674],
      attributionControl: false,
      zoom: MAX_ZOOM,
      minZoom: MIN_ZOOM,
      maxZoom: MAX_ZOOM,
      maxBounds: [
        [80, -25],
        [155, 20],
      ],
    })

    map.scrollZoom.disable()
    map.dragPan.disable()
    map.dragRotate.disable()
    map.boxZoom.disable()
    map.doubleClickZoom.disable()

    // the +/- buttons call zoomIn/zoomOut, so make them jump straight
    // between the regional and project-level views
    map.zoomIn = (options, eventData) =>
      map.zoomTo(MAX_ZOOM, options, eventData)
    map.zoomOut = (options, eventData) =>
      map.zoomTo(MIN_ZOOM, options, eventData)

    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      'bottom-right'
    )

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      'bottom-right'
    )

    map.addControl(
      new maplibregl.ScaleControl({ maxWidth: 100, unit: 'metric' }),
      'bottom-left'
    )

    map
      .getContainer()
      .querySelector('.maplibregl-ctrl-attrib')
      ?.classList.add('maplibregl-compact')

    map.on('load', () => {
      setMap(map)
    })

    return function cleanup() {
      setMap(null)
      map.remove()
      maplibregl.removeProtocol('pmtiles')
    }
    // create the map once; color mode changes are applied by useTheme, and
    // recreating the map would leave useTheme painting a removed map
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const mapControlStyles = useMemo(
    () => ({
      '& .maplibregl-control-container': {
        fontSize: [0, 0, 0, 0],
        fontFamily: 'faux',
        letterSpacing: 'faux',
        '& [class*="maplibregl-ctrl-"]': { zIndex: 0 },
        '& .maplibregl-ctrl-scale': {
          bg: 'hinted',
          border: '1px solid',
          borderTop: 'none',
          borderColor: 'secondary',
          color: 'secondary',
          fontSize: 'inherit',
          lineHeight: 1.2,
          px: 1,
        },
        '& .maplibregl-ctrl-attrib': {
          bg: 'hinted',
          alignItems: 'center',
          border: `1px solid`,
          borderColor: 'muted',
          color: 'secondary',
          display: 'flex',
          '& a': { color: 'secondary' },
          '& .maplibregl-ctrl-attrib-button': {
            bg: 'hinted',
            backgroundImage: `url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' fill-rule='evenodd' viewBox='0 0 20 20'%3E%3Cpath fill='${encodeURIComponent(
              primary
            )}' d='M4 10a6 6 0 1 0 12 0 6 6 0 1 0-12 0m5-3a1 1 0 1 0 2 0 1 1 0 1 0-2 0m0 3a1 1 0 1 1 2 0v3a1 1 0 1 1-2 0'/%3E%3C/svg%3E")`,
            '&:hover, &:focus-visible': {
              backgroundImage: `url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' fill-rule='evenodd' viewBox='0 0 20 20'%3E%3Cpath fill='${encodeURIComponent(
                secondary
              )}' d='M4 10a6 6 0 1 0 12 0 6 6 0 1 0-12 0m5-3a1 1 0 1 0 2 0 1 1 0 1 0-2 0m0 3a1 1 0 1 1 2 0v3a1 1 0 1 1-2 0'/%3E%3C/svg%3E")`,
            },
          },
        },
        '& .maplibregl-ctrl-group': {
          marginBottom: 0,
          bg: 'hinted',
          border: `1px solid`,
          borderColor: 'muted',
          borderRadius: '20px',
          boxShadow: 'none',
          overflow: 'hidden',
          '& button': {
            bg: 'hinted',
            border: 'none',
            borderBottom: `1px solid`,
            borderColor: 'muted',
            width: '24px',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            '&:last-child': {
              borderBottom: 'none',
            },
            '& .maplibregl-ctrl-icon': {
              backgroundSize: '20px',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center',
            },
          },
          '& .maplibregl-ctrl-zoom-in .maplibregl-ctrl-icon': {
            backgroundImage: `url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'%3E%3Cpath stroke='${encodeURIComponent(
              primary
            )}' stroke-width='2' stroke-linecap='round' fill='none' d='M10 6v8M6 10h8'/%3E%3C/svg%3E")`,
          },
          '& .maplibregl-ctrl-zoom-in:hover .maplibregl-ctrl-icon, & .maplibregl-ctrl-zoom-in:focus-visible .maplibregl-ctrl-icon':
            {
              backgroundImage: `url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'%3E%3Cpath stroke='${encodeURIComponent(
                secondary
              )}' stroke-width='2' stroke-linecap='round' fill='none' d='M10 6v8M6 10h8'/%3E%3C/svg%3E")`,
            },
          '& .maplibregl-ctrl-zoom-out .maplibregl-ctrl-icon': {
            backgroundImage: `url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'%3E%3Cpath stroke='${encodeURIComponent(
              primary
            )}' stroke-width='2' stroke-linecap='round' fill='none' d='M6 10h8'/%3E%3C/svg%3E")`,
          },
          '& .maplibregl-ctrl-zoom-out:hover .maplibregl-ctrl-icon, & .maplibregl-ctrl-zoom-out:focus-visible .maplibregl-ctrl-icon':
            {
              backgroundImage: `url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'%3E%3Cpath stroke='${encodeURIComponent(
                secondary
              )}' stroke-width='2' stroke-linecap='round' fill='none' d='M6 10h8'/%3E%3C/svg%3E")`,
            },
        },
      },
    }),
    [primary, secondary]
  )

  return (
    <Box sx={{ position: 'relative' }}>
      <Box
        sx={{
          border: '1px solid',
          borderColor: 'muted',
          width: '100%',
          height: ['400px', '400px', '400px', '500px'],
          '& .maplibregl-canvas:focus': {
            outline: 'none',
          },
          '& .maplibregl-canvas-container.maplibregl-interactive, & .maplibregl-canvas-container.maplibregl-interactive:active':
            {
              cursor: 'default',
            },
          ...mapControlStyles,
        }}
      >
        {/* plain div so theme changes don't overwrite the classes maplibre adds */}
        <div ref={container} style={{ width: '100%', height: '100%' }} />
        {map && <Enhancers map={map} time={time} />}
      </Box>
      <Flex
        sx={{
          mt: 2,
          gap: 3,
          justifyContent: 'baseline',
          fontSize: [3, 3, 3, 4],
          fontFamily: 'mono',
          letterSpacing: 'mono',
        }}
      >
        <Box sx={{ color: 'secondary' }}>DAY</Box>
        <Slider
          value={time}
          onChange={(e) => setTime(parseInt(e.target.value))}
          min='0'
          max={MAX_TIME}
          sx={{
            width: [
              'calc(84%)',
              'calc(84%)',
              'calc(100% - 75px)',
              'calc(100% - 75px)',
            ],
            ml: [1],
            mt: ['10px', '10px', '10px', '15px'],
            bg: 'secondary',
          }}
        />
        <Box sx={{ flexShrink: 0, color: 'primary' }}>{DATES[time]}</Box>
      </Flex>
    </Box>
  )
}

export default Map
