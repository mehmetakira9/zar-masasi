# Kultivasyon Bloklari - ikon uretici (System.Drawing)
param([string]$Out = (Join-Path $PSScriptRoot '..\bloklar\icons'))
Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force $Out | Out-Null

function New-RR([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = 2 * $r
  $p.AddArc($x, $y, $d, $d, 180, 90); $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90); $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $p.CloseFigure(); return $p
}
function C([string]$hex) { return [System.Drawing.ColorTranslator]::FromHtml($hex) }

function Draw-Icon([int]$size, [bool]$maskable, [string]$file) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'
  $g.Clear([System.Drawing.Color]::Transparent)
  $s = [float]$size
  # arka plan
  if ($maskable) { $bg = New-Object System.Drawing.Drawing2D.GraphicsPath; $bg.AddRectangle((New-Object System.Drawing.RectangleF 0, 0, $s, $s)) }
  else { $bg = New-RR ($s * 0.03) ($s * 0.03) ($s * 0.94) ($s * 0.94) ($s * 0.2) }
  $lg = New-Object System.Drawing.Drawing2D.LinearGradientBrush (New-Object System.Drawing.PointF 0, 0), (New-Object System.Drawing.PointF 0, $s), (C '#0b2a33'), (C '#05101a')
  $g.FillPath($lg, $bg)
  # merkez parıltı
  $glow = New-Object System.Drawing.Drawing2D.GraphicsPath; $glow.AddEllipse($s * 0.12, $s * 0.12, $s * 0.76, $s * 0.76)
  $pg = New-Object System.Drawing.Drawing2D.PathGradientBrush $glow
  $pg.CenterColor = [System.Drawing.Color]::FromArgb(90, 95, 224, 200); $pg.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 95, 224, 200))
  $g.FillPath($pg, $glow)
  if (-not $maskable) { $pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(140, 95, 224, 200)), ($s * 0.012); $g.DrawPath($pen, $bg) }

  # içerik ölçeği (maskable için güvenli alan)
  $k = if ($maskable) { 0.72 } else { 0.86 }
  $cell = $s * 0.235 * $k
  $ox = $s / 2 - 1.5 * $cell; $oy = $s / 2 - 0.62 * $cell
  # çatal biçimi: üstte 1, altta 3 blok (her biri farklı element)
  $blocks = @(
    @(1, 0, '#ffc069', '#e2502f', '#6e140b'),  # ateş
    @(0, 1, '#8ef0a0', '#2fa055', '#0d4a22'),  # ağaç
    @(1, 1, '#f3d48c', '#b8823a', '#553510'),  # toprak
    @(2, 1, '#9ad8ff', '#2f84e0', '#0d3570')   # su
  )
  foreach ($b in $blocks) {
    $x = $ox + $b[0] * $cell; $y = $oy + $b[1] * $cell; $m = $cell * 0.05
    $rp = New-RR ($x + $m) ($y + $m) ($cell - 2 * $m) ($cell - 2 * $m) ($cell * 0.18)
    $br = New-Object System.Drawing.Drawing2D.LinearGradientBrush (New-Object System.Drawing.PointF $x, $y), (New-Object System.Drawing.PointF ($x + $cell), ($y + $cell)), (C $b[2]), (C $b[4])
    $blend = New-Object System.Drawing.Drawing2D.ColorBlend 3
    $blend.Colors = @((C $b[2]), (C $b[3]), (C $b[4])); $blend.Positions = @([float]0, [float]0.45, [float]1)
    $br.InterpolationColors = $blend
    $g.FillPath($br, $rp)
    $g.DrawPath((New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(200, (C $b[4]))), ($cell * 0.04)), $rp)
    # iç halka
    $ip = New-RR ($x + $cell * 0.18) ($y + $cell * 0.18) ($cell * 0.64) ($cell * 0.64) ($cell * 0.1)
    $g.DrawPath((New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(70, 255, 255, 255)), ($cell * 0.035)), $ip)
    # parlak nokta
    $g.FillEllipse((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(210, 255, 255, 255))), ($x + $cell * 0.38), ($y + $cell * 0.38), ($cell * 0.24), ($cell * 0.24))
  }
  # yıldırım
  $bx = $ox + 2.55 * $cell; $by = $oy - 0.95 * $cell; $bs = $cell * 0.95
  $pts = @(
    (New-Object System.Drawing.PointF ($bx + 0.55 * $bs), ($by)),
    (New-Object System.Drawing.PointF ($bx + 0.05 * $bs), ($by + 0.6 * $bs)),
    (New-Object System.Drawing.PointF ($bx + 0.4 * $bs), ($by + 0.6 * $bs)),
    (New-Object System.Drawing.PointF ($bx + 0.2 * $bs), ($by + 1.15 * $bs)),
    (New-Object System.Drawing.PointF ($bx + 0.8 * $bs), ($by + 0.45 * $bs)),
    (New-Object System.Drawing.PointF ($bx + 0.45 * $bs), ($by + 0.45 * $bs))
  )
  $g.FillPolygon((New-Object System.Drawing.SolidBrush (C '#ffe98f')), $pts)
  $g.DrawPolygon((New-Object System.Drawing.Pen (C '#8a6a10'), ($s * 0.006)), $pts)
  $g.Dispose()
  $bmp.Save($file, [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
}

Draw-Icon 192 $false (Join-Path $Out 'icon-192.png')
Draw-Icon 512 $false (Join-Path $Out 'icon-512.png')
Draw-Icon 512 $true (Join-Path $Out 'icon-maskable-512.png')

# exe için .ico (PNG gömülü: 16, 32, 48, 256)
$icoDir = Join-Path $PSScriptRoot 'windows-baslatici'
New-Item -ItemType Directory -Force $icoDir | Out-Null
$sizes = 16, 32, 48, 256; $pngs = @()
foreach ($z in $sizes) { $f = Join-Path $env:TEMP "kb-ico-$z.png"; Draw-Icon $z $false $f; $pngs += , [IO.File]::ReadAllBytes($f); Remove-Item $f }
$ms = New-Object IO.MemoryStream; $w = New-Object IO.BinaryWriter $ms
$w.Write([UInt16]0); $w.Write([UInt16]1); $w.Write([UInt16]$sizes.Count)
$offset = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) {
  $z = $sizes[$i]; $b = if ($z -ge 256) { 0 } else { $z }
  $w.Write([byte]$b); $w.Write([byte]$b); $w.Write([byte]0); $w.Write([byte]0)
  $w.Write([UInt16]1); $w.Write([UInt16]32); $w.Write([UInt32]$pngs[$i].Length); $w.Write([UInt32]$offset)
  $offset += $pngs[$i].Length
}
foreach ($p in $pngs) { $w.Write($p) }
$w.Flush(); [IO.File]::WriteAllBytes((Join-Path $icoDir 'icon.ico'), $ms.ToArray())
"tamam"
