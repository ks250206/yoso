#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/../examples/bench"
shiki --frontend stage0 build --target js -o ../../docs/panel.mjs
cp "$(dirname "$(realpath "$(command -v shiki)")")/LICENSE" ../../docs/shiki-license.txt
