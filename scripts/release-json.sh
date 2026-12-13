#!/usr/bin/env bash
# Writes data/release.json (the schema is documented in layouts/download/page.html)
# from the latest GitHub release of a repository, for the Download page.
#
#   scripts/release-json.sh gethash/sulky [output-file]
#
# Needs gh (logged in, or GH_TOKEN set) and jq. With no published release it
# writes nothing and exits 0, so the page shows its "no release yet" state. Any
# other failure (no access, network) exits non-zero: a deploy should not
# silently turn into "no release". Each file's SHA256 is read from the
# release's SHA256SUMS asset; files it does not list get an empty sha256.
set -euo pipefail

repo=${1:?usage: release-json.sh <owner/repo> [output-file]}
here=$(cd "$(dirname "$0")" && pwd)
out=${2:-$here/../data/release.json}

# The newest stable release; a pre-release only when there is nothing else.
list=$(gh release list --repo "$repo" --exclude-drafts --limit 30 \
  --json tagName,publishedAt,isPrerelease | jq 'sort_by(.publishedAt) | reverse')
tag=$(jq -r '([.[] | select(.isPrerelease | not)] + .)[0].tagName // empty' <<<"$list")
if [ -z "$tag" ]; then
  echo "release-json: $repo has no release yet; writing nothing" >&2
  exit 0
fi

rel=$(gh release view "$tag" --repo "$repo" --json tagName,publishedAt,isPrerelease,body,url,assets)

sums=""
if jq -e '.assets[] | select(.name == "SHA256SUMS")' >/dev/null <<<"$rel"; then
  sums=$(gh release download "$tag" --repo "$repo" --pattern SHA256SUMS --output -)
fi

mkdir -p "$(dirname "$out")"
tmp=$(mktemp "${out}.XXXXXX")
trap 'rm -f "$tmp"' EXIT
jq -n --argjson rel "$rel" --argjson list "$list" --arg sums "$sums" --arg tag "$tag" '
  ($sums | split("\n")
         | map(select(length > 0) | capture("^(?<h>[0-9a-fA-F]{64})\\s+\\*?(?<n>.+)$"))
         | map({key: (.n | sub("^.*/"; "")), value: (.h | ascii_downcase)})
         | from_entries) as $sha
  | {
      version:    ($rel.tagName | ltrimstr("v")),
      tag:        $rel.tagName,
      date:       ($rel.publishedAt[0:10]),
      prerelease: $rel.isPrerelease,
      url:        $rel.url,
      notes:      ($rel.body // ""),
      assets:     [$rel.assets[] | {name, size, sha256: ($sha[.name] // ""), url}],
      older:      [$list[] | select(.tagName != $tag)
                   | {version: (.tagName | ltrimstr("v")), tag: .tagName,
                      date: .publishedAt[0:10], prerelease: .isPrerelease,
                      url: ("https://github.com/" + ($rel.url | capture("github.com/(?<r>[^/]+/[^/]+)/").r) + "/releases/tag/" + .tagName)}]
    }' >"$tmp"
mv "$tmp" "$out"
trap - EXIT
echo "release-json: wrote $out for $tag" >&2
