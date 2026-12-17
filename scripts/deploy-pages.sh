#!/usr/bin/env bash
# Build the web app and publish it to the gh-pages branch (GitHub Pages
# project site: https://<user>.github.io/field-visits/).
#
# Expo exports root-absolute asset paths (/_expo/...), which 404 under the
# /field-visits/ sub-path, so index.html is prefixed before publishing.
set -euo pipefail

cd "$(dirname "$0")/.."
REPO="field-visits"

rm -rf dist
npx expo export --platform web

python3 - <<'PY'
import pathlib

p = pathlib.Path("dist/index.html")
s = p.read_text()
s = s.replace('src="/_expo/', 'src="/field-visits/_expo/')
s = s.replace('href="/favicon.ico', 'href="/field-visits/favicon.ico')
p.write_text(s)
print("Prefixed asset paths with /field-visits/")
PY

# GitHub Pages' Jekyll ignores _expo/ (underscore dirs) without this.
touch dist/.nojekyll

TMP="$(mktemp -d)"
cleanup() {
  git worktree remove --force "$TMP/pages" >/dev/null 2>&1 || true
  rm -rf "$TMP"
}
trap cleanup EXIT

git fetch --quiet origin gh-pages
git worktree add --detach "$TMP/pages" origin/gh-pages >/dev/null 2>&1
git -C "$TMP/pages" rm -rf --quiet .
cp -R dist/. "$TMP/pages/"
git -C "$TMP/pages" add -A
git -C "$TMP/pages" commit --quiet -m "Deploy web build to GitHub Pages"
git -C "$TMP/pages" push --quiet origin HEAD:refs/heads/gh-pages

echo "Pushed gh-pages. Live at: https://kunaldongre24.github.io/$REPO/"
