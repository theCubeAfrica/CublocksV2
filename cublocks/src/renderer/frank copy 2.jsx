import React, { useEffect, useRef, useState } from 'react';
import * as Blockly from 'blockly';
import 'blockly/blocks';
import 'blockly/python';

import AceEditor from 'react-ace';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/theme-monokai';
import 'ace-builds/src-noconflict/theme-chrome';

import { Terminal } from 'xterm';
import 'xterm/css/xterm.css';

import { toolbox } from './toolbox/toolbox';
import { blocks } from './blocks/text';
import { forBlock } from './generators/python';
import { pythonGenerator } from 'blockly/python';
import { showPrompt } from './components/PromptModal';

import { save as saveToLocalStorage, load as loadFromLocalStorage } from './serialization/serialization';

Blockly.common.defineBlocks(blocks);
Object.assign(pythonGenerator.forBlock, forBlock);

const Frank = () => {
  const blocklyDiv = useRef(null);
  const terminalRef = useRef(null);
  const terminalInstance = useRef(null);
  const workspaceRef = useRef(null);
  const fileInputRef = useRef(null);

  const [view, setView] = useState('blockly'); // default tab
  const [projectName, setProjectName] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [lastSavedFileName, setLastSavedFileName] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [code, setCode] = useState('');
  const [editorTheme, setEditorTheme] = useState(() => localStorage.getItem('frank.editorTheme') || 'monokai');
  const [fontSize, setFontSize] = useState(() => Number(localStorage.getItem('frank.fontSize')) || 14);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const updateCodeFromBlockly = () => {
    const generated = pythonGenerator.workspaceToCode(workspaceRef.current);
    setCode(generated);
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

  const handleSave = () => {
    if (!lastSavedFileName) {
      handleSaveAs();
      return;
    }
    saveToFile(lastSavedFileName);
  };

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
    fileInputRef.current.value = null;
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
        updateCodeFromBlockly();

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

  const handleThemeChange = (theme) => {
    setEditorTheme(theme);
    localStorage.setItem('frank.editorTheme', theme);
  };

  const handleFontSizeChange = (size) => {
    setFontSize(size);
    localStorage.setItem('frank.fontSize', size);
  };

  useEffect(() => {
    workspaceRef.current = Blockly.inject(blocklyDiv.current, {
      toolbox,
      media: './media',
      zoom: {
        controls: true,
        wheel: true,
      },
    });

    Blockly.dialog.setPrompt((message, defaultValue, callback) => {
      showPrompt(message, defaultValue).then(callback);
    });

    loadFromLocalStorage(workspaceRef.current);
    updateCodeFromBlockly();

    workspaceRef.current.addChangeListener((e) => {
      if (!e.isUiEvent) {
        updateCodeFromBlockly();
        setIsDirty(true);
        saveToLocalStorage(workspaceRef.current);
      }
    });

    terminalInstance.current = new Terminal({
      rows: 8,
      cursorBlink: true,
      theme: {
        background: '#1e1e1e',
        foreground: '#ffffff'
      }
    });

    terminalInstance.current.open(terminalRef.current);
    terminalInstance.current.write('Welcome to Frank Terminal\r\n');

    terminalInstance.current.onKey(({ key, domEvent }) => {
      if (domEvent.ctrlKey && domEvent.key === 'v') {
        navigator.clipboard.readText().then(text => terminalInstance.current.write(text));
      } else if (domEvent.key === 'Enter') {
        terminalInstance.current.write('\r\n>>> ');
      } else if (domEvent.key === 'Backspace') {
        terminalInstance.current.write('\b \b');
      } else {
        terminalInstance.current.write(key);
      }
    });

    return () => {
      workspaceRef.current?.dispose();
      terminalInstance.current?.dispose();
    };
  }, []);

  return (
    <div style={{ height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column' }}>
      {/* Controls (without Theme and Font Size) */}
      <div style={{ padding: 10, backgroundColor: '#eee', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <label>📁 Project:</label>
        <input value={projectName} onChange={(e) => setProjectName(e.target.value)} />
        <button onClick={handleSave} disabled={!lastSavedFileName || !isDirty}>💾 Save</button>
        <button onClick={handleSaveAs}>💾 Save As</button>
        <button onClick={handleLoadClick}>📂 Load</button>

        <input ref={fileInputRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleFileChange} />
        <span style={{ fontStyle: 'italic' }}>{isDirty ? 'Unsaved changes' : lastSavedFileName ? `Saved: ${lastSavedFileName}` : 'No project saved'}</span>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid #ccc' }}>
        <button onClick={() => setView('blockly')} style={{ padding: 10, borderBottom: view === 'blockly' ? '3px solid blue' : 'none' }}>🔧 Blockly</button>
        <button onClick={() => setView('editor')} style={{ padding: 10, borderBottom: view === 'editor' ? '3px solid blue' : 'none' }}>📝 Editor</button>
        <button onClick={() => setView('terminal')} style={{ padding: 10, borderBottom: view === 'terminal' ? '3px solid blue' : 'none' }}>🖥 Terminal</button>
      </div>

      {/* Main Area */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {/* Blockly */}
        <div
          ref={blocklyDiv}
          style={{ flex: 1, display: view === 'blockly' ? 'block' : 'none', border: '1px solid #ccc' }}
        />

        {/* Editor */}
        {view === 'editor' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {/* Theme and Font Size Controls */}
            <div style={{ padding: 10, backgroundColor: '#eee', display: 'flex', gap: 10, alignItems: 'center' }}>
              <label>🎨 Theme:</label>
              <select value={editorTheme} onChange={(e) => handleThemeChange(e.target.value)}>
                <option value="monokai">Monokai</option>
                <option value="chrome">Chrome</option>
              </select>

              <label>🔠 Font Size:</label>
              <select value={fontSize} onChange={(e) => handleFontSizeChange(Number(e.target.value))}>
                {[12, 14, 16, 18, 20, 24].map(size => <option key={size} value={size}>{size}px</option>)}
              </select>
            </div>

            {/* Ace Editor */}
            <AceEditor
              mode="python"
              theme={editorTheme}
              name="code-editor"
              width="100%"
              height="100%"
              fontSize={fontSize}
              showGutter
              highlightActiveLine
              value={code}
              onChange={(value) => {
                setCode(value);
                setIsDirty(true);
              }}
              setOptions={{ tabSize: 4, useWorker: false }}
              style={{ flex: 1 }}
            />
          </div>
        )}

        {/* Terminal */}
        <div
          ref={terminalRef}
          style={{
            flex: 1,
            backgroundColor: '#1e1e1e',
            display: view === 'terminal' ? 'block' : 'none'
          }}
        />
      </div>

      {/* Toast Message */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: '#333',
          color: 'white',
          padding: '10px 20px',
          borderRadius: 4,
          zIndex: 9999
        }}>
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default <Frank />;
