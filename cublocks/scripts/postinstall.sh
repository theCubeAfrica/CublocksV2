#!/bin/bash
# Post-install script for Cublocks .deb package
# Ensures chrome-sandbox permissions, GPU access, and USB/Serial port access

set -e

INSTALL_DIR="/opt/Cublocks"
UDEV_RULES_FILE="/etc/udev/rules.d/99-cublocks-serial.rules"

# Fix chrome-sandbox permissions (required for proper sandboxing)
if [ -d "$INSTALL_DIR" ] && [ -f "$INSTALL_DIR/chrome-sandbox" ]; then
    chmod 4755 "$INSTALL_DIR/chrome-sandbox"
    chown root:root "$INSTALL_DIR/chrome-sandbox"
fi

# Ensure GPU access groups exist
getent group video >/dev/null || groupadd -r video 2>/dev/null || true
getent group render >/dev/null || groupadd -r render 2>/dev/null || true

# Ensure dialout group exists (for serial port access)
getent group dialout >/dev/null || groupadd -r dialout 2>/dev/null || true

# Add ALL users to dialout group (USB/Serial access)
# This runs for all users, not just the installer
for user_home in /home/*; do
    if [ -d "$user_home" ]; then
        username=$(basename "$user_home")
        if id "$username" >/dev/null 2>&1; then
            usermod -a -G dialout "$username" 2>/dev/null || true
            echo "Added $username to dialout group for USB access"
        fi
    fi
done

# Create udev rules for USB-to-Serial devices (CH340, CP210x, FTDI, ESP32, Arduino, micro:bit)
cat > "$UDEV_RULES_FILE" << 'EOF'
# Cublocks USB/Serial device access rules
# Allows non-root users in dialout group to access USB-to-serial adapters

# CH340/CH341 (common cheap USB-UART adapters)
SUBSYSTEM=="usb", ATTRS{idVendor}=="1a86", ATTRS{idProduct}=="7523", MODE="0666", GROUP="dialout"
SUBSYSTEM=="usb", ATTRS{idVendor}=="1a86", ATTRS{idProduct}=="5523", MODE="0666", GROUP="dialout"

# CP210x (Silicon Labs USB-UART)
SUBSYSTEM=="usb", ATTRS{idVendor}=="10c4", ATTRS{idProduct}=="ea60", MODE="0666", GROUP="dialout"
SUBSYSTEM=="usb", ATTRS{idVendor}=="10c4", ATTRS{idProduct}=="ea70", MODE="0666", GROUP="dialout"

# FTDI USB-Serial (FT232, FT2232, etc.)
SUBSYSTEM=="usb", ATTRS{idVendor}=="0403", ATTRS{idProduct}=="6001", MODE="0666", GROUP="dialout"
SUBSYSTEM=="usb", ATTRS{idVendor}=="0403", ATTRS{idProduct}=="6010", MODE="0666", GROUP="dialout"
SUBSYSTEM=="usb", ATTRS{idVendor}=="0403", ATTRS{idProduct}=="6011", MODE="0666", GROUP="dialout"
SUBSYSTEM=="usb", ATTRS{idVendor}=="0403", ATTRS{idProduct}=="6014", MODE="0666", GROUP="dialout"
SUBSYSTEM=="usb", ATTRS{idVendor}=="0403", ATTRS{idProduct}=="6015", MODE="0666", GROUP="dialout"

# ESP32/ESP8266 (Espressif)
SUBSYSTEM=="usb", ATTRS{idVendor}=="303a", MODE="0666", GROUP="dialout"

# Arduino boards (various)
SUBSYSTEM=="usb", ATTRS{idVendor}=="2341", MODE="0666", GROUP="dialout"
SUBSYSTEM=="usb", ATTRS{idVendor}=="2a03", MODE="0666", GROUP="dialout"

# BBC micro:bit
SUBSYSTEM=="usb", ATTRS{idVendor}=="0d28", ATTRS{idProduct}=="0204", MODE="0666", GROUP="dialout"

# Generic USB-Serial devices (TTY devices)
KERNEL=="ttyUSB*", MODE="0666", GROUP="dialout"
KERNEL=="ttyACM*", MODE="0666", GROUP="dialout"
EOF

# Set proper permissions for udev rules
chmod 644 "$UDEV_RULES_FILE"

# Reload udev rules
if command -v udevadm >/dev/null 2>&1; then
    udevadm control --reload-rules
    udevadm trigger
    echo "USB/Serial device access configured"
fi

echo ""
echo "=========================================="
echo "Cublocks Installation Complete!"
echo "=========================================="
echo ""
echo "IMPORTANT: USB/Serial Access"
echo "Users have been added to 'dialout' group."
echo "REBOOT or LOG OUT and LOG IN for changes to take effect."
echo ""
echo "After reboot, Cublocks will have access to:"
echo "  - USB-to-Serial adapters (CH340, CP210x, FTDI)"
echo "  - ESP32/ESP8266 boards"
echo "  - Arduino boards"
echo "  - BBC micro:bit"
echo "=========================================="

exit 0
