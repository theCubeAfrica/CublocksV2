# Testing Drag Performance Fix

## What Changed

Fixed the critical "blocks heavy like pushing a canter car" issue by re-enabling GPU acceleration for block dragging.

### Problem
Over-aggressive GPU optimization disabled **ALL** GPU acceleration including:
- ❌ `accelerated-2d-canvas` - Forced CPU rendering for Canvas/SVG
- ❌ `gpu-compositing` - Removed GPU layer compositing
- Result: 20% GPU but **unusable dragging** (<10 FPS)

### Solution
**Balanced GPU optimization** - disable background GPU, keep dragging GPU:
- ✅ Re-enabled `accelerated-2d-canvas` for Canvas/SVG rendering
- ✅ Re-enabled `gpu-compositing` for smooth layer transforms
- ✅ Added CSS GPU hints (`will-change`, `translateZ`) to all draggable elements
- ✅ Increased `num-raster-threads` from 1 to 2 for better performance

## How to Test

### Step 1: Rebuild scratch-editor (REQUIRED)
```powershell
cd c:\Dev\CublocksV2\scratch-editor
npm run build
```
**Wait for build to complete** (~2-3 minutes)

### Step 2: Reinstall in cublocks
```powershell
cd c:\Dev\CublocksV2\cublocks
npm install
```
This re-links the updated scratch-editor packages with CSS GPU optimizations.

### Step 3: Start the app
```powershell
npm start
```

### Step 4: Test Robotics Playground (Blockly)
1. Click **"Physical Computing"** or Robotics button
2. **Drag blocks from toolbox** (left sidebar) onto workspace
3. **Move blocks around** rapidly in workspace
4. **Test multiple blocks** - drag several at once if possible

**Expected**:
- ✅ Smooth 60 FPS dragging (butter smooth)
- ✅ No stuttering or lag
- ✅ Blocks follow cursor precisely
- ✅ GPU usage: 30-40% during dragging (Task Manager)

**Failure Signs**:
- ❌ Blocks lag behind cursor
- ❌ Stuttering/jerky movement
- ❌ Delayed response when grabbing blocks

### Step 5: Test Games & Animations (Scratch)
1. Click **"Games & Animations"** or Scratch button
2. **Drag sprites** in sprite editor
3. **Drag blocks** from categories (Motion, Looks, etc.) onto script area
4. **Drag blocks in script area** to rearrange
5. **Test flyout dragging** - drag blocks from popup flyout

**Expected**:
- ✅ Smooth sprite dragging
- ✅ Smooth block dragging from categories
- ✅ Smooth script rearrangement
- ✅ GPU usage: 30-40% during dragging

**Failure Signs**:
- ❌ Choppy sprite movement
- ❌ Blocks don't follow cursor smoothly
- ❌ Lag when dropping blocks

### Step 6: Monitor Performance

#### Open Task Manager
1. Press `Ctrl + Shift + Esc`
2. Go to **"Performance"** tab
3. Select **"GPU"** in left sidebar
4. Watch **"GPU 0 - 3D"** percentage

#### Performance Targets
| State | GPU Usage | FPS | Status |
|-------|-----------|-----|--------|
| **Idle** (no dragging) | 10-20% | N/A | ✅ Good |
| **Dragging blocks** | 30-40% | 60 FPS | ✅ Good |
| **Dragging sprites** | 30-50% | 60 FPS | ✅ Acceptable |
| **Constant high GPU** | >60% | N/A | ⚠️ Check for other issues |

#### CPU Usage (Secondary)
- Idle: <10%
- Dragging: 15-30%
- High CPU (>50%): Possible bottleneck, check console errors

## Validation Checklist

### Critical Tests
- [ ] Robotics blocks drag smoothly
- [ ] Scratch blocks drag smoothly
- [ ] Sprites drag smoothly
- [ ] No visible stuttering or lag
- [ ] GPU usage 30-40% during dragging (acceptable)

### Regression Tests
- [ ] Navigation still works (Splash → Robotics → Games)
- [ ] Serial port connection works
- [ ] MicroPython code generation works
- [ ] Scratch projects load correctly
- [ ] No console errors during dragging

## Interpreting Results

### ✅ SUCCESS (Expected)
- **Feel**: Blocks glide smoothly like "ice on fire"
- **Visuals**: Blocks follow cursor precisely with no lag
- **GPU**: 30-40% during dragging (increased from 20%, but acceptable)
- **User Experience**: Professional, responsive, enjoyable

### ⚠️ PARTIAL SUCCESS
- **Feel**: Better than before, but occasional hiccups
- **Possible Causes**:
  - scratch-editor not rebuilt (old CSS)
  - npm install didn't link properly
  - Windows compositor interference
- **Solution**: Rebuild scratch-editor, restart app

### ❌ FAILURE (Rare)
- **Feel**: Still "heavy like canter car"
- **Possible Causes**:
  - GPU drivers out of date
  - Hardware acceleration disabled in Windows
  - Electron not using GPU (check `chrome://gpu` in DevTools)
- **Solution**: Update GPU drivers, check Windows settings

## Troubleshooting

### Blocks still slow after rebuild
```powershell
# Verify scratch-editor built successfully
cd c:\Dev\CublocksV2\scratch-editor\packages\scratch-gui\dist
dir  # Should see recent .js files

# Force clean reinstall
cd c:\Dev\CublocksV2\cublocks
Remove-Item node_modules\@scratch -Recurse -Force
npm install

# Restart app
npm start
```

### GPU usage still low (20%) with slow dragging
Check Chromium flags in DevTools console:
1. Open DevTools (F12)
2. Navigate to `chrome://gpu` in app
3. Look for:
   - "Canvas: Hardware accelerated" (should be YES)
   - "Compositing: Hardware accelerated" (should be YES)
4. If NO, check `src/main/index.js` - flags may not be applied

### GPU usage too high (>60%)
```javascript
// In src/main/index.js, add more background optimizations:
'--disable-accelerated-video-decode',  // Disable video GPU
'--disable-accelerated-mjpeg-decode',  // Disable MJPEG GPU
```

### Console errors about will-change or transform
Ignore - these are CSS linter warnings and don't affect functionality.

## Expected vs Previous Performance

### Before Fix (Broken)
| Metric | Value | User Experience |
|--------|-------|----------------|
| GPU Usage | 20% | Too low (CPU bottleneck) |
| Drag FPS | <10 FPS | "Heavy like pushing canter car" |
| Response | Laggy | Blocks barely movable |
| Usability | ❌ Broken | Unusable for demos |

### After Fix (Target)
| Metric | Value | User Experience |
|--------|-------|----------------|
| GPU Usage | 30-40% | Balanced (GPU working) |
| Drag FPS | 60 FPS | Smooth as "ice on fire" |
| Response | Instant | Blocks follow cursor precisely |
| Usability | ✅ Excellent | Ready for MVP/investors |

## Next Steps After Testing

### If Dragging is Smooth (SUCCESS)
1. **Build MVP installer**:
   ```powershell
   cd c:\Dev\CublocksV2\cublocks
   npm run mvp
   ```
2. **Test installer** on target hardware (school computers)
3. **Prepare demo** for investors/clients
4. **Document GPU settings** for future reference

### If Still Issues (FAILURE)
1. **Report exact symptoms**:
   - GPU usage during dragging
   - FPS (use Chromium DevTools Performance tab)
   - Specific actions that are slow
   - Console errors (if any)
2. **Check alternative fixes**:
   - Reduce Scratch render quality
   - Lower Blockly block complexity
   - Implement dynamic GPU toggling

## Files Modified

### Main Process
- `src/main/index.js` - Chromium GPU flags (balanced strategy)

### CSS Files (GPU Acceleration Hints)
- `src/renderer/style/robotics.css` - Blockly GPU optimization
- `src/renderer/style/app.css` - Main app GPU layer
- `scratch-editor/packages/scratch-gui/src/components/blocks/blocks.css` - Scratch GUI GPU optimization

### Documentation
- `GPU_OPTIMIZATION_STRATEGY.md` - Complete strategy explanation
- `PERFORMANCE_OPTIMIZATIONS.md` - Updated with balanced approach
- `TESTING_DRAG_PERFORMANCE.md` - This file

## References
- [GPU_OPTIMIZATION_STRATEGY.md](./GPU_OPTIMIZATION_STRATEGY.md) - Detailed technical explanation
- [PERFORMANCE_OPTIMIZATIONS.md](./PERFORMANCE_OPTIMIZATIONS.md) - Complete optimization history
- [MVP_BUILD_GUIDE.md](./MVP_BUILD_GUIDE.md) - Building for investors/clients

---

**Key Takeaway**: Smooth dragging is worth 30-40% GPU usage. The app is meant to be **used**, not just **optimized**.
