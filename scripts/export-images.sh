#!/usr/bin/env bash
# Regenerates the WebP derivatives used by the marketing page from the A4
# template exports. The 300 DPI sources live in pankti-extras and are far too
# heavy to ship to a browser; this script downsizes them to 1600 and 800 pixel
# wide copies. Run it after regenerating the A4 template images.
#
#   ./scripts/export-images.sh
#
# Set SRC to read from another folder.

set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
src="${SRC:-/Volumes/Data/Pankti/pankti-extras/design-assets/templates-a4}"
out="$root/docs/assets/img"

for tool in sips cwebp; do
  if ! command -v "$tool" >/dev/null 2>&1; then
    echo "$tool is required" >&2
    exit 1
  fi
done

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# Each entry is a template name without the .png extension. Keep this list in
# step with the images referenced by index.html.
templates=(
  ruled-10mm-solid
  ruled-8mm-solid
  ruled-6mm-dashs
  index-page
  task-list
  grid-5x5-dot
)

for name in "${templates[@]}"; do
  source_file="$src/$name.png"
  if [ ! -f "$source_file" ]; then
    echo "missing source: $source_file" >&2
    exit 1
  fi

  for width in 1600 800; do
    sips --resampleWidth "$width" "$source_file" --out "$work/$name-$width.png" >/dev/null
    cwebp -quiet -q 80 -m 6 "$work/$name-$width.png" -o "$out/$name-$width.webp"
  done

  printf '%s\n' "$name"
done

echo "wrote $(ls -1 "$out"/*.webp | wc -l | tr -d ' ') files to docs/assets/img"
