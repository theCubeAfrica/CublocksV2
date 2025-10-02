import React, { useState, useEffect, useRef } from 'react';

const TextPromptModal = ({
  visible,
  title = 'Input',
  placeholder = '',
  defaultValue = '',
  onConfirm,
  onCancel,
  confirmLabel = 'OK',
  cancelLabel = 'Cancel'
}) => {
  const [value, setValue] = useState(defaultValue);
  const inputRef = useRef(null);

  // Reset value when defaultValue changes or modal is re-shown
  useEffect(() => {
    if (visible) {
      setValue(defaultValue);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }
  }, [visible, defaultValue]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onConfirm(value);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  if (!visible) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
      justifyContent: 'center', alignItems: 'center', zIndex: 1000
    }}>
      <div style={{
        background: '#fff', padding: 20, borderRadius: 10,
        minWidth: 300, maxWidth: '80vw', boxShadow: '0 2px 10px rgba(0,0,0,0.3)'
      }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3>{title}</h3>
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{ width: '100%', padding: 8, marginTop: 10, marginBottom: 20 }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button onClick={onCancel}>{cancelLabel}</button>
          <button onClick={() => onConfirm(value)}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
};

export default TextPromptModal;
