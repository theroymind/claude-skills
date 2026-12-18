#!/bin/sh
set -eu
here=$(cd "$(dirname "$0")" && pwd)
mkdir "$1"
cd "$1"
mkdir src
cp "$here"/starter/CLAUDE.md "$here"/starter/package.json "$here"/starter/tsconfig.json .
cp "$here"/starter/src/Board.tsx "$here"/starter/src/Button.tsx "$here"/starter/src/main.tsx src/
cp "$here"/../sources/frontend-transfer/request.md .
