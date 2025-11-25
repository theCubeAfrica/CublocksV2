# Convert ICO to PNG for Linux builds
# Extracts the largest icon from the ICO file (or creates 256x256 if needed)

$icoPath = Join-Path $PSScriptRoot "cubeicon.ico"
$pngPath = Join-Path $PSScriptRoot "cubeicon.png"

if (-not (Test-Path $icoPath)) {
    Write-Error "cubeicon.ico not found!"
    exit 1
}

Write-Host "Converting cubeicon.ico to cubeicon.png (256x256 minimum)..."

# Load the ICO file
Add-Type -AssemblyName System.Drawing
$ico = [System.Drawing.Icon]::new($icoPath)

# Get the largest bitmap from ICO
$bitmap = $ico.ToBitmap()

$originalWidth = $bitmap.Width
$originalHeight = $bitmap.Height

# If the icon is smaller than 256x256, resize it
if ($bitmap.Width -lt 256 -or $bitmap.Height -lt 256) {
    Write-Host "Original icon is ${originalWidth}x${originalHeight}, resizing to 256x256..."
    $newBitmap = New-Object System.Drawing.Bitmap(256, 256)
    $graphics = [System.Drawing.Graphics]::FromImage($newBitmap)
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.DrawImage($bitmap, 0, 0, 256, 256)
    $graphics.Dispose()
    $bitmap.Dispose()
    $bitmap = $newBitmap
}

# Save as PNG
$bitmap.Save($pngPath, [System.Drawing.Imaging.ImageFormat]::Png)

$width = $bitmap.Width
$height = $bitmap.Height

$bitmap.Dispose()
$ico.Dispose()

Write-Host "Created cubeicon.png ($width x $height)" -ForegroundColor Green
Write-Host "Ready for Linux build!" -ForegroundColor Green
