#!/usr/bin/env bash
# Rebuilds downloads/simple-adblock-edge.zip from the extension/ folder.
# Run this after changing anything in extension/, then commit the new zip.
set -e
cd "$(dirname "$0")"
rm -rf dist && mkdir -p dist/simple-adblock-edge downloads
cp -r extension/. dist/simple-adblock-edge/
(cd dist && zip -qr ../downloads/simple-adblock-edge.zip simple-adblock-edge)
rm -rf dist
echo "Built downloads/simple-adblock-edge.zip"
