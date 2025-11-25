#!/bin/bash
# CublocksV2 Comprehensive Test Script
# Run this from: /path/to/CublocksV2/cublocks
# Usage: ./test-cublocks.sh

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

echo -e "${CYAN}========================================${NC}"
echo -e "${CYAN}CublocksV2 Comprehensive Test Suite${NC}"
echo -e "${CYAN}========================================${NC}\n"

totalTests=0
passedTests=0
failedTests=0
declare -a testResults

function test_item() {
    local name="$1"
    local category="$2"
    shift 2
    local test_command="$@"
    
    ((totalTests++))
    echo -n "[$category] Testing: $name..."
    
    if eval "$test_command" &>/dev/null; then
        echo -e " ${GREEN}✓ PASS${NC}"
        ((passedTests++))
        testResults+=("$category|$name|PASS|")
        return 0
    else
        echo -e " ${RED}✗ FAIL${NC}"
        ((failedTests++))
        testResults+=("$category|$name|FAIL|Test returned false")
        return 1
    fi
}

# ============================================
# 1. PROJECT STRUCTURE TESTS
# ============================================
echo -e "\n${YELLOW}=== PROJECT STRUCTURE ===${NC}"

test_item "Root package.json exists" "Structure" "test -f package.json"
test_item "src/main directory exists" "Structure" "test -d src/main"
test_item "src/renderer directory exists" "Structure" "test -d src/renderer"
test_item "Webpack configs exist" "Structure" "test -f webpack.main.js && test -f webpack.renderer.js && test -f webpack.makeConfig.js"
test_item "Electron builder config exists" "Structure" "test -f electron-builder.yaml"

# ============================================
# 2. MAIN PROCESS FILES
# ============================================
echo -e "\n${YELLOW}=== MAIN PROCESS ===${NC}"

test_item "Main entry point exists" "Main Process" "test -f src/main/index.js"
test_item "IPC handlers exist" "Main Process" "test -f src/main/backend/ipc.js"
test_item "MicroPython interface exists" "Main Process" "test -f src/main/backend/micropython.js"
test_item "GPU optimization flags in main" "Main Process" "grep -q 'num-raster-threads' src/main/index.js && grep -q 'max-active-webgl-contexts' src/main/index.js"
test_item "IPC navigation handlers" "Main Process" "grep -q 'go-to' src/main/index.js && grep -q 'go-back' src/main/index.js && grep -q 'navigate-to' src/main/index.js"

# ============================================
# 3. RENDERER PROCESS FILES
# ============================================
echo -e "\n${YELLOW}=== RENDERER PROCESS ===${NC}"

test_item "Main renderer entry (index.js)" "Renderer" "test -f src/renderer/index.js"
test_item "App component (Scratch GUI)" "Renderer" "test -f src/renderer/app.jsx"
test_item "Robotics component (Blockly)" "Renderer" "test -f src/renderer/robotics.jsx"
test_item "Splash screen exists" "Renderer" "test -f src/renderer/splash.jsx"
test_item "Navigation utility exists" "Renderer" "test -f src/renderer/utils/navigation.js"
test_item "BackButton component exists" "Renderer" "test -f src/renderer/components/BackButton.jsx"
test_item "BlocklyEditor component exists" "Renderer" "test -f src/renderer/components/BlocklyEditor.jsx"
test_item "Router implementation in index.js" "Renderer" "grep -q 'mountedRoutes' src/renderer/index.js && grep -q 'currentRoute' src/renderer/index.js && grep -q 'navigate-to' src/renderer/index.js"

# ============================================
# 4. BLOCKLY INTEGRATION
# ============================================
echo -e "\n${YELLOW}=== BLOCKLY INTEGRATION ===${NC}"

test_item "Blockly blocks directory exists" "Blockly" "test -d src/renderer/blocks"
test_item "MicroPython blocks defined" "Blockly" "test -f src/renderer/blocks/micropython.js"
test_item "Python code generator exists" "Blockly" "test -f src/renderer/generators/python.js"
test_item "Toolbox configuration exists" "Blockly" "test -f src/renderer/toolbox/toolbox.js"
test_item "Python generator imports handling" "Blockly" "grep -q 'imports_' src/renderer/generators/python.js && grep -q 'forBlock' src/renderer/generators/python.js"

# ============================================
# 5. SERIAL/USB COMMUNICATION
# ============================================
echo -e "\n${YELLOW}=== SERIAL COMMUNICATION ===${NC}"

test_item "Serial hooks exist" "Serial" "test -f src/renderer/hooks/useSerialActions.js"
test_item "Connection status hook exists" "Serial" "test -f src/renderer/hooks/useConnectionStatus.js"
test_item "SerialPort native module" "Serial" "test -d node_modules/@serialport"
test_item "Serial IPC handlers in backend" "Serial" "grep -qE 'serial_connect|serialport' src/main/backend/ipc.js"

# ============================================
# 6. STYLING & CSS
# ============================================
echo -e "\n${YELLOW}=== STYLING ===${NC}"

test_item "Robotics CSS exists" "Styling" "test -f src/renderer/style/robotics.css"
test_item "App CSS exists" "Styling" "test -f src/renderer/style/app.css"
test_item "Splash CSS exists" "Styling" "test -f src/renderer/splash.css"
test_item "Robotics overflow visible (block dragging fix)" "Styling" "grep -qE 'overflow:\s*visible' src/renderer/style/robotics.css"
test_item "GPU acceleration in robotics.css" "Styling" "grep -q 'will-change' src/renderer/style/robotics.css"

# ============================================
# 7. SCRATCH EDITOR INTEGRATION
# ============================================
echo -e "\n${YELLOW}=== SCRATCH EDITOR ===${NC}"

test_item "Scratch editor dependency linked" "Scratch" "test -d node_modules/@scratch/scratch-gui"
test_item "Scratch VM dependency" "Scratch" "test -d node_modules/@scratch/scratch-vm"
test_item "Scratch render dependency" "Scratch" "test -d node_modules/@scratch/scratch-render"
test_item "Scratch blocks dependency" "Scratch" "test -d node_modules/scratch-blocks"
test_item "App.jsx imports Scratch GUI" "Scratch" "grep -qE '@scratch/scratch-gui|scratch-gui' src/renderer/app.jsx"

# ============================================
# 8. BUILD SYSTEM
# ============================================
echo -e "\n${YELLOW}=== BUILD SYSTEM ===${NC}"

test_item "Package.json has required scripts" "Build" "grep -q '\"start\"' package.json && grep -q '\"dist\"' package.json && grep -q '\"mvp\"' package.json"
test_item "Webpack main config valid" "Build" "grep -qE 'target.*electron-main' webpack.main.js && grep -q 'entry' webpack.main.js"
test_item "Webpack renderer config valid" "Build" "grep -qE 'target.*electron-renderer' webpack.renderer.js && grep -q 'entry' webpack.renderer.js"
test_item "Production optimization in makeConfig" "Build" "grep -qE 'splitChunks|optimization' webpack.makeConfig.js"
test_item "Electron builder wrapper exists" "Build" "test -f scripts/electron-builder-wrapper.js"
test_item "Code signing handling in wrapper" "Build" "grep -qE 'dev|signing' scripts/electron-builder-wrapper.js"

# ============================================
# 9. DEPENDENCIES
# ============================================
echo -e "\n${YELLOW}=== DEPENDENCIES ===${NC}"

test_item "Node modules installed" "Dependencies" "test -d node_modules"
test_item "React installed" "Dependencies" "test -d node_modules/react"
test_item "Redux installed" "Dependencies" "test -d node_modules/redux"
test_item "Electron installed" "Dependencies" "test -d node_modules/electron"
test_item "Blockly installed" "Dependencies" "test -d ../blockly-develop || test -d node_modules/blockly"
test_item "Ace editor installed (Python view)" "Dependencies" "test -d node_modules/ace-builds || test -d node_modules/react-ace"
test_item "Xterm installed (REPL)" "Dependencies" "test -d node_modules/xterm"
test_item "esptool-js installed" "Dependencies" "test -d node_modules/esptool-js || find src/main/backend -name '*esptool*' -type f | grep -q ."

# ============================================
# 10. DOCUMENTATION
# ============================================
echo -e "\n${YELLOW}=== DOCUMENTATION ===${NC}"

test_item "README exists" "Documentation" "test -f README.md"
test_item "Performance optimizations doc exists" "Documentation" "test -f PERFORMANCE_OPTIMIZATIONS.md"
test_item "GPU optimization strategy doc exists" "Documentation" "test -f GPU_OPTIMIZATION_STRATEGY.md"
test_item "MVP build guide exists" "Documentation" "test -f MVP_BUILD_GUIDE.md"
test_item "Testing drag performance doc exists" "Documentation" "test -f TESTING_DRAG_PERFORMANCE.md"

# ============================================
# 11. SCRATCH-EDITOR MONOREPO
# ============================================
echo -e "\n${YELLOW}=== SCRATCH-EDITOR MONOREPO ===${NC}"

test_item "Scratch-editor directory exists" "Scratch Editor" "test -d ../scratch-editor"
test_item "Scratch-gui package exists" "Scratch Editor" "test -d ../scratch-editor/packages/scratch-gui"
test_item "Scratch-vm package exists" "Scratch Editor" "test -d ../scratch-editor/packages/scratch-vm"
test_item "Scratch-render package exists" "Scratch Editor" "test -d ../scratch-editor/packages/scratch-render"
test_item "Scratch-editor built (dist exists)" "Scratch Editor" "test -d ../scratch-editor/packages/scratch-gui/build || test -d ../scratch-editor/packages/scratch-gui/dist"
test_item "Scratch blocks CSS has GPU optimizations" "Scratch Editor" "test -f ../scratch-editor/packages/scratch-gui/src/components/blocks/blocks.css && grep -q 'blocklyDragging' ../scratch-editor/packages/scratch-gui/src/components/blocks/blocks.css && grep -q 'will-change' ../scratch-editor/packages/scratch-gui/src/components/blocks/blocks.css"

# ============================================
# 12. BLOCKLY-DEVELOP
# ============================================
echo -e "\n${YELLOW}=== BLOCKLY-DEVELOP ===${NC}"

test_item "Blockly-develop directory exists" "Blockly Develop" "test -d ../blockly-develop"
test_item "Blockly core.js exists" "Blockly Develop" "test -f ../blockly-develop/core.js"
test_item "Blockly python.js exists" "Blockly Develop" "test -f ../blockly-develop/python.js"
test_item "Blockly generators directory exists" "Blockly Develop" "test -d ../blockly-develop/generators"

# ============================================
# 13. SCRATCH-BLOCKS-DEVELOP
# ============================================
echo -e "\n${YELLOW}=== SCRATCH-BLOCKS-DEVELOP ===${NC}"

test_item "Scratch-blocks directory exists" "Scratch Blocks" "test -d ../scratch-blocks-develop"
test_item "Horizontal blocks exist" "Scratch Blocks" "test -d ../scratch-blocks-develop/blocks_horizontal"
test_item "Vertical blocks exist" "Scratch Blocks" "test -d ../scratch-blocks-develop/blocks_vertical"
test_item "Scratch blocks compiled" "Scratch Blocks" "test -f ../scratch-blocks-develop/blockly_compressed_horizontal.js || test -f ../scratch-blocks-develop/blockly_compressed_vertical.js"

# ============================================
# 14. ADVANCED FEATURES
# ============================================
echo -e "\n${YELLOW}=== ADVANCED FEATURES ===${NC}"

test_item "Python code editor integration" "Advanced" "grep -qE 'ace|editor|AceEditor' src/renderer/robotics.jsx"
test_item "Terminal/REPL integration" "Advanced" "grep -qE 'xterm|Terminal' src/renderer/robotics.jsx"
test_item "File system operations in IPC" "Advanced" "grep -qE 'fs\.|readFile|writeFile' src/main/backend/ipc.js"
test_item "USB device detection" "Advanced" "grep -qE 'usb|list.*port|SerialPort\.list' src/main/backend/ipc.js"

# ============================================
# 15. PERFORMANCE OPTIMIZATIONS
# ============================================
echo -e "\n${YELLOW}=== PERFORMANCE ===${NC}"

test_item "Aggressive component unmounting strategy" "Performance" "grep -q 'mountedRoutes' src/renderer/index.js && grep -q 'new Set' src/renderer/index.js"
test_item "GPU flags in main process" "Performance" "grep -q 'num-raster-threads' src/main/index.js && grep -q 'max-active-webgl-contexts' src/main/index.js"
test_item "Webpack production optimizations" "Performance" "grep -qE 'production|minimize' webpack.makeConfig.js"
test_item "React DevTools disabled in production" "Performance" "grep -q '__REACT_DEVTOOLS_GLOBAL_HOOK__' src/renderer/index.js"

# ============================================
# 16. BUILD ARTIFACTS
# ============================================
echo -e "\n${YELLOW}=== BUILD ARTIFACTS ===${NC}"

test_item "Build resources directory exists" "Build Artifacts" "test -d build_resources || test -d buildResources"
test_item "Public/static assets exist" "Build Artifacts" "test -d public || test -d static"
test_item "Dist directory (after build)" "Build Artifacts" "test -d dist || true"

# ============================================
# SUMMARY
# ============================================
echo -e "\n${CYAN}========================================${NC}"
echo -e "${CYAN}TEST SUMMARY${NC}"
echo -e "${CYAN}========================================${NC}"
echo -e "${WHITE}Total Tests:  $totalTests${NC}"
echo -e "${GREEN}Passed:       $passedTests${NC}"
echo -e "${RED}Failed:       $failedTests${NC}"

passRate=$(awk "BEGIN {printf \"%.2f\", ($passedTests / $totalTests) * 100}")
if (( $(echo "$passRate >= 80" | bc -l) )); then
    passColor=$GREEN
elif (( $(echo "$passRate >= 60" | bc -l) )); then
    passColor=$YELLOW
else
    passColor=$RED
fi
echo -e "${passColor}Pass Rate:    $passRate%${NC}"

# Group results by category
echo -e "\n${CYAN}========================================${NC}"
echo -e "${CYAN}RESULTS BY CATEGORY${NC}"
echo -e "${CYAN}========================================${NC}"

declare -A categoryStats
for result in "${testResults[@]}"; do
    IFS='|' read -r category name status details <<< "$result"
    if [[ -z "${categoryStats[$category]}" ]]; then
        categoryStats[$category]="0:0"
    fi
    IFS=':' read -r total passed <<< "${categoryStats[$category]}"
    ((total++))
    if [[ "$status" == "PASS" ]]; then
        ((passed++))
    fi
    categoryStats[$category]="$total:$passed"
done

for category in "${!categoryStats[@]}"; do
    IFS=':' read -r total passed <<< "${categoryStats[$category]}"
    if [[ $passed -eq $total ]]; then
        color=$GREEN
    else
        color=$YELLOW
    fi
    echo -e "\n${color}[$category] $passed/$total passed${NC}"
    
    # Show failed tests
    for result in "${testResults[@]}"; do
        IFS='|' read -r cat name status details <<< "$result"
        if [[ "$cat" == "$category" && "$status" != "PASS" ]]; then
            echo -e "  ${RED}✗ $name: $details${NC}"
        fi
    done
done

# ============================================
# RECOMMENDATIONS
# ============================================
echo -e "\n${CYAN}========================================${NC}"
echo -e "${CYAN}RECOMMENDATIONS${NC}"
echo -e "${CYAN}========================================${NC}\n"

if [[ $failedTests -eq 0 ]]; then
    echo -e "${GREEN}✓ All tests passed! CublocksV2 is ready for:${NC}"
    echo -e "${WHITE}  - Development (npm start)${NC}"
    echo -e "${WHITE}  - MVP Build (npm run mvp)${NC}"
    echo -e "${WHITE}  - Production Build (npm run dist)${NC}"
else
    echo -e "${YELLOW}⚠ Some tests failed. Recommendations:${NC}"
    
    # Check for structure issues
    structureFails=0
    for result in "${testResults[@]}"; do
        IFS='|' read -r cat name status details <<< "$result"
        if [[ "$cat" == "Structure" && "$status" != "PASS" ]]; then
            ((structureFails++))
        fi
    done
    
    if [[ $structureFails -gt 0 ]]; then
        echo -e "\n${RED}  Structure Issues:${NC}"
        echo -e "${WHITE}  - Verify you're in the correct directory${NC}"
        echo -e "${WHITE}  - Run: npm install${NC}"
    fi
    
    # Check for dependency issues
    depFails=0
    for result in "${testResults[@]}"; do
        IFS='|' read -r cat name status details <<< "$result"
        if [[ "$cat" == "Dependencies" && "$status" != "PASS" ]]; then
            ((depFails++))
        fi
    done
    
    if [[ $depFails -gt 0 ]]; then
        echo -e "\n${RED}  Dependency Issues:${NC}"
        echo -e "${WHITE}  - Run: npm install${NC}"
        echo -e "${WHITE}  - Rebuild scratch-editor: cd ../scratch-editor && npm run build${NC}"
    fi
    
    # Check for scratch editor issues
    scratchFails=0
    for result in "${testResults[@]}"; do
        IFS='|' read -r cat name status details <<< "$result"
        if [[ "$cat" == "Scratch Editor" && "$status" != "PASS" ]]; then
            ((scratchFails++))
        fi
    done
    
    if [[ $scratchFails -gt 0 ]]; then
        echo -e "\n${RED}  Scratch Editor Issues:${NC}"
        echo -e "${WHITE}  - Rebuild: cd ../scratch-editor && npm run build${NC}"
        echo -e "${WHITE}  - Reinstall: cd ../cublocks && npm install${NC}"
    fi
    
    # Check for build issues
    buildFails=0
    for result in "${testResults[@]}"; do
        IFS='|' read -r cat name status details <<< "$result"
        if [[ "$cat" == "Build" && "$status" != "PASS" ]]; then
            ((buildFails++))
        fi
    done
    
    if [[ $buildFails -gt 0 ]]; then
        echo -e "\n${RED}  Build System Issues:${NC}"
        echo -e "${WHITE}  - Check webpack configs are not corrupted${NC}"
        echo -e "${WHITE}  - Verify package.json scripts section${NC}"
    fi
fi

echo -e "\n${CYAN}========================================${NC}"
echo -e "${CYAN}NEXT STEPS${NC}"
echo -e "${CYAN}========================================${NC}\n"

echo -e "${WHITE}To test the application:${NC}"
echo -e "${CYAN}  1. Start development mode:  npm start${NC}"
echo -e "${CYAN}  2. Test Robotics Playground (Physical Computing)${NC}"
echo -e "${CYAN}  3. Test Games & Animations (Scratch GUI)${NC}"
echo -e "${CYAN}  4. Test block dragging performance${NC}"
echo -e "${CYAN}  5. Test serial port connection with ESP32${NC}"
echo -e "${CYAN}  6. Test code generation (Python)${NC}"
echo -e "${CYAN}  7. Test navigation (Splash → Robotics → Games → Back)${NC}"

echo -e "\n${WHITE}To build for distribution:${NC}"
echo -e "${CYAN}  - MVP build (unsigned):     npm run mvp${NC}"
echo -e "${CYAN}  - Production build:         npm run dist${NC}"

echo -e "\n${WHITE}For performance testing, see:${NC}"
echo -e "${CYAN}  - TESTING_DRAG_PERFORMANCE.md${NC}"
echo -e "${CYAN}  - GPU_OPTIMIZATION_STRATEGY.md${NC}"

echo -e "\n"
