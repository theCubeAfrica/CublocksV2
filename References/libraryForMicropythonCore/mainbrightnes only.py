# main.py
from link_module import LinkBLE
from brightness_module import BrightnessControl
import time


# Initialize BLE and modules
ble = LinkBLE("MyESP32")

controller = BrightnessControl(ble)

while True:
    controller.update()
    time.sleep(0.1)
