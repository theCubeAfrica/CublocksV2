# main.py

from gamepadmult_module import GamepadControl
from machine import Pin
import time
from link_module import LinkBLE

# Assign pins to buttons you want to control
led_a = Pin(2, Pin.OUT)
led_b = Pin(18, Pin.OUT)



# Initialize BLE and modules
ble = LinkBLE("MyESP32")

controller = GamepadControl(ble)

while True:
    # Check button A
    if controller.is_pressed("U"):
        led_a.value(1)
    else:
        led_a.value(0)

    # Check button B
    if controller.is_pressed("D"):
        led_b.value(1)
    else:
        led_b.value(0)

    time.sleep(0.05)
