# Turns tools/cache/osm-raw.json (from fetch-osm.ps1) into tools/cache/osm-places.json (build-places.ps1 merges it into places.json).
# Every detail tag comes from what OpenStreetMap contributors recorded — nothing is invented here.
# Usage: powershell -ExecutionPolicy Bypass -File tools/build-osm.ps1
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Web.Extensions
$root = Split-Path $PSScriptRoot -Parent
$rawPath = Join-Path $PSScriptRoot 'cache\osm-raw.json'
$ser = New-Object System.Web.Script.Serialization.JavaScriptSerializer
$ser.MaxJsonLength = [int]::MaxValue
$raw = $ser.DeserializeObject([IO.File]::ReadAllText($rawPath, [Text.Encoding]::UTF8))
$els = $raw['elements']
Write-Host "Raw elements: $($els.Count)"

function Get-T($tags, $k) { if ($tags.ContainsKey($k)) { return [string]$tags[$k] } return $null }
function Test-Arabic($s) { return $s -match '[؀-ۿ]' }
function Get-Norm($s) {
  if (-not $s) { return '' }
  $s = $s.ToLowerInvariant() -replace '[إأآا]', 'ا' -replace 'ة', 'ه' -replace 'ى', 'ي' -replace "[^\p{L}\p{N}]", ''
  return $s -replace '^(al|ال)', ''
}

$specialtyRx = '(?i)roast|specialty|speciality|brew|barista|v60|drip|single origin|مختص|محمص|تحميص|% ?arabica|elixir|اكسير|camel step|خطوة جمل|brew92|برو٩٢|overdose|half million|هاف مليون|dose cafe|core coffee'
$massRx = '(?i)dunkin|دانكن|starbucks|ستاربكس|tim hortons|تيم هورتنز|barn|بارنز|costa|كوستا|caribou|كاريبو|dr\.? ?cafe|د\.? ?كيف|kudu|كودو'
$skipHistoric = @('wayside_cross','milestone','boundary_stone','memorial','tomb','grave_yard')

function Get-Category($t) {
  $a = Get-T $t 'amenity'; $sh = Get-T $t 'shop'; $le = Get-T $t 'leisure'; $to = Get-T $t 'tourism'; $sp = Get-T $t 'sport'; $hi = Get-T $t 'historic'; $of = Get-T $t 'office'
  switch ($a) {
    'cafe' { return 'cafe' } 'hookah_lounge' { return 'shisha' } 'restaurant' { return 'restaurant' } 'fast_food' { return 'fastfood' }
    'food_court' { return 'foodcourt' } 'ice_cream' { return 'icecream' } 'library' { return 'library' } 'coworking_space' { return 'cowork' }
    'cinema' { return 'cinema' } 'theatre' { return 'theatre' } 'arts_centre' { return 'gallery' }
  }
  switch ($sh) {
    'coffee' { return 'cafe' } 'tea' { return 'cafe' } 'mall' { return 'mall' } 'bakery' { return 'bakery' }
    'pastry' { return 'dessert' } 'confectionery' { return 'dessert' } 'chocolate' { return 'dessert' } 'books' { return 'books' }
  }
  if ($of -eq 'coworking') { return 'cowork' }
  if ($sp) {
    if ($sp -match 'padel') { return 'padel' } if ($sp -match 'bowling|10pin') { return 'bowling' } if ($sp -match 'karting') { return 'karting' }
    if ($sp -match 'climbing') { return 'climbing' } if ($sp -match 'ice_skating') { return 'icerink' } if ($sp -match 'billiards') { return 'billiards' }
    if ($sp -match 'equestrian') { return 'equestrian' } if ($sp -match 'archery|shooting') { return 'archery' } if ($sp -match 'tennis') { return 'tennis' }
  }
  switch ($le) {
    'park' { return 'park' } 'garden' { return 'park' } 'water_park' { return 'waterpark' } 'amusement_arcade' { return 'arcade' }
    'bowling_alley' { return 'bowling' } 'escape_game' { return 'escape' } 'trampoline_park' { return 'trampoline' }
    'miniature_golf' { return 'minigolf' } 'ice_rink' { return 'icerink' } 'golf_course' { return 'golf' }
  }
  switch ($to) {
    'museum' { return 'museum' } 'attraction' { return 'attraction' } 'viewpoint' { return 'viewpoint' } 'theme_park' { return 'themepark' }
    'zoo' { return 'zoo' } 'aquarium' { return 'zoo' } 'gallery' { return 'gallery' }
  }
  if ($hi -and ($skipHistoric -notcontains $hi)) { return 'heritage' }
  return $null
}

$places = New-Object System.Collections.Generic.List[object]
foreach ($e in $els) {
  $t = $e['tags']; if (-not $t) { continue }
  $name = Get-T $t 'name'; if (-not $name) { continue }
  $cat = Get-Category $t; if (-not $cat) { continue }
  if ($e['type'] -eq 'node') { $lat = $e['lat']; $lon = $e['lon'] } elseif ($e['center']) { $lat = $e['center']['lat']; $lon = $e['center']['lon'] } else { continue }

  $ar = Get-T $t 'name:ar'; $en = Get-T $t 'name:en'
  if (-not $ar -and (Test-Arabic $name)) { $ar = $name }
  if (-not $en -and -not (Test-Arabic $name)) { $en = $name }

  $tags = New-Object System.Collections.Generic.List[string]
  $ia = Get-T $t 'internet_access'; if ($ia -and $ia -match '^(wlan|yes|wifi|terminal)') { $tags.Add('wifi') }
  if ((Get-T $t 'outdoor_seating') -eq 'yes') { $tags.Add('outdoor') }
  if ((Get-T $t 'indoor_seating') -eq 'yes') { $tags.Add('indoorseat') }
  if ((Get-T $t 'air_conditioning') -eq 'yes') { $tags.Add('ac') }
  if ((Get-T $t 'drive_through') -eq 'yes') { $tags.Add('drive') }
  if ((Get-T $t 'takeaway') -match '^(yes|only)') { $tags.Add('takeaway') }
  if ((Get-T $t 'delivery') -eq 'yes') { $tags.Add('delivery') }
  if ((Get-T $t 'wheelchair') -match '^(yes|limited)') { $tags.Add('access') }
  if ((Get-T $t 'diet:vegetarian') -match '^(yes|only)' -or (Get-T $t 'diet:vegan') -match '^(yes|only)') { $tags.Add('veg') }
  if ((Get-T $t 'fee') -eq 'no') { $tags.Add('free') }
  if ((Get-T $t 'kids_area') -eq 'yes' -or (Get-T $t 'changing_table') -eq 'yes') { $tags.Add('kids') }
  if ((Get-T $t 'smoking') -match '^(yes|outside|separated|isolated)') { $tags.Add('smoking') }
  if ((Get-T $t 'reservation') -match '^(yes|required|recommended)') { $tags.Add('reserve') }
  if ((Get-T $t 'opening_hours') -eq '24/7') { $tags.Add('h24') }
  $cu = Get-T $t 'cuisine'
  if ($cu -and $cu -match 'breakfast') { $tags.Add('breakfast') }
  $brand = Get-T $t 'brand:en'; if (-not $brand) { $brand = Get-T $t 'brand' }
  $hay = ($name + ' ' + $en + ' ' + $brand)
  if ($cat -eq 'cafe' -and $hay -match $specialtyRx -and $hay -notmatch $massRx) { $tags.Add('specialty') }

  $p = [ordered]@{ id = ($e['type'].Substring(0,1) + $e['id']); n = $name; c = $cat; y = [math]::Round([double]$lat, 5); x = [math]::Round([double]$lon, 5) }
  if ($en -and $en -ne $name) { $p.en = $en }
  if ($ar -and $ar -ne $name) { $p.ar = $ar }
  if ($tags.Count) { $p.t = $tags.ToArray() }
  $oh = Get-T $t 'opening_hours'; if ($oh) { $p.h = $oh }
  if ($cu) { $p.cu = $cu.ToLowerInvariant() }
  if ($brand) { $p.b = $brand }
  $w = Get-T $t 'website'; if (-not $w) { $w = Get-T $t 'contact:website' }; if ($w) { $p.w = $w }
  $ph = Get-T $t 'phone'; if (-not $ph) { $ph = Get-T $t 'contact:phone' }; if ($ph) { $p.ph = ($ph -split ';')[0].Trim() }
  $ig = Get-T $t 'contact:instagram'; if ($ig) { $p.ig = $ig }
  $sub = Get-T $t 'addr:suburb'; if (-not $sub) { $sub = Get-T $t 'addr:district' }; if (-not $sub) { $sub = Get-T $t 'addr:neighbourhood' }; if ($sub) { $p.s = $sub }
  $p._k = Get-Norm $name
  $places.Add($p)
}
Write-Host "Usable places: $($places.Count)"

# Chains: names that repeat 4+ times become a brand even without a brand tag.
$counts = @{}
foreach ($p in $places) { if ($p._k) { $counts[$p._k] = 1 + [int]$counts[$p._k] } }
foreach ($p in $places) { if (-not $p.Contains('b') -and $p._k -and $counts[$p._k] -ge 4) { $p.b = $(if ($p.Contains('en')) { $p.en } else { $p.n }) } }

# De-duplicate: same normalized name within ~60 m (e.g. a node and a building outline for one café).
$groups = $places | Group-Object { $_._k }
$keep = New-Object System.Collections.Generic.List[object]
foreach ($g in $groups) {
  $items = @($g.Group | Sort-Object { - ((@($_.Keys)).Count) })
  $kept = New-Object System.Collections.Generic.List[object]
  foreach ($it in $items) {
    $dup = $false
    foreach ($k in $kept) { if ([math]::Abs($k.y - $it.y) -lt 0.0006 -and [math]::Abs($k.x - $it.x) -lt 0.0006) { $dup = $true; break } }
    if (-not $dup) { $kept.Add($it) }
  }
  foreach ($k in $kept) { $k = $k.psobject.BaseObject; $k.Remove("_k"); $d = New-Object "System.Collections.Generic.Dictionary[string,object]"; foreach ($key in @($k.Keys)) { $v = $k[$key]; if ($v -is [psobject]) { $v = $v.psobject.BaseObject }; $d[$key] = $v }; $keep.Add($d) }
}
Write-Host "After de-duplication: $($keep.Count)"
$keep | Group-Object { $_["c"] } | Sort-Object Count -Descending | ForEach-Object { Write-Host ("  {0,-12} {1}" -f $_.Name, $_.Count) }

$arr = New-Object "System.Collections.Generic.List[object]"; foreach ($k in $keep) { $arr.Add($k) }
$json = "{""v"":""" + (Get-Date -Format "yyyy-MM-dd") + """,""src"":""OpenStreetMap contributors (ODbL)"",""p"":" + $ser.Serialize($arr) + "}"
# JavaScriptSerializer escapes < > & ' — unescape for readability/size
$json = $json -replace '\\u003c', '<' -replace '\\u003e', '>' -replace '\\u0026', '&' -replace '\\u0027', "'"
$outPath = Join-Path $PSScriptRoot 'cache\osm-places.json'
[IO.File]::WriteAllText($outPath, $json, (New-Object Text.UTF8Encoding $false))
Write-Host ("Wrote tools/cache/osm-places.json ({0:N2} MB). Next: run tools/build-places.ps1" -f ((Get-Item $outPath).Length / 1MB))
