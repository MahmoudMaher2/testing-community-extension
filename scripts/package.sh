#!/bin/sh
# Builds dist/test-genius-extension-v<version>.zip from the committed extension/ folder.
# The folder inside the zip keeps the same name in every version, so users can replace it in place.
set -eu
cd "$(dirname "$0")/.."
version=$(node -p "require('./extension/manifest.json').version")
mkdir -p dist
git archive --format=zip --prefix=test-genius-extension/ -o "dist/test-genius-extension-v$version.zip" HEAD:extension
echo "dist/test-genius-extension-v$version.zip"
