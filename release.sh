#!/usr/bin/env bash
# Makes a release: ./release.sh 1.16.1
#
# Sets the version in the three files that carry it (firmware/src/settings.h, ha-addon/config.yaml, and the
# fallback in android/app/build.gradle.kts), renames "## Unreleased" in ha-addon/CHANGELOG.md (the release notes
# Home Assistant shows with the update) to "## 1.16.1", commits, tags v1.16.1 and pushes both. The tag starts the
# firmware/Android release (firmware.yml) and the Docker image the Home Assistant add-on pulls (docker.yml).
#
#   ./release.sh 1.16.1            asks before committing and pushing
#   ./release.sh 1.16.1 --yes      doesn't ask
#   ./release.sh 1.16.1 --no-push  commits and tags here only (push later: git push && git push origin v1.16.1)
#
# Refuses to run with uncommitted changes (commit them first, so the release is exactly what's in git),
# when the tag already exists here or on GitHub, or when the version isn't newer than the current one.
set -euo pipefail

die() { echo "release: $*" >&2; exit 1; }

version="${1:-}"; shift || true
yes=0; push=1
for a in "$@"; do
  case "$a" in
    --yes|-y) yes=1 ;;
    --no-push) push=0 ;;
    *) die "unknown option $a" ;;
  esac
done
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "usage: ./release.sh <major.minor.patch> [--yes] [--no-push]   e.g. ./release.sh 1.16.1"
tag="v$version"

cd "$(dirname "$0")"
git rev-parse --git-dir >/dev/null 2>&1 || die "not a git repository"

FW=firmware/src/settings.h
ADDON=ha-addon/config.yaml
GRADLE=android/app/build.gradle.kts
CHANGES=ha-addon/CHANGELOG.md
for f in "$FW" "$ADDON" "$GRADLE"; do [ -f "$f" ] || die "can't find $f"; done

[ -z "$(git status --porcelain)" ] || { git status --short; die "there are uncommitted changes: commit (or stash) them first"; }
git rev-parse -q --verify "refs/tags/$tag" >/dev/null && die "tag $tag already exists here"
if [ "$push" = 1 ] && git ls-remote --exit-code --tags origin "refs/tags/$tag" >/dev/null 2>&1; then
  die "tag $tag already exists on GitHub"
fi

current=$(sed -n 's/^#define FW_VERSION *"\(.*\)"/\1/p' "$FW")
[ -n "$current" ] || die "can't read FW_VERSION from $FW"
newest=$(printf '%s\n%s\n' "$current" "$version" | sort -t. -k1,1n -k2,2n -k3,3n | tail -1)
[ "$version" != "$current" ] && [ "$newest" = "$version" ] || die "$version isn't newer than the current version ($current)"

branch=$(git rev-parse --abbrev-ref HEAD)
default=$(git symbolic-ref --quiet --short refs/remotes/origin/HEAD 2>/dev/null | sed 's|^origin/||' || true)
default=${default:-main}
if [ "$branch" != "$default" ]; then
  echo "Note: you're on '$branch', not '$default' (Docker's :latest only follows $default)."
fi

# The three versions (perl -pi works the same on macOS and Linux, unlike sed -i).
perl -pi -e 's/^(#define FW_VERSION\s+)"[^"]*"/${1}"'"$version"'"/' "$FW"
perl -pi -e 's/^version:\s*"[^"]*"/version: "'"$version"'"/' "$ADDON"
perl -pi -e 's/(\?: )"\d+\.\d+\.\d+"(\s*)$/${1}"'"$version"'"${2}/ if /^val version = /' "$GRADLE"

grep -q "^#define FW_VERSION *\"$version\"" "$FW" || die "couldn't set the version in $FW"
grep -q "^version: \"$version\"" "$ADDON" || die "couldn't set the version in $ADDON"
grep -q "^val version = .*?: \"$version\"" "$GRADLE" || die "couldn't set the version in $GRADLE"

# Release notes: the "## Unreleased" section becomes this version's.
files=("$FW" "$ADDON" "$GRADLE")
if [ -f "$CHANGES" ] && grep -q '^## Unreleased *$' "$CHANGES"; then
  perl -pi -e 's/^## Unreleased *$/## '"$version"'/' "$CHANGES"
  files+=("$CHANGES")
else
  echo "Note: no '## Unreleased' section in $CHANGES, so Home Assistant will show no notes for $version."
fi

echo "Version $current -> $version:"
git --no-pager diff --stat
git --no-pager diff -U0 | grep '^[+-][^+-]' || true

if [ "$yes" = 0 ]; then
  if [ "$push" = 1 ]; then q="Commit, tag $tag and push to GitHub?"; else q="Commit and tag $tag (no push)?"; fi
  read -r -p "$q [y/N] " ok
  if [[ ! "$ok" =~ ^[Yy] ]]; then
    git checkout -- "${files[@]}"
    die "stopped; the files are back as they were"
  fi
fi

git commit -q -m "Release $tag" -- "${files[@]}"
git tag -a "$tag" -m "ESPectacle $version"
echo "Committed and tagged $tag."

if [ "$push" = 1 ]; then
  git push -q origin "$branch"
  git push -q origin "$tag"
  url=$(git remote get-url origin | sed -E 's#^git@github.com:#https://github.com/#; s#\.git$##')
  echo "Pushed. The release builds at $url/actions (firmware, Android app, Docker image for the add-on)."
else
  echo "Not pushed. When ready: git push origin $branch && git push origin $tag"
fi
