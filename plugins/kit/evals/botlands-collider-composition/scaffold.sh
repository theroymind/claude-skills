set -e
A="${BOTLANDS_ARCHIVE:-$(cd "$(dirname "$0")/../fixtures/botlands" && pwd)}"
git -C "$A" archive 595fd777^ | tar x
rm -rf web-debug assets/sprites
git init -q && git add -A && git -c user.email=e@x -c user.name=eval commit -qm "before"
