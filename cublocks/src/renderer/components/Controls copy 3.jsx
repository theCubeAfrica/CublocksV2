import React, { useState, useEffect } from 'react';
import useTextPrompt from '../hooks/useTextPrompt';
import useSelectPrompt from '../hooks/useSelectPrompt';

const { ipcRenderer } = window.require('electron');
const path = window.require('path')

const Controls = ({
  projectName,
  setProjectName,
  handleSave,
  handleSaveAs,
  handleLoadClick,
  fileInputRef,
  handleFileChange,
  isDirty,
  lastSavedFileName,
  code,
  showToast
}) => {
  const [prompt, PromptModal] = useTextPrompt();
  const [selectPrompt, SelectPromptModal] = useSelectPrompt();
  const [isConnected, setIsConnected] = useState(false);
  const [lastPort, setLastPort] = useState(localStorage.getItem('lastPort') || '');

  // Auto-reconnect to the last used port
  useEffect(() => {
    const tryReconnect = async () => {
      if (!lastPort) return;
      try {
        const result = await ipcRenderer.invoke('serial', 'connect', lastPort);
        showToast(`Reconnected to ${lastPort}`);
        setIsConnected(true);
      } catch (err) {
        showToast(`Auto-reconnectig ${lastPort} failed`);
        console.warn('Auto-reconnect failed:', err.message);
      }
    };
    tryReconnect();
  }, [lastPort]);

  const handleConnectToggle = async () => {
    if (isConnected) {
      try {
        await ipcRenderer.invoke('serial', 'disconnect');
        showToast('Disconnected');
        setIsConnected(false);
      } catch (err) {
        showToast(`Error: ${err?.message || 'Failed to disconnect'}`);
      }
    } else {
      try {
        const result = await ipcRenderer.invoke('serial', 'connect', lastPort);
        showToast(result);
        setIsConnected(true);
      } catch (err) {
        showToast(`Connection failed: ${err.message}`);
        
      }
    }
  };

  const handleSearchAndConnect = async () => {
    try {
      const ports = await ipcRenderer.invoke('serial', 'loadPorts');
      if (!ports.length) {
        showToast('No serial ports found.');
        return;
      }

      const selected = await selectPrompt({
        title: 'Select a port to connect',
        options: ports.map(p => p.path)
      });

      if (!selected) return;

      if (ports.some(p => p.path === selected)) {
        const result = await ipcRenderer.invoke('serial', 'connect', selected);
        showToast(result);
        setIsConnected(true);
        setLastPort(selected);
        localStorage.setItem('lastPort', selected);
      } else {
        showToast('Port not found.');
        setIsConnected(false);
      }
    } catch (err) {
      showToast(`Error: ${err?.message || 'Unknown error'}`);
    }
  };

  const handleRun = async () => {
    await ipcRenderer.invoke('serial', 'run', code);
  };

  const handleStop = async () => {
    await ipcRenderer.invoke('serial', 'keyboardInterrupt');
  };

  const handleReset = async () => {
    await ipcRenderer.invoke('serial', 'reset');
  };

  const handleListFiles = async () => {
    const files = await ipcRenderer.invoke('fs-list');
    alert(`Files on device:\n${files.join('\n')}`);
  };

  const handleUpload = async () => {
    try {
      const filename = await prompt({
        title: 'Enter filename to upload',
        defaultValue: 'main.py',
        placeholder: 'main.py'
      });
      await ipcRenderer.invoke('fs-upload', filename, code);
      showToast(`Uploaded ${filename}`);
    } catch {
      showToast('Uploading failed');
      // User cancelled
    }
  };

  const handleDelete = async () => {
    try {
      const filename = await prompt({
        title: 'Enter filename to delete',
        placeholder: 'e.g., main.py'
      });
      await ipcRenderer.invoke('fs-delete', filename);
      showToast(`Deleted ${filename}`);
    } catch {
      showToast('Deleting cancelled');
      // User cancelled
    }
  };

  const handleFlashFirmware = async () => {
    try {
    
      const result = await ipcRenderer.invoke('flash-firmware', lastPort);


      showToast(result);
    } catch (err) {
      showToast(`Flashing failed: ${err.message}`);
    }
  };

  return (
    <>
      <div style={{
        padding: 10,
        backgroundColor: '#eee',
        display: 'flex',
        gap: 10,
        flexWrap: 'wrap'
      }}>
        <label>📁 Project:</label>
        <input value={projectName} onChange={(e) => setProjectName(e.target.value)} />
        <button onClick={handleSave} disabled={!lastSavedFileName || !isDirty}>💾 Save</button>
        <button onClick={handleSaveAs}>💾 Save As</button>
        <button onClick={handleLoadClick}>📂 Load</button>
        <input ref={fileInputRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleFileChange} />

        {/* Serial and Device Controls */}
        <button
          onClick={handleConnectToggle}
          style={{
            backgroundColor: isConnected ? '#d4edda' : '#f8d7da',
            color: isConnected ? '#155724' : '#721c24',
            border: '1px solid',
            borderColor: isConnected ? '#c3e6cb' : '#f5c6cb'
          }}
        >
          {isConnected ? `✅ Connected (${lastPort}) - Disconnect` : '🔌 Connect'}
        </button>

        <button onClick={handleSearchAndConnect}>🔍 Search & Connect</button>
        <button onClick={handleRun}>▶ Run</button>
        <button onClick={handleStop}>⏹ Stop</button>
        <button onClick={handleReset}>♻ Reset</button>
        <button onClick={handleListFiles}>📁 List Files</button>
        <button onClick={handleUpload}>⬆ Upload</button>
        <button onClick={handleDelete}>❌ Delete File</button>
        <button onClick={handleFlashFirmware}>🔥 Flash Firmware</button>

        <span style={{ fontStyle: 'italic' }}>
          {isDirty ? 'Unsaved changes' : lastSavedFileName ? `Saved: ${lastSavedFileName}` : 'No project saved'}
        </span>
      </div>

      {/* Reusable Prompt Modals */}
      <PromptModal />
      <SelectPromptModal />
    </>
  );
};

export default Controls;
