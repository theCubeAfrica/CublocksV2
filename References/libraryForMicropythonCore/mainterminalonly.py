from link_module import LinkBLE
from terminal_module import Terminal
import time

# Shared BLE instance
ble = LinkBLE("MyESP32")

# Modules

terminal = Terminal(ble)

while True:
    # Example: echo received terminal message back
    msg = terminal.get_message()
    if msg:
        terminal.send("Echo: " + msg)

    time.sleep(0.1)
