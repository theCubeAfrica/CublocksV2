import React from 'react';
import { useState } from 'react';
import TextPromptModal from '../components/TextPromptModal';

export default function useTextPrompt() {
  const [modalProps, setModalProps] = useState(null);

  const prompt = ({ title, defaultValue, placeholder, confirmLabel, cancelLabel }) => {
    return new Promise((resolve, reject) => {
      setModalProps({
        visible: true,
        title,
        defaultValue,
        placeholder,
        confirmLabel,
        cancelLabel,
        onConfirm: (value) => {
          setModalProps(null);
          resolve(value);
        },
        onCancel: () => {
          setModalProps(null);
          resolve(null); // Resolve with null instead of rejecting to avoid unhandled rejection
        }
      });
    });
  };

  const PromptModal = () => modalProps ? <TextPromptModal {...modalProps} /> : null;

  return [prompt, PromptModal];
}
