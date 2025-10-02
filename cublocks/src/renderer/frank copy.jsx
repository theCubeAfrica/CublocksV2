import React, { useEffect, useRef, useState } from 'react';
import * as Blockly from 'blockly';
import 'blockly/blocks';
import 'blockly/python';

import { toolbox } from './toolbox/toolbox';
import { blocks } from './blocks/text';
import { forBlock } from './generators/python';
import { pythonGenerator } from 'blockly/python';

import { showPrompt } from './components/PromptModal';

import { save as saveToLocalStorage, load as loadFromLocalStorage } from './serialization/serialization';

Blockly.common.defineBlocks(blocks);
Object.assign(pythonGenerator.forBlock, forBlock);

const Toast = ({ message, onClose }) => (
  <div
    style={{
      position: 'fixed',
      bottom: 20,
      left: '50%',
      transform: 'translateX(-50%)',
      backgroundColor: '#333',
      color: 'white',
      padding: '10px 20px',
      borderRadius: 4,
      zIndex: 9999,
      opacity: 0.9,
      cursor: 'pointer',
      userSelect: 'none',
    }}
    onClick={onClose}
  >
    {message}
  </div>
);

const Frank = () => {
  const blocklyDiv = useRef(null);
  const codeDiv = useRef(null);
  const workspaceRef = useRef(null);
  const fileInputRef = useRef(null);

  const [projectName, setProjectName] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [lastSavedFileName, setLastSavedFileName] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const runCode = () => {
    const code = pythonGenerator.workspaceToCode(workspaceRef.current);
    if (codeDiv.current) {
      codeDiv.current.innerText = code;
    }
  };

  const saveToFile = (fileName) => {
    const data = Blockly.serialization.workspaces.save(workspaceRef.current);
    const jsonText = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);

    setIsDirty(false);
    showToast(`Project saved as "${fileName}"`);
  };

  // Save button: overwrite existing file without prompt
  const handleSave = () => {
    if (!lastSavedFileName) {
      // No previous save, fallback to Save As
      handleSaveAs();
      return;
    }
    saveToFile(lastSavedFileName);
  };

  // Save As button: always ask filename (uses projectName or prompt)
  const handleSaveAs = () => {
    let name = projectName.trim();
    if (!name) {
      name = prompt('Enter project name to save as:', 'untitled');
      if (!name) {
        showToast('Save cancelled');
        return;
      }
      setProjectName(name);
    }
    const fileName = name.toLowerCase().endsWith('.json') ? name : `${name}.json`;
    setLastSavedFileName(fileName);
    saveToFile(fileName);
  };

  const handleLoadClick = () => {
    fileInputRef.current.value = null; // reset file input so same file can be reloaded
    fileInputRef.current.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
      try {
        const json = JSON.parse(e.target.result);
        Blockly.serialization.workspaces.load(json, workspaceRef.current, true);
        runCode();

        const nameWithoutExt = file.name.replace(/\.json$/i, '');
        setProjectName(nameWithoutExt);
        setLastSavedFileName(file.name);
        setIsDirty(false);

        showToast(`Loaded project "${file.name}"`);
      } catch (err) {
        alert('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  // Drag & Drop handler for JSON workspace files
  const handleDrop = (e) => {
    e.preventDefault();
    const dt = e.dataTransfer;
    if (!dt) return;
    const file = dt.files[0];
    if (!file || !file.name.toLowerCase().endsWith('.json')) {
      alert('Please drop a valid .json Blockly workspace file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = function (e) {
      try {
        const json = JSON.parse(e.target.result);
        Blockly.serialization.workspaces.load(json, workspaceRef.current, true);
        runCode();

        const nameWithoutExt = file.name.replace(/\.json$/i, '');
        setProjectName(nameWithoutExt);
        setLastSavedFileName(file.name);
        setIsDirty(false);

        showToast(`Loaded project "${file.name}"`);
      } catch (err) {
        alert('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  useEffect(() => {
    workspaceRef.current = Blockly.inject(blocklyDiv.current, {
      toolbox,
      media: './media',
      comments: true,
      disable: false,
      collapse: false,
      scrollbars: true,
      zoom: {
        controls: true,
        wheel: true,
        startScale: 1,
        maxScale: 4,
        minScale: 0.25,
        scaleSpeed: 1.1,
      },
      colours: {
        fieldShadow: 'rgba(255, 255, 255, 0.3)',
        dragShadowOpacity: 0.6,
      },
    });

    Blockly.dialog.setPrompt((message, defaultValue, callback) => {
      showPrompt(message, defaultValue).then(callback);
    });

    // Load from localStorage using serialization
    loadFromLocalStorage(workspaceRef.current);

    runCode();

    workspaceRef.current.addChangeListener((e) => {
      if (!e.isUiEvent) {
        runCode();
        setIsDirty(true);
        saveToLocalStorage(workspaceRef.current);
      }
    });

    // Setup drag & drop handlers on Blockly div
    const div = blocklyDiv.current;
    div.addEventListener('drop', handleDrop);
    div.addEventListener('dragover', handleDragOver);

    return () => {
      if (workspaceRef.current) {
        workspaceRef.current.dispose();
      }
      div.removeEventListener('drop', handleDrop);
      div.removeEventListener('dragover', handleDragOver);
    };
  }, []);

  return (
    <div style={{ height: '100vh', width: '100vw' }}>
      <div
        style={{
          padding: 10,
          backgroundColor: '#eee',
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <label>📁 Project Name:</label>
        <input
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          placeholder="Enter project name"
          style={{ padding: 5 }}
        />
        <button
          onClick={handleSave}
          disabled={!lastSavedFileName || !isDirty}
          title={
            !lastSavedFileName
              ? 'Save disabled until you use Save As'
              : !isDirty
              ? 'No changes to save'
              : ''
          }
        >
          💾 Save
        </button>
        <button onClick={handleSaveAs}>💾 Save As</button>
        <button onClick={handleLoadClick}>📂 Load from File</button>
        <input
          type="file"
          accept=".json"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        <span style={{ marginLeft: 10, fontStyle: 'italic', minWidth: 180 }}>
          {isDirty
            ? 'Unsaved changes'
            : lastSavedFileName
            ? `Saved: ${lastSavedFileName}`
            : 'No project saved yet'}
        </span>
      </div>

      <div ref={blocklyDiv} style={{ height: '50%', width: '100%', border: '1px solid #ccc' }} />
      <div
        ref={codeDiv}
        className="generatedCode"
        style={{ padding: '10px', backgroundColor: '#f5f5f5', whiteSpace: 'pre-wrap', height: 'calc(50vh - 40px)', overflowY: 'auto' }}
      >
        Python code will appear here.
      </div>

      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage('')} />}
    </div>
  );
};

export default <Frank />;
