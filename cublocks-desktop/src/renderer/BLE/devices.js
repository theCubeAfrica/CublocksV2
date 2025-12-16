const { ipcRenderer } = require("electron");

ipcRenderer.on("bluetooth-device-list", (event, deviceList) => {
  const deviceListElement = document.getElementById("device-list");
  // Clear previous content
  deviceListElement.innerHTML = "";
  
  if (deviceList.length === 0) {
    deviceListElement.innerHTML = "<p>No devices found.</p>";
    return;
  }

  deviceList.forEach((device) => {
    const button = document.createElement("button");
    button.textContent = device.deviceName || `ID: ${device.deviceId}`;
    button.onclick = () => {
      ipcRenderer.send("select-bluetooth-device", device.deviceId);
    };
    deviceListElement.appendChild(button);
  });
});