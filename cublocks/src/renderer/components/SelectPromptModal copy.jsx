// components/SelectPromptModal.jsx
import React from 'react';

const SelectPromptModal = ({ title, options, onSelect, onCancel }) => {
  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', zIndex: 1000
    }}>
      <div style={{ backgroundColor: 'white', padding: 20, borderRadius: 8, minWidth: 300 }}>
        <h3>{title}</h3>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {options.map((opt, i) => (
            <li key={i}>
              <button style={{
                width: '100%', textAlign: 'left',
                padding: '8px 12px', margin: '5px 0'
              }} onClick={() => onSelect(opt)}>
                {opt}
              </button>
            </li>
          ))}
        </ul>
        <div style={{ textAlign: 'right' }}>
          <button onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default SelectPromptModal;
