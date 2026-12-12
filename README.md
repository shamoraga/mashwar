# Tamsheya · تمشية

Find places in Riyadh that match your mood, café-first: specialty coffee, Wi-Fi study spots, late-night hangouts, food, desserts, activities, family days, the outdoors and culture.

It's an installable web app (PWA). One codebase runs on iPhone, Android and desktop, with no app store needed.

## Features
- **Moods:** Cafés (default), Hang out, Late night, Study, Eat, Desserts, Fun & games, Family, Outdoors, Culture, Something new, Everything
- **Genre chips for each mood:** for example, Cafés has Specialty / Wi-Fi / Outdoor seating / Drive-thru / 24/7 / Open late, and Eat has 17 cuisine groups
- **Open now:** live opening status worked out from OpenStreetMap opening hours in Riyadh time ("Open · until 2:00 AM", "Closed · opens tomorrow 4:00 PM"), plus a weekly hours table
- **Filters sheet:** price, distance, chains vs independents, must-haves (Wi-Fi, outdoor seating, drive-thru, 24/7, wheelchair access, vegetarian, kids, delivery), and sort order
- **Editor's picks:** 47 hand-written places with highlights, a local tip and the best time to go, shown in a carousel above the full list
- **About 12,600 places from OpenStreetMap and Overture Maps** (around 3,600 cafés, 3,700 restaurants and 2,700 fast-food spots), merged with the picks. Duplicates are removed, and chains are grouped under their nearest branch with a "+N branches" label
- **Detail tags** come only from real data (OSM tags, plus Overture categories, phones and websites): Wi-Fi, outdoor/indoor seating, A/C, drive-thru, takeaway, delivery, wheelchair access, vegetarian, kids, smoking, reservations, 24/7, breakfast, specialty coffee, plus cuisine, phone, website and Instagram
- **Maps:** Google Maps and one-tap directions
- **Logos:** each place's own brand icon where one could be found (about 3 in 10 places), otherwise a category emoji
- **Arabic & English** with a full right-to-left layout; Arabic is picked automatically on Arabic-language phones
- Search in Arabic or English (names, tags, cuisines), saved places, Surprise me, sharing, dark mode, offline support, and infinite scroll

## Run locally
```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1
```
Then open http://localhost:5173.

## Refreshing the place data
Download fresh data from both sources (only needed every month or two):
```powershell
powershell -ExecutionPolicy Bypass -File tools/fetch-osm.ps1
```
```powershell
tools/bin/duckdb.exe -no-agent -f tools/fetch-overture.sql
```
Then rebuild `places.json`:
```powershell
powershell -ExecutionPolicy Bypass -File tools/build-places.ps1
```
- `fetch-osm.ps1` queries the free Overpass API for named places in the Riyadh bounding box and saves `tools/cache/osm-raw.json`.
- `fetch-overture.sql` reads only the Riyadh area of Overture's worldwide Places files (about 45,000 rows) into `tools/cache/overture-riyadh.parquet`. Update the release name in the file first; the latest is listed at https://stac.overturemaps.org/catalog.json.
- `build-places.ps1` runs `build-osm.ps1` (OSM tags → categories and detail tags), then `build-places.sql`. That script maps Overture categories, drops closed, low-confidence (< 0.45) and junk listings, removes duplicates, matches places both sources share (same or similar name within about 130 m, with OSM kept and Overture's phone and website added), and writes `places.json` (1.8 MB, about 0.5 MB compressed).

DuckDB (the query tool) lives in `tools/bin/`, which git ignores. Get it again from https://github.com/duckdb/duckdb/releases (duckdb-cli-windows-amd64.zip). After refreshing, bump `VERSION` in `sw.js` so installed copies update.

**Licences:** OSM data is © OpenStreetMap contributors (ODbL). Overture Places is CDLA-Permissive-2.0, with some records under Apache-2.0 (Foursquare) and CC0. The app footer credits both, and every detail sheet links to OpenStreetMap so people can add missing details. Keep these credits.

### Refreshing the logos
Run these after rebuilding `places.json`:
```bash
bash tools/fetch-logos.sh
```
```powershell
powershell -ExecutionPolicy Bypass -File tools/build-logos.ps1
```
```powershell
tools/bin/duckdb.exe -no-agent -f tools/assign-logos.sql
```
- **`fetch-logos.sh`** (Git Bash): for every place website it downloads icon candidates into `tools/cache/logos-raw/`. Sources, in order: Google's favicon service, the site's own `<link rel="icon">` / `apple-touch-icon` tags, then `/apple-touch-icon.png`. Social, link-in-bio and delivery sites are skipped.
- **`build-logos.ps1`**: keeps the sharpest square icon per site (48 px or more) and saves it as a 96 px PNG in `logos/`. It drops blank icons, booking/QR/store platforms, and website-builder defaults (the same icon on 3+ unrelated sites).
- **`assign-logos.sql`**: writes `logos/index.json` (place id → file) and only gives a place a logo when it is really that brand:
  - a site used by one or two places counts as their own;
  - for a site shared by a chain, only branches whose name contains the chain's brand words get its logo;
  - a site shared by many unrelated places (a mall, hotel or booking platform) gives no logo;
  - branches carrying the same OSM `brand` tag share the logo when their logo'd branches agree.

Logos are stored on the site itself, so viewing them never contacts Google or the brands. They are trademarks of their owners, shown only to identify each place, and the footer says so.

## Code layout
| File | What it holds |
|---|---|
| `js/i18n.js` | Interface text (en/ar), categories, moods, tags, cuisines, districts, brand price tiers |
| `js/hours.js` | OSM `opening_hours` parser and open-now logic (Riyadh time zone) |
| `js/app.js` | Merging, filtering, rendering, sheets, location, saved places |
| `data.js` / `data-ar.js` | Editor's picks (English / Arabic text by `id`) |
| `places.json` | Generated places (OSM + Overture) |

## ⚠️ Know the data's limits
- **Coverage:** about 12,600 places covers most cafés and restaurants, but newer or tiny spots may be missing. Overture's listings come mostly from Meta, so a few may be outdated or closed.
- **Details are sparse but real:** opening hours and amenities like Wi-Fi come only from OSM (about 300 places have hours). Overture adds phones and websites but no hours. Missing ≠ absent.
- **Prices for OSM places are estimates** (by brand, or by category), labelled "estimate" in the app.
- The picks' amenities, prices and tips come from general knowledge and should be checked on the ground.

## Deploy (free)
Any static host works: GitHub Pages, Netlify or Vercel. Upload the folder as is. GPS and installing need HTTPS.

## Install on a phone
- **iPhone (Safari):** Share → *Add to Home Screen*
- **Android (Chrome):** menu → *Install app*

## Brand
- **Name:** Tamsheya · تمشية, Saudi for "a stroll, let's go out" (نطلع تمشية؟).
- **Logo** (`icons/icon.svg`): the letter **ت**, the first letter of تمشية. Its bowl is a walking route with footstep dots, and its two dots are a dot and a map pin. It also reads as a friendly winking face.
- **Files:** `icon.svg` (rounded, for the web), `icon-square.svg` (full-bleed, for app stores), PNGs at 192/512/180 px, a maskable 512 px icon, and `store-icon-1024.png` for App Store / Google Play listings. The PNGs were rendered from the SVGs with headless Microsoft Edge.
- **Colours:** desert orange `#E06B3E` → `#B83E27`, cream `#FFF6EA`, background sand `#F7F1E8`.
