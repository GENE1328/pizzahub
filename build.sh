#!/usr/bin/env bash
set -euo pipefail
rm -rf dist
mkdir -p dist
cp index.html menu.html about.html location.html favicon.svg robots.txt sitemap.xml manus-routes.json dist/
cp -r assets dist/
