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
      padding: 25, backgroundColor: '#f48fb1',
      border: '3px solid  #f48fb1', zIndex: 9999, boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
      borderRadius:'12px',
    }}>
      <p style={{ width: '100%', padding: 8, fontSize: 16,color:'#fff'}}>{message}</p>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        style={{ width: '100%', padding: 8, fontSize: 16,border: '1px solid  #f48fb1' ,borderRadius:'10px',color:'#da2121'}}
      />
      <div style={{ marginTop: 10, display: 'flex', gap: 10 }}>
        <button onClick={handleSubmit} style={{ padding: '6px 12px', fontSize: 16 ,borderRadius:'10px',backgroundColor: '#1DAD4C',border: '3px solid  #f48fb1',color:'#fff'}}>OK</button>
        <button onClick={() => onSubmit(null)} style={{ padding: '6px 12px', fontSize: 16,borderRadius:'10px' ,backgroundColor: '#da2121',border: '3px solid  #f48fb1',color:'#fff'}}>Cancel</button>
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
