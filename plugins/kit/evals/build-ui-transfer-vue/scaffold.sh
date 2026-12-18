#!/bin/sh
set -eu
here=$(cd "$(dirname "$0")" && pwd)
mkdir "$1"
cd "$1"
mkdir src
cp "$here"/starter/CLAUDE.md "$here"/starter/package.json "$here"/starter/tsconfig.json .
cp "$here"/starter/eslint.config.mjs "$here"/starter/vite.config.mjs .
cp "$here"/starter/src/Board.vue "$here"/starter/src/Button.vue "$here"/starter/src/main.ts src/
cp "$here"/../sources/frontend-transfer/request.md .
