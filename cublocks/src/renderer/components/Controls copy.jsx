import React from 'react';
import useTextPrompt from '../hooks/useTextPrompt';

const { ipcRenderer } = window.require('electron');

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

  const handleConnect = async () => {
    try {
      const result = await ipcRenderer.invoke('connect-serial');
      showToast(result);
    } catch (err) {
      alert(`Connection failed: ${err.message}`);
    }
  };

  const handleSearchAndConnect = async () => {
    try {
      const ports = await ipcRenderer.invoke('serial', 'loadPorts');
      if (!ports.length) {
        alert('No serial ports found.');
        return;
      }

      const selected = await prompt({
        title: 'Enter the port to connect',
        defaultValue: ports[0].path,
        placeholder: ports.join(', ')
      });

      if (selected && ports.includes(selected)) {
        const result = await ipcRenderer.invoke('connect-to-port', selected);
        showToast(result);
      } else {
        alert('Connection cancelled or port not found.');
      }
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleRun = async () => {
    await ipcRenderer.invoke('run-script', code);
  };

  const handleStop = async () => {
    await ipcRenderer.invoke('stop-script');
  };

  const handleReset = async () => {
    await ipcRenderer.invoke('soft-reset');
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
      // User cancelled
    }
  };

  return (
    <>
      <div style={{ padding: 10, backgroundColor: '#eee', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <label>📁 Project:</label>
        <input value={projectName} onChange={(e) => setProjectName(e.target.value)} />
        <button onClick={handleSave} disabled={!lastSavedFileName || !isDirty}>💾 Save</button>
        <button onClick={handleSaveAs}>💾 Save As</button>
        <button onClick={handleLoadClick}>📂 Load</button>
        <input ref={fileInputRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleFileChange} />

        {/* Serial and Device Controls */}
        <button onClick={handleConnect}>🔌 Connect</button>
        <button onClick={handleSearchAndConnect}>🔍 Search & Connect</button>
        <button onClick={handleRun}>▶ Run</button>
        <button onClick={handleStop}>⏹ Stop</button>
        <button onClick={handleReset}>♻ Reset</button>
        <button onClick={handleListFiles}>📁 List Files</button>
        <button onClick={handleUpload}>⬆ Upload</button>
        <button onClick={handleDelete}>❌ Delete File</button>

        <span style={{ fontStyle: 'italic' }}>
          {isDirty ? 'Unsaved changes' : lastSavedFileName ? `Saved: ${lastSavedFileName}` : 'No project saved'}
        </span>
      </div>

      {/* Reusable Prompt Modal */}
      <PromptModal />
    </>
  );
};

export default Controls;
