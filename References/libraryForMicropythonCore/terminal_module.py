# terminal_module.py

class Terminal:
    def __init__(self, ble):
        self.ble = ble
        self.latest_message = ""

        # Register callback for receiving data
        self.ble.on_receive = self._on_receive

    def _on_receive(self, name, value):
        if name == "terminal_recv":
            self.latest_message = value
            print("[TERMINAL RECV]:", value)

    def get_message(self):
        """Returns the latest message received"""
        return self.latest_message

    def send(self, message):
        """Send a message over terminal_send characteristic"""
        if isinstance(message, str):
            message = message.encode("utf-8")
        self.ble.send("terminal_send", message)
