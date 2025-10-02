// File: src/Frank.jsx
import React, { useEffect, useRef, useState } from 'react';
import BlocklyEditor from './components/BlocklyEditor';
import PythonEditor from './components/PythonEditor';
import TerminalPanel from './components/TerminalPanel';
import Controls from './components/Controls';
import Tabs from './components/Tabs';
import Toast from './components/Toast';

import * as Blockly from 'blockly';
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
  const terminalDiv = useRef(null);
  const workspaceRef = useRef(null);
  const terminalInstance = useRef(null);
  const fileInputRef = useRef(null);

  const [view, setView] = useState('blockly');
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
    if (workspaceRef.current) {
      const generated = pythonGenerator.workspaceToCode(workspaceRef.current);
      setCode(generated);
    }
  };

  const saveToFile = (fileName) => {
    if (!workspaceRef.current) return;
    const data = Blockly.serialization.workspaces.save(workspaceRef.current);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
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
    if (!lastSavedFileName) return handleSaveAs();
    saveToFile(lastSavedFileName);
  };

  const handleSaveAs = () => {
    let name = projectName.trim();
    if (!name) name = prompt('Enter project name to save as:', 'untitled');
    if (!name) return showToast('Save cancelled');
    const fileName = name.toLowerCase().endsWith('.json') ? name : `${name}.json`;
    setProjectName(name);
    setLastSavedFileName(fileName);
    saveToFile(fileName);
  };

  const handleLoadClick = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        if (workspaceRef.current) {
          Blockly.serialization.workspaces.load(json, workspaceRef.current, true);
          updateCodeFromBlockly();
          setProjectName(file.name.replace(/\.json$/i, ''));
          setLastSavedFileName(file.name);
          setIsDirty(false);
          showToast(`Loaded project "${file.name}"`);
        }
      } catch {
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
    if (blocklyDiv.current) {
      workspaceRef.current = Blockly.inject(blocklyDiv.current, { toolbox });
      Blockly.dialog.setPrompt((msg, def, cb) => showPrompt(msg, def).then(cb));
      loadFromLocalStorage(workspaceRef.current);
      updateCodeFromBlockly();
      workspaceRef.current.addChangeListener((e) => {
        if (!e.isUiEvent) {
          updateCodeFromBlockly();
          setIsDirty(true);
          saveToLocalStorage(workspaceRef.current);
        }
      });
    }

    if (terminalDiv.current) {
      const Terminal = require('xterm').Terminal;
      terminalInstance.current = new Terminal({ rows: 8, cursorBlink: true });
      terminalInstance.current.open(terminalDiv.current);
      terminalInstance.current.write('Welcome to Frank Terminal\r\n');
      terminalInstance.current.onKey(({ key, domEvent }) => {
        if (domEvent.key === 'Enter') terminalInstance.current.write('\r\n>>> ');
        else terminalInstance.current.write(key);
      });
    }

    return () => {
      workspaceRef.current?.dispose();
      terminalInstance.current?.dispose();
    };
  }, []);

  return (
    <div style={{ height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column' }}>
      <Controls
        projectName={projectName}
        setProjectName={setProjectName}
        handleSave={handleSave}
        handleSaveAs={handleSaveAs}
        handleLoadClick={handleLoadClick}
        fileInputRef={fileInputRef}
        handleFileChange={handleFileChange}
        isDirty={isDirty}
        lastSavedFileName={lastSavedFileName}
      />
      <Tabs view={view} setView={setView} />
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <BlocklyEditor ref={blocklyDiv} visible={view === 'blockly'} />
        {view === 'editor' && (
          <PythonEditor
            code={code}
            setCode={setCode}
            editorTheme={editorTheme}
            fontSize={fontSize}
            handleThemeChange={handleThemeChange}
            handleFontSizeChange={handleFontSizeChange}
            setIsDirty={setIsDirty}
          />
        )}
        <TerminalPanel ref={terminalDiv} visible={view === 'terminal'} />
      </div>
      <Toast message={toastMessage} />
    </div>
  );
};

export default <Frank />;
