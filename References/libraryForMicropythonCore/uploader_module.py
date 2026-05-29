import socket
import machine
import time
import os

def start_upload_server():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.bind(('', 1234))
        s.listen(1)
        print("Upload server listening...")

        while True:
            conn, addr = s.accept()
            print("Uploader connected from:", addr)

            code = b''
            while True:
                data = conn.recv(1024)
                if not data:
                    break
                code += data

            with open('main.py', 'wb') as f:
                f.write(code)

            conn.send(b'Upload OK. Restarting main.py...\n')
            conn.close()

            # DELAY BEFORE RESET (important!)
            time.sleep(0.5)  # Give ESP32 time to close socket & flush
            machine.reset()  # Full reboot — guarantees fresh start
            # machine.soft_reset() also works, but not always when sockets are open

    except Exception as e:
        print("Upload server error:", e)

