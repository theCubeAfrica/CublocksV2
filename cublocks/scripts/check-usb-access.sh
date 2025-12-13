#!/bin/bash
# Check if current user has USB/Serial port access

echo "=== Cublocks USB Access Check ==="
echo ""

# Check if user is in dialout group
if groups | grep -q dialout; then
    echo "✓ You are in 'dialout' group (USB access enabled)"
else
    echo "✗ You are NOT in 'dialout' group"
    echo "  Run: sudo usermod -a -G dialout $USER"
    echo "  Then REBOOT or log out/in"
fi

echo ""
echo "=== Available USB-Serial Devices ==="
ls -la /dev/ttyUSB* /dev/ttyACM* 2>/dev/null || echo "No USB-Serial devices connected"

echo ""
echo "=== USB Devices (with Vendor/Product ID) ==="
lsusb | grep -E "Serial|UART|CH340|CP210|FTDI|Arduino|ESP32|micro:bit" || echo "No recognized USB-Serial devices found"

echo ""
echo "=== Permissions Test ==="
for device in /dev/ttyUSB* /dev/ttyACM*; do
    if [ -e "$device" ]; then
        if [ -r "$device" ] && [ -w "$device" ]; then
            echo "✓ $device - READ/WRITE access OK"
        else
            echo "✗ $device - NO ACCESS (need to log out/in or reboot)"
        fi
    fi
done

echo ""
echo "If you still don't have access after reboot:"
echo "  1. Ensure device is plugged in"
echo "  2. Run: sudo chmod 666 /dev/ttyUSB0  (temporary fix)"
echo "  3. Check udev rules: cat /etc/udev/rules.d/99-cublocks-serial.rules"
