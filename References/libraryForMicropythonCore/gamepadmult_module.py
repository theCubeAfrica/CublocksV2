# gamepad_module.py

class GamepadControl:
    def __init__(self, ble):
        self.ble = ble
        
        self.state = {
            "U": False,
            "D": False,
            "L": False,
            "R": False,
            "A": False,
            "B": False,
            "X": False,
            "Y": False,
            "START": False,
            "SELECT": False
        }

        self.ble.on_receive = self._on_ble_data

    def _on_ble_data(self, name, value):
        if name == "gamepad_recv":
            value = value.strip().upper()
            print(f"[GAMEPAD] Received: {value}")

            if value in self.state:
                # Set only this key to True
                for key in self.state:
                    self.state[key] = (key == value)
            elif value == "0":
                # Reset all keys
                for key in self.state:
                    self.state[key] = False

    def is_pressed(self, key):
        return self.state.get(key.upper(), False)

    def get_state(self):
        return self.state.copy()
