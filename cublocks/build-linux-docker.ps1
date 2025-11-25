# Build Linux packages using Docker from Windows
# This runs electron-builder inside a Linux Docker container

Write-Host "Building Linux packages using Docker..." -ForegroundColor Cyan

# Check Docker is running
$dockerRunning = docker ps 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Error "Docker is not running. Please start Docker Desktop first."
    exit 1
}

Write-Host "✓ Docker is running" -ForegroundColor Green

# Get absolute path
$projectPath = (Get-Location).Path

Write-Host "Building in Docker container..." -ForegroundColor Cyan
Write-Host "This will take 5-10 minutes on first run (pulling images)..." -ForegroundColor Yellow

# Run electron-builder in electronuserland/builder Docker image
docker run --rm `
    -v "${projectPath}:/project" `
    -w /project `
    electronuserland/builder:wine `
    /bin/bash -c "npm run compile; npx electron-builder --linux --x64"

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ Build completed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Linux packages created in dist/:" -ForegroundColor Cyan
    Get-ChildItem dist/*.AppImage, dist/*.deb, dist/*.rpm -ErrorAction SilentlyContinue | ForEach-Object {
        $sizeMB = [math]::Round($_.Length / 1MB, 2)
        Write-Host "  $($_.Name) ($sizeMB MB)" -ForegroundColor White
    }
} else {
    Write-Error "Build failed with exit code $LASTEXITCODE"
    exit $LASTEXITCODE
}
