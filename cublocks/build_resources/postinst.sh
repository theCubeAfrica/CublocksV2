#!/bin/bash
# Post-installation script for Cublocks .deb package

# Install udev rules for serial devices
if [ -f /opt/Cublocks/resources/build_resources/99-cublocks-serial.rules ]; then
    cp /opt/Cublocks/resources/build_resources/99-cublocks-serial.rules /etc/udev/rules.d/
    chmod 644 /etc/udev/rules.d/99-cublocks-serial.rules
    
    # Reload udev rules
    if command -v udevadm >/dev/null 2>&1; then
        udevadm control --reload-rules
        udevadm trigger
    fi
    
    echo "Cublocks: Serial device udev rules installed"
fi

# Add user to dialout group if not already a member
USER_NAME=$(logname 2>/dev/null || echo $SUDO_USER)
if [ -n "$USER_NAME" ] && [ "$USER_NAME" != "root" ]; then
    if ! groups "$USER_NAME" | grep -q "dialout"; then
        usermod -a -G dialout "$USER_NAME"
        echo "Cublocks: Added user '$USER_NAME' to dialout group"
        echo "Please log out and log back in for changes to take effect"
    fi
fi

echo "Cublocks installation completed successfully!"
exit 0