import React, { useEffect, useState } from 'react';

const SelectPromptModal = ({
  title = 'Select Option',
  options = [],
  onSelect,
  onCancel
}) => {
  const [selected, setSelected] = useState('');

  useEffect(() => {
    if (options.length > 0) {
      setSelected(options[0]); // Reset to first option every time it's opened
    }
  }, [options]);

  if (!options || !options.length) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
      justifyContent: 'center', alignItems: 'center', zIndex: 1000
    }}>
      <div style={{
        background: '#fff', padding: 20, borderRadius: 10,
        minWidth: 300, maxWidth: '80vw', boxShadow: '0 2px 10px rgba(0,0,0,0.3)'
      }}>
        <h3>{title}</h3>
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          autoFocus
          style={{ width: '100%', padding: 8, marginTop: 10, marginBottom: 20 }}
        >
          {options.map((opt, idx) => (
            <option key={idx} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button onClick={onCancel}>Cancel</button>
          <button onClick={() => onSelect(selected)}>OK</button>
        </div>
      </div>
    </div>
  );
};


export default SelectPromptModal;
