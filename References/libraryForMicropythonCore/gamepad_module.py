# gamepad_module.py



class GamepadControl:
    def __init__(self, ble):
        self.ble = ble
        self.last_command = "0"

        # BLE handler
        self.ble.on_receive = self._on_ble_data

    def _on_ble_data(self, name, value):
        if name == "gamepad_recv":
            self.last_command = value.strip()
            print(f"[GAMEPAD] Received: {self.last_command}")

    def update(self):
        # You can call this in main loop to refresh if needed
        return self.last_command
