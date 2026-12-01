import { useMemo, useState } from 'react'
import { Box } from 'theme-ui'
import {
  Axis,
  AxisLabel,
  Chart as ChartWrapper,
  Grid,
  Line,
  Plot,
  Ticks,
  TickLabels,
} from '@carbonplan/charts'
import { Toggle } from '@carbonplan/components'
import { format, precisionFixed } from 'd3-format'
import data from './data.json'

const FAMILIES = [
  { key: 'all_srm', color: 'yellow' },
  { key: 'all_cdr', color: 'purple' },
  { key: 'all_cdr_srm', color: 'primary' },
]

const { years, yearTotals, counts } = data
const x0 = years[0]
const x1 = years[years.length - 1]

const LINE_WIDTH = 2

// Toggle geometry (from @carbonplan/components): 50px wide, its 14px knob
// inset 4px when off. The toggle is shifted left by KNOB so the off knob
// centers on the y-axis.
const KNOB = 4 + 14 / 2
const TOGGLE = 50 - KNOB + 8 // to the label, with an 8px gap
const UnitToggle = ({ normalize, setNormalize }) => (
  <Box
    sx={{
      position: 'absolute',
      // As the bottom AxisLabel in @carbonplan/charts.
      bottom: ['0px', '0px', '0px', '-4px'],
      pl: `${TOGGLE}px`,
      fontFamily: 'mono',
      letterSpacing: 'mono',
      textTransform: 'uppercase',
      fontSize: [0, 0, 0, 1],
    }}
  >
    <Toggle
      aria-label='Show share of abstracts'
      value={normalize}
      onClick={() => setNormalize(!normalize)}
      sx={{
        position: 'absolute',
        left: `-${KNOB}px`,
        top: '50%',
        transform: 'translateY(-50%)',
      }}
    />
    <Box
      as='button'
      aria-hidden
      tabIndex={-1}
      onClick={() => setNormalize(!normalize)}
      sx={{
        display: 'block',
        bg: 'transparent',
        border: 'none',
        p: 0,
        m: 0,
        font: 'inherit',
        letterSpacing: 'inherit',
        textTransform: 'inherit',
        whiteSpace: 'nowrap',
        cursor: 'pointer',
        transition: 'color 0.15s',
        color: normalize ? 'primary' : 'secondary',
        '@media (hover: hover) and (pointer: fine)': {
          '&:hover': { color: 'primary' },
        },
      }}
    >
      Share
      <Box as='span' sx={{ display: ['none', 'inline', 'inline', 'inline'] }}>
        {' '}
        of abstracts
      </Box>
    </Box>
  </Box>
)

// The d3 "nice" step for spanning [0, max] in about `count` ticks.
const niceStep = (max, count) => {
  const raw = max / count
  const power = 10 ** Math.floor(Math.log10(raw))
  const error = raw / power
  if (error >= Math.sqrt(50)) return power * 10
  if (error >= Math.sqrt(10)) return power * 5
  if (error >= Math.sqrt(2)) return power * 2
  return power
}

const Chart = () => {
  const [normalize, setNormalize] = useState(true)

  const series = useMemo(
    () =>
      FAMILIES.map(({ key, color }) => ({
        key,
        color,
        values: Object.fromEntries(
          years.map((y) => {
            const c = counts[key][y] || 0
            const total = yearTotals[y]
            return [y, normalize ? (total ? (100 * c) / total : 0) : c]
          })
        ),
      })),
    [normalize]
  )

  const ymax = useMemo(() => {
    let m = 0
    for (const s of series)
      for (const y of years) m = Math.max(m, s.values[y] || 0)
    return m === 0 ? 1 : m * 1.08
  }, [series])

  // Ticks are computed here so their labels can carry just enough decimals
  // to tell them apart. Counts are whole, so they never step by less than 1.
  const { yTicks, fmtTick } = useMemo(() => {
    const step = normalize ? niceStep(ymax, 4) : Math.max(1, niceStep(ymax, 4))
    const digits = precisionFixed(step)
    const yTicks = []
    for (let i = 0; i * step <= ymax * (1 + 1e-9); i++)
      yTicks.push(+(i * step).toFixed(digits))
    return {
      yTicks,
      fmtTick: normalize
        ? (d) => `${d === 0 ? '0' : format(`.${digits}f`)(d)}%`
        : format('~s'),
    }
  }, [ymax, normalize])

  const pad = { left: 64, right: 0, top: 0, bottom: 56 }

  return (
    <Box
      sx={{
        height: [200, 240, 300, 320],
        position: 'relative',
        userSelect: 'none',
      }}
    >
      <ChartWrapper x={[x0, x1]} y={[0, ymax]} padding={pad}>
        <Grid horizontal values={yTicks} />
        <Axis bottom />
        <Ticks bottom values={years} />
        <TickLabels left values={yTicks} format={fmtTick} />
        <TickLabels bottom />
        <AxisLabel left>AGU abstracts</AxisLabel>
        <AxisLabel bottom>Year</AxisLabel>
        <Plot>
          {series.map((s) => (
            <Line
              key={s.key}
              data={years.map((y) => [y, s.values[y] || 0])}
              color={s.color}
              width={LINE_WIDTH}
              sx={{ transition: 'all 0.2s' }}
            />
          ))}
        </Plot>
      </ChartWrapper>
      <Box sx={{ position: 'absolute', left: `${pad.left}px`, bottom: 0 }}>
        <UnitToggle normalize={normalize} setNormalize={setNormalize} />
      </Box>
    </Box>
  )
}

export default Chart
