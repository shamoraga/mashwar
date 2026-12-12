# Rebuilds places.json from the cached downloads: OSM (build-osm.ps1) + Overture (build-places.sql).
# Refresh downloads first with fetch-osm.ps1 and: tools/bin/duckdb.exe -no-agent -f tools/fetch-overture.sql
$root = Split-Path $PSScriptRoot -Parent
Push-Location $root
try {
  & powershell -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'build-osm.ps1')
  & (Join-Path $PSScriptRoot 'bin\duckdb.exe') -no-agent -f (Join-Path $PSScriptRoot 'build-places.sql')
  Write-Host ("Wrote places.json ({0:N2} MB). Bump VERSION in sw.js so installed copies update." -f ((Get-Item 'places.json').Length / 1MB))
} finally { Pop-Location }
