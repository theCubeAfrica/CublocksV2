#!/bin/bash
# Post-removal script for Cublocks .deb package

# Remove udev rules
if [ -f /etc/udev/rules.d/99-cublocks-serial.rules ]; then
    rm -f /etc/udev/rules.d/99-cublocks-serial.rules
    
    # Reload udev rules
    if command -v udevadm >/dev/null 2>&1; then
        udevadm control --reload-rules
        udevadm trigger
    fi
    
    echo "Cublocks: Serial device udev rules removed"
fi

echo "Cublocks uninstallation completed"
exit 0