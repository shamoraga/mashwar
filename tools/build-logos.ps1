# Step 2 of 2: pick the best icon per domain, drop blurry/generic ones, write logos/*.png + logos/index.json
# Run after tools/fetch-logos.sh:  powershell -ExecutionPolicy Bypass -File tools\build-logos.ps1
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$raw = Join-Path $root 'tools\cache\logos-raw'
$outDir = Join-Path $root 'logos'
$SIZE = 96; $MIN = 48

function Open-Img([string]$path) {
  $b = [IO.File]::ReadAllBytes($path)
  if ($b.Length -lt 64) { return $null }
  try {
    if ($b[0] -eq 0 -and $b[1] -eq 0 -and $b[2] -eq 1 -and $b[3] -eq 0) {
      $ico = New-Object System.Drawing.Icon($path, 256, 256); $bmp = $ico.ToBitmap(); $ico.Dispose(); return $bmp
    }
    $ms = New-Object IO.MemoryStream(, $b)
    return New-Object System.Drawing.Bitmap($ms)
  } catch { return $null }
}

function Get-Resized($img, [int]$s) {
  $bmp = New-Object System.Drawing.Bitmap($s, $s, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.SmoothingMode = 'HighQuality'; $g.PixelOffsetMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'
  $g.Clear([System.Drawing.Color]::Transparent)
  $w = $img.Width; $h = $img.Height; $k = [Math]::Min($s / $w, $s / $h)
  $dw = [int][Math]::Round($w * $k); $dh = [int][Math]::Round($h * $k)
  $g.DrawImage($img, [int](($s - $dw) / 2), [int](($s - $dh) / 2), $dw, $dh)
  $g.Dispose(); return $bmp
}

# Small signature to spot the same generic icon reused by unrelated sites, and blank icons.
function Get-Signature($bmp) {
  $t = Get-Resized $bmp 12
  $sb = New-Object Text.StringBuilder; $vals = @()  # 12x12, 4 grey levels
  for ($y = 0; $y -lt 12; $y++) { for ($x = 0; $x -lt 12; $x++) {
    $c = $t.GetPixel($x, $y); $v = if ($c.A -lt 40) { 255 } else { [int](($c.R * 3 + $c.G * 6 + $c.B) / 10) }
    $vals += $v; [void]$sb.Append([char](65 + [int]($v / 64)))
  } }
  $t.Dispose()
  $mean = ($vals | Measure-Object -Average).Average
  $var = ($vals | ForEach-Object { ($_ - $mean) * ($_ - $mean) } | Measure-Object -Average).Average
  return @{ sig = $sb.ToString(); flat = ($var -lt 60) }
}

$suffix = 'com','net','org','sa','co','me','io','app','store','shop','cafe','ae','info','online','site','biz','uk','us','gov','edu','menu','restaurant'
function Get-BrandRoot([string]$d) {
  $parts = [Collections.Generic.List[string]]$d.Split('.')
  while ($parts.Count -gt 1 -and $suffix -contains $parts[$parts.Count - 1]) { $parts.RemoveAt($parts.Count - 1) }
  return $parts[$parts.Count - 1]
}

# Platforms and sites whose icon is not the place's own logo (checked by eye)
$platform = "(^|\.)(apple\.com|wikipedia\.org|foodbit\.io|yallaqrcodes\.com|qrco\.de|salla\.sa|zid\.store|sevenrooms\.com|opentable\.com|t\.co|g\.co|bit\.ly|ordable\.co|square\.site|wixsite\.com|myshopify\.com|foodics\.online|kfc-arabia\.com|costaksa\.com|javacafe\.com\.sa|javacafe\.world|voxcinemas\.com)$"
$picked = @{}
$dirs = Get-ChildItem $raw -Directory | Where-Object { $_.Name -notmatch "\.$" -and $_.Name -match "\." }
$n = 0
foreach ($dir in $dirs) {
  if ($dir.Name -match $platform) { continue }
  $n++; if ($n % 200 -eq 0) { Write-Host "  $n / $($dirs.Count)" }
  $best = $null; $bestScore = 0
  foreach ($f in Get-ChildItem $dir.FullName -File | Where-Object { $_.Name -ne '.done' }) {
    $img = Open-Img $f.FullName
    if (-not $img) { continue }
    $w = $img.Width; $h = $img.Height; $ratio = $w / [double]$h
    $score = [Math]::Min($w, $h)
    if ($ratio -lt 0.8 -or $ratio -gt 1.25) { $score = 0 }
    if ($f.Name -like 'c*') { $score += 1 }   # prefer the site's own file on ties
    if ($score -gt $bestScore) { if ($best) { $best.Dispose() }; $best = $img; $bestScore = $score } else { $img.Dispose() }
  }
  if (-not $best -or $bestScore -lt $MIN) { if ($best) { $best.Dispose() }; continue }
  $out = Get-Resized $best $SIZE; $best.Dispose()
  $s = Get-Signature $out
  if ($s.flat) { $out.Dispose(); continue }
  $ms = New-Object IO.MemoryStream; $out.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png); $out.Dispose()
  $picked[$dir.Name] = @{ bytes = $ms.ToArray(); sig = $s.sig; root = (Get-BrandRoot $dir.Name) }
}

# Drop icons shared by 3+ unrelated brands (website-builder defaults).
$generic = $picked.GetEnumerator() | Group-Object { $_.Value.sig } | Where-Object { ($_.Group | ForEach-Object { $_.Value.root } | Sort-Object -Unique).Count -ge 3 }
$drop = @{}; foreach ($g in $generic) { foreach ($e in $g.Group) { $drop[$e.Key] = 1 } }

if (Test-Path $outDir) { Remove-Item "$outDir\*.png" -Force -ErrorAction SilentlyContinue } else { New-Item -ItemType Directory $outDir | Out-Null }
$md5 = [Security.Cryptography.MD5]::Create()
$index = [ordered]@{}
foreach ($k in ($picked.Keys | Sort-Object)) {
  if ($drop[$k]) { continue }
  $bytes = $picked[$k].bytes
  $name = (([BitConverter]::ToString($md5.ComputeHash($bytes)) -replace '-', '').Substring(0, 10).ToLower()) + '.png'
  $path = Join-Path $outDir $name
  if (-not (Test-Path $path)) { [IO.File]::WriteAllBytes($path, $bytes) }
  $index[$k] = $name
}
$csv = "dom,file`n" + (($index.GetEnumerator() | ForEach-Object { $_.Key + "," + $_.Value }) -join "`n")
[IO.File]::WriteAllText((Join-Path $root "tools\cache\logo-domains.csv"), $csv, (New-Object Text.UTF8Encoding($false)))
foreach ($g in $generic) { "  generic icon dropped for: " + (($g.Group | ForEach-Object { $_.Key }) -join ", ") }
$files = Get-ChildItem "$outDir\*.png"
"domains with a logo (before per-place matching): $($index.Count) of $($dirs.Count)  (generic dropped: $($drop.Count))"
"files: $($files.Count), total $([Math]::Round((($files | Measure-Object Length -Sum).Sum) / 1MB, 2)) MB"
