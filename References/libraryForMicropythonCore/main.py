from link_module import LinkBLE
from machine import Pin
import time

ble = LinkBLE("MyESP32")


def on_data(name, value):
    if name == "brightness_recv":
        handle_brightness_command(value)

    print(f"{name} received: {value}")

ble.on_receive = on_data

# Later in your loop
last_brightness = ""
last_gamepad = ""
last_terminal = ""

while True:
    if ble.brightness != last_brightness:
        print("Brightness:", ble.brightness)
        last_brightness = ble.brightness

    if ble.gamepad != last_gamepad:
        print("Gamepad:", ble.gamepad)
        last_gamepad = ble.gamepad

    if ble.terminal != last_terminal:
        print("Terminal:", ble.terminal)
        last_terminal = ble.terminal

    time.sleep(0.1)

