# Cublocks Serial Port Setup for Ubuntu/Mint

If you're having trouble accessing microcontroller ports on Ubuntu or Linux Mint, follow these steps:

## Automatic Setup (Recommended)
The .deb package should automatically handle this, but if it doesn't work:

## Manual Setup

### 1. Add your user to the dialout group:
```bash
sudo usermod -a -G dialout $USER
```

### 2. Install udev rules:
```bash
sudo cp /opt/Cublocks/resources/build_resources/99-cublocks-serial.rules /etc/udev/rules.d/
sudo chmod 644 /etc/udev/rules.d/99-cublocks-serial.rules
sudo udevadm control --reload-rules
sudo udevadm trigger
```

### 3. Log out and log back in
This is required for the group changes to take effect.

### 4. Verify access:
```bash
ls -la /dev/ttyUSB* /dev/ttyACM*
```

You should see devices with group `dialout` and permissions like `crw-rw----`.

## Troubleshooting

### No devices showing up:
- Make sure your microcontroller is connected via USB
- Try a different USB cable
- Check if the device appears in `dmesg | tail` after plugging it in

### Permission denied errors:
- Verify you're in the dialout group: `groups $USER`
- Make sure you logged out and back in after adding to the group
- Check device permissions: `ls -la /dev/ttyUSB*`

### Common microcontroller USB IDs:
- ESP32: Usually appears as `/dev/ttyUSB0` or `/dev/ttyACM0`
- Arduino Uno: Usually `/dev/ttyACM0`
- Arduino Nano (CH340): Usually `/dev/ttyUSB0`

## Support
If you continue to have issues, please check our documentation or report a bug.