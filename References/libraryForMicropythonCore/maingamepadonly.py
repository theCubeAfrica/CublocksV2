# main.py

from gamepad_module import GamepadControl
from machine import Pin
import time
from link_module import LinkBLE


led = Pin(18, Pin.OUT)  # Example LED pin


# Initialize BLE and modules
ble = LinkBLE("MyESP32")
controller = GamepadControl(ble)

while True:
    command = controller.update()

    if command == "U":  # You can also check for L, R, D, etc.
        led.value(1)
    else:
        led.value(0)

    time.sleep(0.1)
