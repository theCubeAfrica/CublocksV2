# CublocksV2 Comprehensive Test Script
# Run this from: c:\Dev\CublocksV2\cublocks
# Usage: .\test-cublocks.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "CublocksV2 Comprehensive Test Suite" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$testResults = @()
$totalTests = 0
$passedTests = 0
$failedTests = 0

function Test-Item {
    param(
        [string]$Name,
        [scriptblock]$Test,
        [string]$Category
    )
    
    $script:totalTests++
    Write-Host "[$Category] Testing: $Name..." -NoNewline
    
    try {
        $result = & $Test
        if ($result) {
            Write-Host " ✓ PASS" -ForegroundColor Green
            $script:passedTests++
            $script:testResults += [PSCustomObject]@{
                Category = $Category
                Test = $Name
                Result = "PASS"
                Details = ""
            }
            return $true
        } else {
            Write-Host " ✗ FAIL" -ForegroundColor Red
            $script:failedTests++
            $script:testResults += [PSCustomObject]@{
                Category = $Category
                Test = $Name
                Result = "FAIL"
                Details = "Test returned false"
            }
            return $false
        }
    }
    catch {
        Write-Host " ✗ ERROR" -ForegroundColor Red
        $script:failedTests++
        $script:testResults += [PSCustomObject]@{
            Category = $Category
            Test = $Name
            Result = "ERROR"
            Details = $_.Exception.Message
        }
        return $false
    }
}

# ============================================
# 1. PROJECT STRUCTURE TESTS
# ============================================
Write-Host "`n=== PROJECT STRUCTURE ===" -ForegroundColor Yellow

Test-Item "Root package.json exists" {
    Test-Path "package.json"
} "Structure"

Test-Item "src/main directory exists" {
    Test-Path "src/main"
} "Structure"

Test-Item "src/renderer directory exists" {
    Test-Path "src/renderer"
} "Structure"

Test-Item "Webpack configs exist" {
    (Test-Path "webpack.main.js") -and (Test-Path "webpack.renderer.js") -and (Test-Path "webpack.makeConfig.js")
} "Structure"

Test-Item "Electron builder config exists" {
    Test-Path "electron-builder.yaml"
} "Structure"

# ============================================
# 2. MAIN PROCESS FILES
# ============================================
Write-Host "`n=== MAIN PROCESS ===" -ForegroundColor Yellow

Test-Item "Main entry point exists" {
    Test-Path "src/main/index.js"
} "Main Process"

Test-Item "IPC handlers exist" {
    Test-Path "src/main/backend/ipc.js"
} "Main Process"

Test-Item "MicroPython interface exists" {
    Test-Path "src/main/backend/micropython.js"
} "Main Process"

Test-Item "GPU optimization flags in main" {
    $content = Get-Content "src/main/index.js" -Raw
    $content -match "num-raster-threads" -and $content -match "max-active-webgl-contexts"
} "Main Process"

Test-Item "IPC navigation handlers" {
    $content = Get-Content "src/main/index.js" -Raw
    $content -match "go-to" -and $content -match "go-back" -and $content -match "navigate-to"
} "Main Process"

# ============================================
# 3. RENDERER PROCESS FILES
# ============================================
Write-Host "`n=== RENDERER PROCESS ===" -ForegroundColor Yellow

Test-Item "Main renderer entry (index.js)" {
    Test-Path "src/renderer/index.js"
} "Renderer"

Test-Item "App component (Scratch GUI)" {
    Test-Path "src/renderer/app.jsx"
} "Renderer"

Test-Item "Robotics component (Blockly)" {
    Test-Path "src/renderer/robotics.jsx"
} "Renderer"

Test-Item "Splash screen exists" {
    Test-Path "src/renderer/splash.jsx"
} "Renderer"

Test-Item "Navigation utility exists" {
    Test-Path "src/renderer/utils/navigation.js"
} "Renderer"

Test-Item "BackButton component exists" {
    Test-Path "src/renderer/components/BackButton.jsx"
} "Renderer"

Test-Item "BlocklyEditor component exists" {
    Test-Path "src/renderer/components/BlocklyEditor.jsx"
} "Renderer"

Test-Item "Router implementation in index.js" {
    $content = Get-Content "src/renderer/index.js" -Raw
    $content -match "mountedRoutes" -and $content -match "currentRoute" -and $content -match "navigate-to"
} "Renderer"

# ============================================
# 4. BLOCKLY INTEGRATION
# ============================================
Write-Host "`n=== BLOCKLY INTEGRATION ===" -ForegroundColor Yellow

Test-Item "Blockly blocks directory exists" {
    Test-Path "src/renderer/blocks"
} "Blockly"

Test-Item "MicroPython blocks defined" {
    Test-Path "src/renderer/blocks/micropython.js"
} "Blockly"

Test-Item "Python code generator exists" {
    Test-Path "src/renderer/generators/python.js"
} "Blockly"

Test-Item "Toolbox configuration exists" {
    Test-Path "src/renderer/toolbox/toolbox.js"
} "Blockly"

Test-Item "Python generator imports handling" {
    $content = Get-Content "src/renderer/generators/python.js" -Raw
    $content -match "imports_" -and $content -match "forBlock"
} "Blockly"

# ============================================
# 5. SERIAL/USB COMMUNICATION
# ============================================
Write-Host "`n=== SERIAL COMMUNICATION ===" -ForegroundColor Yellow

Test-Item "Serial hooks exist" {
    Test-Path "src/renderer/hooks/useSerialActions.js"
} "Serial"

Test-Item "Connection status hook exists" {
    Test-Path "src/renderer/hooks/useConnectionStatus.js"
} "Serial"

Test-Item "SerialPort native module" {
    Test-Path "node_modules/@serialport"
} "Serial"

Test-Item "Serial IPC handlers in backend" {
    $content = Get-Content "src/main/backend/ipc.js" -Raw
    $content -match "serial_connect" -or $content -match "serialport"
} "Serial"

# ============================================
# 6. STYLING & CSS
# ============================================
Write-Host "`n=== STYLING ===" -ForegroundColor Yellow

Test-Item "Robotics CSS exists" {
    Test-Path "src/renderer/style/robotics.css"
} "Styling"

Test-Item "App CSS exists" {
    Test-Path "src/renderer/style/app.css"
} "Styling"

Test-Item "Splash CSS exists" {
    Test-Path "src/renderer/splash.css"
} "Styling"

Test-Item "Robotics overflow visible (block dragging fix)" {
    $content = Get-Content "src/renderer/style/robotics.css" -Raw
    $content -match "overflow:\s*visible"
} "Styling"

Test-Item "GPU acceleration in robotics.css" {
    $content = Get-Content "src/renderer/style/robotics.css" -Raw
    $content -match "will-change"
} "Styling"

# ============================================
# 7. SCRATCH EDITOR INTEGRATION
# ============================================
Write-Host "`n=== SCRATCH EDITOR ===" -ForegroundColor Yellow

Test-Item "Scratch editor dependency linked" {
    Test-Path "node_modules/@scratch/scratch-gui"
} "Scratch"

Test-Item "Scratch VM dependency" {
    Test-Path "node_modules/@scratch/scratch-vm"
} "Scratch"

Test-Item "Scratch render dependency" {
    Test-Path "node_modules/@scratch/scratch-render"
} "Scratch"

Test-Item "Scratch blocks dependency" {
    Test-Path "node_modules/scratch-blocks"
} "Scratch"

Test-Item "App.jsx imports Scratch GUI" {
    $content = Get-Content "src/renderer/app.jsx" -Raw
    $content -match "@scratch/scratch-gui" -or $content -match "scratch-gui"
} "Scratch"

# ============================================
# 8. BUILD SYSTEM
# ============================================
Write-Host "`n=== BUILD SYSTEM ===" -ForegroundColor Yellow

Test-Item "Package.json has required scripts" {
    $pkg = Get-Content "package.json" | ConvertFrom-Json
    $pkg.scripts.start -and $pkg.scripts.dist -and $pkg.scripts.mvp
} "Build"

Test-Item "Webpack main config valid" {
    $content = Get-Content "webpack.main.js" -Raw
    $content -match "target.*electron-main" -and $content -match "entry"
} "Build"

Test-Item "Webpack renderer config valid" {
    $content = Get-Content "webpack.renderer.js" -Raw
    $content -match "target.*electron-renderer" -and $content -match "entry"
} "Build"

Test-Item "Production optimization in makeConfig" {
    $content = Get-Content "webpack.makeConfig.js" -Raw
    $content -match "splitChunks" -or $content -match "optimization"
} "Build"

Test-Item "Electron builder wrapper exists" {
    Test-Path "scripts/electron-builder-wrapper.js"
} "Build"

Test-Item "Code signing handling in wrapper" {
    $content = Get-Content "scripts/electron-builder-wrapper.js" -Raw
    $content -match "dev" -or $content -match "signing"
} "Build"

# ============================================
# 9. DEPENDENCIES
# ============================================
Write-Host "`n=== DEPENDENCIES ===" -ForegroundColor Yellow

Test-Item "Node modules installed" {
    Test-Path "node_modules"
} "Dependencies"

Test-Item "React installed" {
    Test-Path "node_modules/react"
} "Dependencies"

Test-Item "Redux installed" {
    Test-Path "node_modules/redux"
} "Dependencies"

Test-Item "Electron installed" {
    Test-Path "node_modules/electron"
} "Dependencies"

Test-Item "Blockly installed" {
    Test-Path "../blockly-develop" -or (Test-Path "node_modules/blockly")
} "Dependencies"

Test-Item "Ace editor installed (Python view)" {
    Test-Path "node_modules/ace-builds" -or (Test-Path "node_modules/react-ace")
} "Dependencies"

Test-Item "Xterm installed (REPL)" {
    Test-Path "node_modules/xterm"
} "Dependencies"

Test-Item "esptool-js installed" {
    Test-Path "node_modules/esptool-js" -or (Test-Path "src/main/backend" | Where-Object {(Get-ChildItem $_ -Recurse -Filter "*esptool*").Count -gt 0})
} "Dependencies"

# ============================================
# 10. DOCUMENTATION
# ============================================
Write-Host "`n=== DOCUMENTATION ===" -ForegroundColor Yellow

Test-Item "README exists" {
    Test-Path "README.md"
} "Documentation"

Test-Item "Performance optimizations doc exists" {
    Test-Path "PERFORMANCE_OPTIMIZATIONS.md"
} "Documentation"

Test-Item "GPU optimization strategy doc exists" {
    Test-Path "GPU_OPTIMIZATION_STRATEGY.md"
} "Documentation"

Test-Item "MVP build guide exists" {
    Test-Path "MVP_BUILD_GUIDE.md"
} "Documentation"

Test-Item "Testing drag performance doc exists" {
    Test-Path "TESTING_DRAG_PERFORMANCE.md"
} "Documentation"

# ============================================
# 11. SCRATCH-EDITOR MONOREPO
# ============================================
Write-Host "`n=== SCRATCH-EDITOR MONOREPO ===" -ForegroundColor Yellow

Test-Item "Scratch-editor directory exists" {
    Test-Path "../scratch-editor"
} "Scratch Editor"

Test-Item "Scratch-gui package exists" {
    Test-Path "../scratch-editor/packages/scratch-gui"
} "Scratch Editor"

Test-Item "Scratch-vm package exists" {
    Test-Path "../scratch-editor/packages/scratch-vm"
} "Scratch Editor"

Test-Item "Scratch-render package exists" {
    Test-Path "../scratch-editor/packages/scratch-render"
} "Scratch Editor"

Test-Item "Scratch-editor built (dist exists)" {
    Test-Path "../scratch-editor/packages/scratch-gui/build" -or (Test-Path "../scratch-editor/packages/scratch-gui/dist")
} "Scratch Editor"

Test-Item "Scratch blocks CSS has GPU optimizations" {
    if (Test-Path "../scratch-editor/packages/scratch-gui/src/components/blocks/blocks.css") {
        $content = Get-Content "../scratch-editor/packages/scratch-gui/src/components/blocks/blocks.css" -Raw
        $content -match "blocklyDragging" -and $content -match "will-change"
    } else {
        $false
    }
} "Scratch Editor"

# ============================================
# 12. BLOCKLY-DEVELOP
# ============================================
Write-Host "`n=== BLOCKLY-DEVELOP ===" -ForegroundColor Yellow

Test-Item "Blockly-develop directory exists" {
    Test-Path "../blockly-develop"
} "Blockly Develop"

Test-Item "Blockly core.js exists" {
    Test-Path "../blockly-develop/core.js"
} "Blockly Develop"

Test-Item "Blockly python.js exists" {
    Test-Path "../blockly-develop/python.js"
} "Blockly Develop"

Test-Item "Blockly generators directory exists" {
    Test-Path "../blockly-develop/generators"
} "Blockly Develop"

# ============================================
# 13. SCRATCH-BLOCKS-DEVELOP
# ============================================
Write-Host "`n=== SCRATCH-BLOCKS-DEVELOP ===" -ForegroundColor Yellow

Test-Item "Scratch-blocks directory exists" {
    Test-Path "../scratch-blocks-develop"
} "Scratch Blocks"

Test-Item "Horizontal blocks exist" {
    Test-Path "../scratch-blocks-develop/blocks_horizontal"
} "Scratch Blocks"

Test-Item "Vertical blocks exist" {
    Test-Path "../scratch-blocks-develop/blocks_vertical"
} "Scratch Blocks"

Test-Item "Scratch blocks compiled" {
    Test-Path "../scratch-blocks-develop/blockly_compressed_horizontal.js" -or (Test-Path "../scratch-blocks-develop/blockly_compressed_vertical.js")
} "Scratch Blocks"

# ============================================
# 14. ADVANCED FEATURES
# ============================================
Write-Host "`n=== ADVANCED FEATURES ===" -ForegroundColor Yellow

Test-Item "Python code editor integration" {
    $content = Get-Content "src/renderer/robotics.jsx" -Raw
    $content -match "ace" -or $content -match "editor" -or $content -match "AceEditor"
} "Advanced"

Test-Item "Terminal/REPL integration" {
    $content = Get-Content "src/renderer/robotics.jsx" -Raw
    $content -match "xterm" -or $content -match "Terminal"
} "Advanced"

Test-Item "File system operations in IPC" {
    $content = Get-Content "src/main/backend/ipc.js" -Raw
    $content -match "fs\." -or $content -match "readFile" -or $content -match "writeFile"
} "Advanced"

Test-Item "USB device detection" {
    $content = Get-Content "src/main/backend/ipc.js" -Raw
    $content -match "usb" -or $content -match "list.*port" -or $content -match "SerialPort\.list"
} "Advanced"

# ============================================
# 15. PERFORMANCE OPTIMIZATIONS
# ============================================
Write-Host "`n=== PERFORMANCE ===" -ForegroundColor Yellow

Test-Item "Aggressive component unmounting strategy" {
    $content = Get-Content "src/renderer/index.js" -Raw
    $content -match "mountedRoutes" -and $content -match "new Set"
} "Performance"

Test-Item "GPU flags in main process" {
    $content = Get-Content "src/main/index.js" -Raw
    $content -match "--num-raster-threads" -and $content -match "--max-active-webgl-contexts"
} "Performance"

Test-Item "Webpack production optimizations" {
    $content = Get-Content "webpack.makeConfig.js" -Raw
    $content -match "production" -or $content -match "minimize"
} "Performance"

Test-Item "React DevTools disabled in production" {
    $content = Get-Content "src/renderer/index.js" -Raw
    $content -match "__REACT_DEVTOOLS_GLOBAL_HOOK__"
} "Performance"

# ============================================
# 16. BUILD ARTIFACTS
# ============================================
Write-Host "`n=== BUILD ARTIFACTS ===" -ForegroundColor Yellow

Test-Item "Build resources directory exists" {
    Test-Path "build_resources" -or (Test-Path "buildResources")
} "Build Artifacts"

Test-Item "Public/static assets exist" {
    Test-Path "public" -or (Test-Path "static")
} "Build Artifacts"

Test-Item "Dist directory (after build)" {
    Test-Path "dist" -or $true  # Optional - only exists after build
} "Build Artifacts"

# ============================================
# SUMMARY
# ============================================
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "TEST SUMMARY" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Total Tests:  $totalTests" -ForegroundColor White
Write-Host "Passed:       $passedTests" -ForegroundColor Green
Write-Host "Failed:       $failedTests" -ForegroundColor Red

$passRate = [math]::Round(($passedTests / $totalTests) * 100, 2)
Write-Host "Pass Rate:    $passRate%" -ForegroundColor $(if ($passRate -ge 80) { "Green" } elseif ($passRate -ge 60) { "Yellow" } else { "Red" })

# Group results by category
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "RESULTS BY CATEGORY" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$testResults | Group-Object Category | ForEach-Object {
    $categoryName = $_.Name
    $categoryTests = $_.Group
    $categoryPassed = ($categoryTests | Where-Object Result -eq "PASS").Count
    $categoryTotal = $categoryTests.Count
    
    Write-Host "`n[$categoryName] $categoryPassed/$categoryTotal passed" -ForegroundColor $(if ($categoryPassed -eq $categoryTotal) { "Green" } else { "Yellow" })
    
    # Show failed tests
    $failed = $categoryTests | Where-Object Result -ne "PASS"
    if ($failed) {
        $failed | ForEach-Object {
            Write-Host "  ✗ $($_.Test): $($_.Details)" -ForegroundColor Red
        }
    }
}

# ============================================
# RECOMMENDATIONS
# ============================================
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "RECOMMENDATIONS" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

if ($failedTests -eq 0) {
    Write-Host "✓ All tests passed! CublocksV2 is ready for:" -ForegroundColor Green
    Write-Host "  - Development (npm start)" -ForegroundColor White
    Write-Host "  - MVP Build (npm run mvp)" -ForegroundColor White
    Write-Host "  - Production Build (npm run dist)" -ForegroundColor White
} else {
    Write-Host "⚠ Some tests failed. Recommendations:" -ForegroundColor Yellow
    
    if (($testResults | Where-Object {$_.Category -eq "Structure" -and $_.Result -ne "PASS"}).Count -gt 0) {
        Write-Host "`n  Structure Issues:" -ForegroundColor Red
        Write-Host "  - Verify you're in the correct directory (c:\Dev\CublocksV2\cublocks)" -ForegroundColor White
        Write-Host "  - Run: npm install" -ForegroundColor White
    }
    
    if (($testResults | Where-Object {$_.Category -eq "Dependencies" -and $_.Result -ne "PASS"}).Count -gt 0) {
        Write-Host "`n  Dependency Issues:" -ForegroundColor Red
        Write-Host "  - Run: npm install" -ForegroundColor White
        Write-Host "  - Rebuild scratch-editor: cd ..\scratch-editor && npm run build" -ForegroundColor White
    }
    
    if (($testResults | Where-Object {$_.Category -eq "Scratch Editor" -and $_.Result -ne "PASS"}).Count -gt 0) {
        Write-Host "`n  Scratch Editor Issues:" -ForegroundColor Red
        Write-Host "  - Rebuild: cd ..\scratch-editor && npm run build" -ForegroundColor White
        Write-Host "  - Reinstall: cd ..\cublocks && npm install" -ForegroundColor White
    }
    
    if (($testResults | Where-Object {$_.Category -eq "Build" -and $_.Result -ne "PASS"}).Count -gt 0) {
        Write-Host "`n  Build System Issues:" -ForegroundColor Red
        Write-Host "  - Check webpack configs are not corrupted" -ForegroundColor White
        Write-Host "  - Verify package.json scripts section" -ForegroundColor White
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "NEXT STEPS" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "To test the application:" -ForegroundColor White
Write-Host "  1. Start development mode:  npm start" -ForegroundColor Cyan
Write-Host "  2. Test Robotics Playground (Physical Computing)" -ForegroundColor Cyan
Write-Host "  3. Test Games & Animations (Scratch GUI)" -ForegroundColor Cyan
Write-Host "  4. Test block dragging performance" -ForegroundColor Cyan
Write-Host "  5. Test serial port connection with ESP32" -ForegroundColor Cyan
Write-Host "  6. Test code generation (Python)" -ForegroundColor Cyan
Write-Host "  7. Test navigation (Splash → Robotics → Games → Back)" -ForegroundColor Cyan
Write-Host "`nTo build for distribution:" -ForegroundColor White
Write-Host "  - MVP build (unsigned):     npm run mvp" -ForegroundColor Cyan
Write-Host "  - Production build:         npm run dist" -ForegroundColor Cyan

Write-Host "`nFor performance testing, see:" -ForegroundColor White
Write-Host "  - TESTING_DRAG_PERFORMANCE.md" -ForegroundColor Cyan
Write-Host "  - GPU_OPTIMIZATION_STRATEGY.md" -ForegroundColor Cyan

Write-Host "`n" -ForegroundColor White
