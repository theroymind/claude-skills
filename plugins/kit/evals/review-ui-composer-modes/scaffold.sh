set -e
S="${COMPOSER_SOURCE:-$(cd "$(dirname "$0")/../sources/composer" && pwd)}"
cp -R "$S/before/." .
rm -rf node_modules
# The scaffold installs nothing, so the type-check instruction would only cost turns.
grep -v "npm run typecheck" CLAUDE.md > CLAUDE.tmp && mv CLAUDE.tmp CLAUDE.md
git init -q && git add -A && git -c user.email=e@x -c user.name=eval commit -qm "base"
