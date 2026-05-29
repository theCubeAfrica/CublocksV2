from machine import Pin, Timer
import ubluetooth

class LinkBLE:
    def __init__(self, name):
        # Initialize the device name and BLE
        self.name = name
        self.ble = ubluetooth.BLE()
        self.ble.active(True)
        self.ble.irq(self.ble_irq)

        # Internal variables
        self.connections = set()
        self.characteristics = {}
        self.message = ""

        # LED feedback for connection status
        self.led = Pin(2, Pin.OUT)
        self.timer = Timer(0)
        self.disconnected()

        # Register services and start advertising
        self.register_services()
        self.advertise()

    def connected(self):
        self.led.value(1)
        self.timer.deinit()

    def disconnected(self):
        self.timer.init(period=100, mode=Timer.PERIODIC, callback=lambda t: self.led.value(not self.led.value()))

    def ble_irq(self, event, data):
        if event == 1:  # Central connected
            conn_handle, _, _ = data
            self.connections.add(conn_handle)
            self.connected()

        elif event == 2:  # Central disconnected
            conn_handle, _, _ = data
            self.connections.discard(conn_handle)
            self.advertise()
            self.disconnected()

        elif event == 3:  # GATT write (client sent data)
            conn_handle, value_handle = data
            for name, char in self.characteristics.items():
                if char["value_handle"] == value_handle:
                    buffer = self.ble.gatts_read(value_handle)
                    self.message = buffer.decode("UTF-8").strip()
                    print(f"Received from {name}: {self.message}")

    def register_services(self):
        # UUIDs for three send and three receive characteristics
        SERVICE_UUID = ubluetooth.UUID("6E400001-B5A3-F393-E0A9-E50E24DCCA9E")
        CHARACTERS = {
            "brightness_send": ubluetooth.UUID("6E400005-B5A3-F393-E0A9-E50E24DCCA9E"),
            "gamepad_send": ubluetooth.UUID("6E400003-B5A3-F393-E0A9-E50E24DCCA9E"),
            "terminal_send": ubluetooth.UUID("6E400007-B5A3-F393-E0A9-E50E24DCCA9E"),
            "brightness_recv": ubluetooth.UUID("6E400004-B5A3-F393-E0A9-E50E24DCCA9E"),
            "gamepad_recv": ubluetooth.UUID("6E400002-B5A3-F393-E0A9-E50E24DCCA9E"),
            "terminal_recv": ubluetooth.UUID("6E400006-B5A3-F393-E0A9-E50E24DCCA9E"),
        }

        # Properties for send (write) and receive (notify)
        send_flags = ubluetooth.FLAG_WRITE
        recv_flags = ubluetooth.FLAG_NOTIFY

        # Register characteristics
        characteristics = []
        for name, uuid in CHARACTERS.items():
            flags = send_flags if "send" in name else recv_flags
            char = (uuid, flags)
            characteristics.append(char)
            self.characteristics[name] = {"uuid": uuid, "flags": flags}

        # Register service
        SERVICE = (SERVICE_UUID, tuple(characteristics))
        self.characteristics_handles = self.ble.gatts_register_services((SERVICE,))[0]

        # Map handles to characteristics
        for i, (name, char) in enumerate(self.characteristics.items()):
            char["value_handle"] = self.characteristics_handles[i]

    def send(self, name, data):
        if name in self.characteristics and "send" in name:
            value_handle = self.characteristics[name]["value_handle"]
            for conn_handle in self.connections:
                self.ble.gatts_notify(conn_handle, value_handle, data)

    def advertise(self):
        name = bytes(self.name, "UTF-8")
        adv_data = bytearray()
        adv_data.append(0x02)  # Length of Flags field
        adv_data.append(0x01)  # Flags data type
        adv_data.append(0x06)  # Flags value
        adv_data.append(len(name) + 1)  # Length of name field
        adv_data.append(0x09)  # Name data type
        adv_data.extend(name)  # Name value
        self.ble.gap_advertise(100, adv_data)
