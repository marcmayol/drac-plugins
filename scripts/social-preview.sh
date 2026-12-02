#!/usr/bin/env sh
# Renders assets/social-preview.html to assets/social-preview.png (1280x640)
# with headless Chrome. Upload the PNG in the repo's Settings > Social preview.
set -eu
dir=$(cd "$(dirname "$0")/../assets" && pwd)
chrome=${CHROME:-}
for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" google-chrome chromium chromium-browser; do
  [ -n "$chrome" ] && break
  if [ -x "$c" ] || command -v "$c" >/dev/null 2>&1; then chrome=$c; fi
done
[ -n "$chrome" ] || { echo "Chrome not found; set CHROME=/path/to/chrome" >&2; exit 1; }
"$chrome" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
  --force-device-scale-factor=1 --window-size=1280,640 --virtual-time-budget=3000 \
  --screenshot="$dir/social-preview.png" "file://$dir/social-preview.html" 2>/dev/null
echo "$dir/social-preview.png"
