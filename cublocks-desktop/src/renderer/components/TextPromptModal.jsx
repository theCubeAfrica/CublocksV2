import React, { useEffect, useRef } from 'react';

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
  const inputRef = useRef(null);

  // Focus input when modal becomes visible
  useEffect(() => {
    if (visible) {
      // Delay focus to ensure input is rendered
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 0);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  // Handle keyboard events for Enter and Escape
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onConfirm(inputRef.current.value);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      onClick={onCancel} // clicking outside cancels
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        zIndex: 1000
      }}
    >
      <div
        onClick={e => e.stopPropagation()} // prevent closing when clicking modal content
        style={{
          background: '#fff',
          padding: 20,
          borderRadius: 10,
          minWidth: 300,
          maxWidth: '80vw',
          boxShadow: '0 2px 10px rgba(0,0,0,0.3)'
        }}
      >
        <h3>{title}</h3>
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          defaultValue={defaultValue}
          onKeyDown={handleKeyDown}
          style={{ width: '100%', padding: 8, marginTop: 10, marginBottom: 20 }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button onClick={onCancel}>{cancelLabel}</button>
          <button onClick={() => onConfirm(inputRef.current.value)}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
};

export default TextPromptModal;
