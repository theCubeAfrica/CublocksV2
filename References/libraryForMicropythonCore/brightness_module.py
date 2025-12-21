# brightness_module.py

from machine import Pin, PWM

class BrightnessControl:
    def __init__(self, ble):
        self.ble = ble
        self.pwm_pins = {}
        self.last_command = ""

        # Set BLE data handler
        self.ble.on_receive = self._on_ble_data

    def _on_ble_data(self, name, value):
        if name == "brightness_recv":
            self._handle_command(value)

    def _handle_command(self, command):
        try:
            parts = command.split(";")
            pin_num = None
            state = None
            brightness = 0

            for part in parts:
                if part.startswith("P"):
                    pin_num = int(part[1:])
                elif part.startswith("S"):
                    state = int(part[1:])
                elif part.startswith("B"):
                    brightness = int(part[1:])

            if pin_num is not None and state is not None:
                if pin_num not in self.pwm_pins:
                    self.pwm_pins[pin_num] = PWM(Pin(pin_num), freq=1000)

                pwm = self.pwm_pins[pin_num]

                if state == 1:
                    duty = int((brightness / 100) * 1023)
                    pwm.duty(duty)
                    print(f"[PWM] Pin {pin_num} ON - Brightness {brightness}%")
                else:
                    pwm.duty(0)
                    print(f"[PWM] Pin {pin_num} OFF")

        except Exception as e:
            print("Error in BrightnessControl:", e)

    def update(self):
        # Optional polling fallback
        if self.ble.brightness != self.last_command:
            self.last_command = self.ble.brightness
            self._handle_command(self.last_command)
