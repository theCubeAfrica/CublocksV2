from machine import Pin, Timer
import ubluetooth

class LinkBLE:
    def __init__(self, name):
        self.name = name
        self.ble = ubluetooth.BLE()
        self.ble.active(True)
        self.ble.irq(self.ble_irq)

        self.connections = set()
        self.characteristics = {}
        self.message = ""

        # Variables to hold received values
        self.brightness = ""
        self.gamepad = ""
        self.terminal = ""

        # Optional hooks
        self.on_receive = None
        self.on_connect = None
        self.on_disconnect = None

        # LED feedback
        self.led = Pin(2, Pin.OUT)
        self.timer = Timer(0)
        self.disconnected()

        self.register_services()
        self.advertise()

    def connected(self):
        self.led.value(1)
        self.timer.deinit()
        if self.on_connect:
            self.on_connect()

    def disconnected(self):
        self.timer.init(period=100, mode=Timer.PERIODIC, callback=lambda t: self.led.value(not self.led.value()))
        if self.on_disconnect:
            self.on_disconnect()

    def ble_irq(self, event, data):
        if event == 1:  # Connected
            conn_handle, _, _ = data
            self.connections.add(conn_handle)
            self.connected()

        elif event == 2:  # Disconnected
            conn_handle, _, _ = data
            self.connections.discard(conn_handle)
            self.advertise()
            self.disconnected()

        elif event == 3:  # GATT Write
            conn_handle, value_handle = data
            for name, char in self.characteristics.items():
                if char["value_handle"] == value_handle:
                    buffer = self.ble.gatts_read(value_handle)
                    self.message = buffer.decode("UTF-8").strip()

                    # Store in correct variable based on *recv* characteristic
                    if name == "brightness_recv":
                        self.brightness = self.message
                    elif name == "gamepad_recv":
                        self.gamepad = self.message
                    elif name == "terminal_recv":
                        self.terminal = self.message

                    print(f"Received from {name}: {self.message}")
                    if self.on_receive:
                        self.on_receive(name, self.message)

    def register_services(self):
        SERVICE_UUID = ubluetooth.UUID("6E400001-B5A3-F393-E0A9-E50E24DCCA9E")
        CHARACTERS = {
            "brightness_sendrev": ubluetooth.UUID("6E400005-B5A3-F393-E0A9-E50E24DCCA9E"),
            "gamepad_send": ubluetooth.UUID("6E400003-B5A3-F393-E0A9-E50E24DCCA9E"),
            "terminal_send": ubluetooth.UUID("6E400007-B5A3-F393-E0A9-E50E24DCCA9E"),
            "brightness_recv": ubluetooth.UUID("6E400004-B5A3-F393-E0A9-E50E24DCCA9E"),
            "gamepad_recv": ubluetooth.UUID("6E400002-B5A3-F393-E0A9-E50E24DCCA9E"),
            "terminal_recv": ubluetooth.UUID("6E400006-B5A3-F393-E0A9-E50E24DCCA9E"),
        }

        characteristics = []
        for name, uuid in CHARACTERS.items():
            if "recv" in name:
                flags = ubluetooth.FLAG_WRITE  # Client writes to recv
            else:
                flags = ubluetooth.FLAG_NOTIFY  # Server notifies client via send
            characteristics.append((uuid, flags))
            self.characteristics[name] = {"uuid": uuid, "flags": flags}

        SERVICE = (SERVICE_UUID, tuple(characteristics))
        self.characteristics_handles = self.ble.gatts_register_services((SERVICE,))[0]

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
        adv_data.append(0x02)
        adv_data.append(0x01)
        adv_data.append(0x06)
        adv_data.append(len(name) + 1)
        adv_data.append(0x09)
        adv_data.extend(name)
        self.ble.gap_advertise(100, adv_data)
