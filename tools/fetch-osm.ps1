# Downloads Riyadh places from OpenStreetMap (Overpass API, free) into tools/cache/osm-raw.json.
# Usage: powershell -ExecutionPolicy Bypass -File tools/fetch-osm.ps1
# Then:  powershell -ExecutionPolicy Bypass -File tools/build-osm.ps1
$ErrorActionPreference = 'Stop'
$cache = Join-Path $PSScriptRoot 'cache'
New-Item -ItemType Directory -Force $cache | Out-Null
$bbox = '24.40,46.30,25.10,47.10'   # south,west,north,east — greater Riyadh
$query = @"
[out:json][timeout:300];
(
  nwr["amenity"~"^(cafe|restaurant|fast_food|ice_cream|library|cinema|coworking_space|hookah_lounge|food_court|arts_centre|theatre)$"]["name"]($bbox);
  nwr["shop"~"^(mall|bakery|pastry|confectionery|chocolate|coffee|books|tea)$"]["name"]($bbox);
  nwr["leisure"~"^(park|garden|water_park|amusement_arcade|bowling_alley|escape_game|trampoline_park|miniature_golf|ice_rink|golf_course)$"]["name"]($bbox);
  nwr["leisure"~"^(sports_centre|pitch)$"]["sport"~"padel|bowling|10pin|karting|climbing|ice_skating|billiards|equestrian|archery|shooting|tennis"]["name"]($bbox);
  nwr["tourism"~"^(museum|attraction|viewpoint|theme_park|zoo|gallery|aquarium)$"]["name"]($bbox);
  nwr["historic"]["name"]($bbox);
  nwr["office"="coworking"]["name"]($bbox);
);
out center tags;
"@
$mirrors = @('https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass-api.de/api/interpreter')
foreach ($m in $mirrors) {
  try {
    Write-Host "Querying $m ..."
    Invoke-WebRequest -Uri $m -Method Post -Body @{ data = $query } -UserAgent 'tamsheya-app-data/1.0' -TimeoutSec 400 -OutFile (Join-Path $cache 'osm-raw.json') -UseBasicParsing
    $head = [IO.File]::ReadAllText((Join-Path $cache "osm-raw.json")).Substring(0, 1)
    if ($head -ne "{") { throw "Mirror returned an error page instead of data" }
    $size = (Get-Item (Join-Path $cache "osm-raw.json")).Length
    Write-Host ("Saved osm-raw.json ({0:N1} MB)" -f ($size / 1MB))
    exit 0
  } catch { Write-Warning "Failed on ${m}: $($_.Exception.Message)" }
}
exit 1
