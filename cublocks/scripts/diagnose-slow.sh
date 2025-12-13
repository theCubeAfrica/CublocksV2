#!/bin/bash
# Run this on the SLOW laptop to diagnose GPU issues

echo "=== GPU Detection ==="
lspci | grep -i vga

echo -e "\n=== OpenGL Info ==="
glxinfo | grep -E "OpenGL renderer|OpenGL version|direct rendering"

echo -e "\n=== Display Server ==="
echo $XDG_SESSION_TYPE

echo -e "\n=== GPU Driver ==="
lsmod | grep -E "i915|intel"

echo -e "\n=== Power Profile ==="
cat /sys/devices/system/cpu/cpu*/cpufreq/scaling_governor

echo -e "\n=== Compositor Status ==="
ps aux | grep -E "compton|picom|compiz|kwin|mutter" | grep -v grep

echo -e "\n=== DRI3 Status ==="
DISPLAY=:0 glxinfo | grep "direct rendering"
