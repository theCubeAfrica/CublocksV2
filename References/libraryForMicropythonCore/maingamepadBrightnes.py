# main.py

from brightness_module import BrightnessControl
import time
from link_module import LinkBLE
from gamepadmult_module import GamepadControl
from machine import Pin


# Initialize BLE and modules
ble = LinkBLE("MyESP32")

# ✅ Pass the shared BLE instance to modules
brightness = BrightnessControl(ble)
gamepad = GamepadControl(ble)


# LED to control using gamepad key (example: "U" key)
led_u = Pin(2, Pin.OUT)

while True:
    
    # Control LED based on gamepad "U" button
    if gamepad.is_pressed("U"):
        led_u.value(1)
    else:
        led_u.value(0)

    # Update brightness (brightness_module handles state check)
    brightness.update()

    time.sleep(0.05)
