#!/usr/bin/env bash
# Fetch candidate logo icons for every place website domain.
# Step 1 of 2 (step 2: tools/build-logos.ps1 picks, resizes and writes logos/).
# Run from the repo root in Git Bash:  bash tools/fetch-logos.sh
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CACHE="$ROOT/tools/cache/logos-raw"
mkdir -p "$CACHE"
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36"

# Link shorteners, social networks, delivery apps and directories: their icon is not the place's logo.
SKIP='^(linktr\.ee|instagram\.com|facebook\.com|fb\.com|twitter\.com|x\.com|tiktok\.com|snapchat\.com|youtube\.com|youtu\.be|wa\.me|api\.whatsapp\.com|whatsapp\.com|t\.me|maps\.app\.goo\.gl|goo\.gl|g\.page|google\.com|maps\.google\.com|sites\.google\.com|bit\.ly|smart\.link|linkin\.bio|beacons\.ai|taplink\.cc|lnk\.bio|campsite\.bio|menu-restaurant-ksa\.com|hungerstation\.com|jahez\.net|talabat\.com|mrsool\.co|careem\.com|tripadvisor\.com|foursquare\.com|zomato\.com|yelp\.com|apple\.com|maps\.apple\.com|wikipedia\.org|.*\.wixsite\.com|.*\.business\.site|.*\.blogspot\.com|)$'

"$ROOT/tools/bin/duckdb.exe" -no-agent -noheader -list -c "
  select distinct regexp_replace(lower(regexp_extract(w, '^(?:https?://)?(?:www\.)?([^/?#:]+)', 1)), '^m\.', '')
  from (select unnest(p, recursive:=true) from read_json('$(cygpath -m "$ROOT")/places.json')) where w is not null order by 1" \
  | tr -d '\r' | grep -Ev "$SKIP" > "$ROOT/tools/cache/logo-domains.txt"
echo "domains: $(wc -l < "$ROOT/tools/cache/logo-domains.txt")"

fetch_one() {
  d="$1"; out="$CACHE/$d"
  [ -f "$out/.done" ] && return 0
  mkdir -p "$out"; cd "$out" || return 0
  n=0
  for host in "$d" "www.$d"; do
    n=$((n+1))
    code=$(curl -s -L -m 20 -o "g$n.png" -w '%{http_code}' "https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://$host&size=128")
    [ "$code" = "200" ] || rm -f "g$n.png"
  done
  # The site's own icon tags (apple-touch-icon is usually the sharpest).
  for host in "$d" "www.$d"; do
    final=$(curl -s -L -m 20 -A "$UA" --max-filesize 3000000 -o home.html -w '%{http_code} %{url_effective}' "https://$host/")
    case "$final" in 200*) base="${final#* }"; break;; *) rm -f home.html; base="";; esac
  done
  i=0
  if [ -n "$base" ] && [ -f home.html ]; then
    origin=$(printf '%s' "$base" | grep -oE '^https?://[^/]+')
    dir="${base%/*}/"
    grep -oiE '<link[^>]+>' home.html | grep -iE 'rel=["'"'"']?[^"'"'"'>]*(apple-touch-icon|icon)' \
      | grep -oiE 'href=["'"'"'][^"'"'"']+' | sed -E 's/^href=["'"'"']//I' | sed 's/&amp;/\&/g' | head -6 \
      | while read -r h; do
          case "$h" in
            data:*|*.svg|*.svg\?*) continue;;
            http://*|https://*) u="$h";;
            //*) u="https:$h";;
            /*) u="$origin$h";;
            *) u="$dir$h";;
          esac
          i=$((i+1)); curl -s -L -m 20 -A "$UA" --max-filesize 2000000 -o "c$i.img" "$u" || rm -f "c$i.img"
        done
    [ -n "$origin" ] && curl -s -L -m 20 -A "$UA" --max-filesize 2000000 -o "c9.img" -w '' "$origin/apple-touch-icon.png" || true
  fi
  rm -f home.html
  touch .done
}
export -f fetch_one; export CACHE UA
xargs -a "$ROOT/tools/cache/logo-domains.txt" -P 16 -I{} bash -c 'fetch_one "$@"' _ {}
echo "fetched into $CACHE"
