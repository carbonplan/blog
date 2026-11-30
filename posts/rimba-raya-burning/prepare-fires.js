// Grids a FIRMS VIIRS (SV-C2) GeoJSON export into first-detection cells,
// written as square polygons one grid step wide.
// Usage: node prepare-fires.js <firms.geojson> <out-dir>
// Writes <out-dir>/{national,regional}.geojsonl and regenerates utils/dates.js.
// Feature ids are day + 1 (feature-state ids must be truthy).

const fs = require('fs')
const path = require('path')

const [input, outDir] = process.argv.slice(2)
if (!input || !outDir) {
  console.error('usage: node prepare-fires.js <firms.geojson> <out-dir>')
  process.exit(1)
}

const PROJECT_CENTER = [112.3131, -3.0674]

const GRIDS = {
  national: { step: 0.05 },
  regional: {
    step: 0.00375,
    bounds: [
      PROJECT_CENTER[0] - 5,
      PROJECT_CENTER[1] - 4.5,
      PROJECT_CENTER[0] + 5,
      PROJECT_CENTER[1] + 4.5,
    ],
  },
}

const detections = JSON.parse(fs.readFileSync(input, 'utf8'))
  .features.map((f) => f.properties)
  .filter((p) => p.confidence !== 'l')

const dates = [...new Set(detections.map((p) => p.acq_date))].sort()
const dayIndex = Object.fromEntries(dates.map((d, i) => [d, i]))

const snap = (value, step) => +(Math.round(value / step) * step).toFixed(6)

fs.mkdirSync(outDir, { recursive: true })

Object.entries(GRIDS).forEach(([name, { step, bounds }]) => {
  const cells = new Map()
  detections.forEach(({ longitude: lon, latitude: lat, acq_date }) => {
    if (bounds) {
      const [w, s, e, n] = bounds
      if (lon < w || lon > e || lat < s || lat > n) return
    }
    const key = `${snap(lon, step)},${snap(lat, step)}`
    const day = dayIndex[acq_date]
    if (!cells.has(key) || day < cells.get(key)) cells.set(key, day)
  })

  const h = step / 2
  const lines = [...cells].map(([key, day]) => {
    const [x, y] = key.split(',').map(Number)
    return JSON.stringify({
      type: 'Feature',
      id: day + 1,
      properties: {},
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [x - h, y - h],
            [x + h, y - h],
            [x + h, y + h],
            [x - h, y + h],
            [x - h, y - h],
          ],
        ],
      },
    })
  })
  fs.writeFileSync(path.join(outDir, `${name}.geojsonl`), lines.join('\n'))
  console.log(`${name}: ${cells.size} cells`)
})

const entries = dates.map((d, i) => `  ${i}: '${d}',`).join('\n')
fs.writeFileSync(
  path.join(__dirname, 'utils/dates.js'),
  `const DATES = {\n${entries}\n}\n\nexport default DATES\n`
)
console.log(
  `dates: ${dates[0]} to ${dates[dates.length - 1]} (${dates.length})`
)
