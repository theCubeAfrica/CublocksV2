import network
import time
import _thread
import uploader

# Setup AP or Wi-Fi
ap = network.WLAN(network.AP_IF)
ap.active(True)
ap.config(essid='ESP32Uploader', password='12345678')

time.sleep(2)  # Wait for AP to come up

# Start uploader in background
_thread.start_new_thread(uploader.start_upload_server, ())

# Boot finished, continue to main.py
print("boot.py finished. Starting main.py...")

