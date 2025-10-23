// src/components/PromptModal.jsx
import React, { useState } from 'react';
import ReactDOM from 'react-dom';

const PromptModal = ({ message, defaultValue, onSubmit }) => {
  const [input, setInput] = useState(defaultValue || '');

  const handleSubmit = () => {
    onSubmit(input);
  };

  return (
    <div style={{
      position: 'fixed', top: 100, left: '30%', width: '40%',
      padding: 20, backgroundColor: '#fff',
      border: '2px solid #444', zIndex: 9999, boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
    }}>
      <p>{message}</p>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        style={{ width: '100%', padding: 8, fontSize: 16 }}
      />
      <div style={{ marginTop: 10, display: 'flex', gap: 10 }}>
        <button onClick={handleSubmit} style={{ padding: '6px 12px', fontSize: 16 }}>OK</button>
        <button onClick={() => onSubmit(null)} style={{ padding: '6px 12px', fontSize: 16 }}>Cancel</button>
      </div>

    </div>
  );
};

export const showPrompt = (message, defaultValue) => {
  return new Promise((resolve) => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    const handleSubmit = (value) => {
      ReactDOM.unmountComponentAtNode(container);
      container.remove();
      resolve(value);
    };

    ReactDOM.render(
      <PromptModal message={message} defaultValue={defaultValue} onSubmit={handleSubmit} />,
      container
    );
  });
};
