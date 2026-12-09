#!/usr/bin/env bash
set -euo pipefail
mkdir -p ./assets
npx --yes tailwindcss@3 -c ./tailwind.config.js -i ./src/tailwind-input.css -o ./assets/tailwind.min.css --minify
ls -lh ./assets/tailwind.min.css
