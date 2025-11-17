// hooks/useSelectPrompt.js
import React, { useState } from 'react';
import SelectPromptModal from '../components/SelectPromptModal';

export default function useSelectPrompt() {
  const [modalProps, setModalProps] = useState(null);

  const promptSelect = ({ title, options }) => {
    return new Promise((resolve, reject) => {
      setModalProps({
        title,
        options,
        onSelect: (val) => {
          setModalProps(null);
          resolve(val);
        },
        onCancel: () => {
          setModalProps(null);
          reject();
        }
      });
    });
  };

  const ModalComponent = () => modalProps ? <SelectPromptModal {...modalProps} /> : null;

  return [promptSelect, ModalComponent];
}
