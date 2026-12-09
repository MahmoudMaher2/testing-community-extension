#!/bin/sh
# Builds an Edge Add-ons zip from the working-tree extension/ folder (not git archive).
# The store updates the extension, so this build points at the store listing instead of a GitHub zip.
set -eu
cd "$(dirname "$0")/.."

version=$(node -p "require('./extension/manifest.json').version")
out="${STORE_OUT_DIR:-dist}"
mkdir -p "$out"
out=$(CDPATH= cd -- "$out" && pwd)

stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
cp -R extension "$stage/extension"

STAGE_EXT="$stage/extension" node <<'EOF'
const fs = require('fs');
const path = require('path');

const dir = process.env.STAGE_EXT;
const channelPath = path.join(dir, 'channel.js');
const manifestPath = path.join(dir, 'manifest.json');
const channelLine = "export const CHANNEL = 'github';";
const storeLine = "export const STORE_URL = 'https://microsoftedge.microsoft.com/addons/detail/REPLACE_WITH_STORE_ID';";
const lines = fs.readFileSync(channelPath, 'utf8').split(/\r?\n/);
if (!lines.includes(channelLine) || !lines.includes(storeLine)) {
  console.error('extension/channel.js does not contain the expected CHANNEL and STORE_URL lines');
  process.exit(1);
}

const storeUrl = process.env.EDGE_STORE_URL || '';
const nextStore = storeUrl
  ? "export const STORE_URL = '" + storeUrl.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "';"
  : storeLine;
const rewritten = lines.map((line) => {
  if (line === channelLine) return "export const CHANNEL = 'store';";
  if (line === storeLine) return nextStore;
  return line;
}).join('\n');
fs.writeFileSync(channelPath, rewritten);

const manifestText = fs.readFileSync(manifestPath, 'utf8');
const nextManifest = manifestText.replace(
  /"name": "[^"]*"/,
  '"name": "Test Genius \u2013 Community Sender"',
);
const parsed = JSON.parse(nextManifest);
if (parsed.name !== 'Test Genius \u2013 Community Sender') {
  console.error('manifest name was not updated');
  process.exit(1);
}
fs.writeFileSync(manifestPath, nextManifest);
EOF

archive="$out/test-genius-extension-edge-v$version.zip"
rm -f "$archive"
(
  cd "$stage/extension"
  zip -r -X "$archive" . >/dev/null
)
echo "$archive"
