#!/usr/bin/env bash
# Builds fires.pmtiles from a FIRMS VIIRS export, for upload to
# s3://carbonplan-forest-offsets/rimba-raya-burning/fires.pmtiles.
# Usage: posts/rimba-raya-burning/build-tiles.sh <fire_nrt_SV-C2_*.geojson> [out.pmtiles]
#
# Tile zooms 4-5 hold the national cells and 6-8 the regional cells, so the
# map swaps datasets at zoom 6 within a single source.
#
# Requires node and tippecanoe (with tile-join).
set -euo pipefail

INPUT=$(cd "$(dirname "$1")" && pwd)/$(basename "$1")
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=${2:-fires.pmtiles}
[[ $OUT = /* ]] || OUT=$PWD/$OUT
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

node "$HERE/prepare-fires.js" "$INPUT" "$TMP"

# relative paths keep local temp paths out of the published tile metadata
cd "$TMP"
common=(-q -P -r1 --no-feature-limit --no-tile-size-limit -X --no-simplification --no-tiny-polygon-reduction --force)
tippecanoe "${common[@]}" -l national -Z4 -z5 -o national.pmtiles national.geojsonl
tippecanoe "${common[@]}" -l regional -Z6 -z8 -o regional.pmtiles regional.geojsonl
tile-join -q --force --no-tile-size-limit -n fires -o fires.pmtiles national.pmtiles regional.pmtiles 2>&1 |
  grep -v 'mismatched maxzooms' || true
mv fires.pmtiles "$OUT"
ls -l "$OUT"
