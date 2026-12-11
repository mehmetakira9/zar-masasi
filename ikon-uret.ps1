param([string]$Out)
Add-Type -AssemblyName System.Drawing
function New-Icon([int]$size, [string]$path, [bool]$maskable) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'
  $s = $size / 512.0
  $bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush((New-Object System.Drawing.Point 0,0), (New-Object System.Drawing.Point $size,$size), [System.Drawing.Color]::FromArgb(255,42,30,18), [System.Drawing.Color]::FromArgb(255,14,10,7))
  if ($maskable) { $g.FillRectangle($bg, 0, 0, $size, $size) }
  else {
    $gp = New-Object System.Drawing.Drawing2D.GraphicsPath; $r = 110 * $s
    $gp.AddArc(0,0,$r,$r,180,90); $gp.AddArc($size-$r,0,$r,$r,270,90); $gp.AddArc($size-$r,$size-$r,$r,$r,0,90); $gp.AddArc(0,$size-$r,$r,$r,90,90); $gp.CloseFigure()
    $g.FillPath($bg, $gp)
  }
  $k = if ($maskable) { 0.72 } else { 0.9 }
  $off = (512 - 512 * $k) / 2
  function P([double]$x, [double]$y) { New-Object System.Drawing.PointF ((($off + $x * $k) * $s), (($off + $y * $k) * $s)) }
  $gold = New-Object System.Drawing.Drawing2D.LinearGradientBrush((P 100 60), (P 420 470), [System.Drawing.Color]::FromArgb(255,244,212,130), [System.Drawing.Color]::FromArgb(255,201,116,63))
  # Kalkan
  $sh = New-Object System.Drawing.Drawing2D.GraphicsPath
  $sh.AddLine((P 256 40), (P 440 132)); $sh.AddLine((P 440 132), (P 440 300))
  $sh.AddBezier((P 440 300), (P 440 390), (P 350 450), (P 256 478))
  $sh.AddBezier((P 256 478), (P 162 450), (P 72 390), (P 72 300))
  $sh.AddLine((P 72 300), (P 72 132)); $sh.CloseFigure()
  $g.FillPath($gold, $sh)
  $in = New-Object System.Drawing.Drawing2D.GraphicsPath
  $in.AddLine((P 256 84), (P 400 156)); $in.AddLine((P 400 156), (P 400 294))
  $in.AddBezier((P 400 294), (P 400 364), (P 330 414), (P 256 436))
  $in.AddBezier((P 256 436), (P 182 414), (P 112 364), (P 112 294))
  $in.AddLine((P 112 294), (P 112 156)); $in.CloseFigure()
  $g.FillPath((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255,22,16,10))), $in)
  # Figür (kafa + omuzlar)
  $hp = P 196 150; $g.FillEllipse($gold, $hp.X, $hp.Y, 120 * $k * $s, 120 * $k * $s)
  $bd = New-Object System.Drawing.Drawing2D.GraphicsPath
  $bd.AddBezier((P 142 380), (P 150 312), (P 200 290), (P 256 290))
  $bd.AddBezier((P 256 290), (P 312 290), (P 362 312), (P 370 380))
  $bd.AddBezier((P 370 380), (P 336 408), (P 296 426), (P 256 436))
  $bd.AddBezier((P 256 436), (P 216 426), (P 176 408), (P 142 380))
  $g.FillPath($gold, $bd)
  $g.Dispose(); $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
}
New-Item -ItemType Directory -Force $Out | Out-Null
New-Icon 192 (Join-Path $Out 'icon-192.png') $false
New-Icon 512 (Join-Path $Out 'icon-512.png') $false
New-Icon 512 (Join-Path $Out 'icon-maskable-512.png') $true
New-Icon 256 (Join-Path $Out 'icon-256.png') $false
