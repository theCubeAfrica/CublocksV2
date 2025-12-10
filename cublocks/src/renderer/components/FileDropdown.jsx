import React, { useState, useEffect, useRef } from "react";
import { getLogger } from "../../common/logger";

const fileLog = getLogger('renderer:filedropdown');
import { t, getCurrentLocale } from "../i18n/roboticsTranslations";

const FileDropdown = ({
  onRequestSave,
  handleLoadClick,
  lastSavedFileName,
  isDirty,
}) => {
  const [isFileDropDownOpen, setIsFileDropDownOpen] = useState(false);
  const [locale, setLocale] = useState(getCurrentLocale());
  const fileDropdownRef = useRef(null);

  const { ipcRenderer } = window.require("electron");

  useEffect(() => {
    const handleLocaleChange = (_event, localeCode) => {
      fileLog.info('FileDropdown: locale changed to', localeCode);
      setLocale(localeCode);
    };
    ipcRenderer.on('locale-changed', handleLocaleChange);
    return () => ipcRenderer.removeListener('locale-changed', handleLocaleChange);
  }, []);

  const selectStyle = {
    borderRadius: "12px",
    padding: "8px 12px",
    border: "1px solid rgba(255, 255, 255, 0.3)",
    background: "rgba(255, 255, 255, 0.2)",
    backdropFilter: "blur(10px)",
    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
    color: "#7B3306",
    fontSize: "14px",
    cursor: "pointer",
    transition: "all 0.3s ease",
    outline: "white",
  };

  const toggleFileDropDown = () => {
    setIsFileDropDownOpen((prev) => !prev);
  };

  const handleSaveClick = () => {
    if (onRequestSave) {
      onRequestSave();
    }
    setIsFileDropDownOpen(false);
  };

  const handleLoadClickInternal = () => {
    handleLoadClick();
    setIsFileDropDownOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        fileDropdownRef.current &&
        !fileDropdownRef.current.contains(event.target)
      ) {
        setIsFileDropDownOpen(false);
      }
    };

    if (isFileDropDownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isFileDropDownOpen]);

  return (
    <div
      ref={fileDropdownRef}
      style={{ position: "relative", display: "inline-block" }}
    >
      <button onClick={toggleFileDropDown} style={selectStyle}>
        {t('button.file', locale)}
        <span
          style={{
            display: "inline-block",
            transform: isFileDropDownOpen ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s ease",
          }}
        >
          ⏷
        </span>
      </button>

      {isFileDropDownOpen && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            background: "rgba(255, 255, 255, 0.2)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            borderRadius: "10px",
            boxShadow: "0px 4px 8px rgba(0,0,0,0.2)",
            zIndex: 1000,
            padding: "2px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <button
            onClick={handleSaveClick}
            disabled={!isDirty}
            style={selectStyle}
          >
            {t('button.save', locale)}
          </button>
          <button onClick={handleLoadClickInternal} style={selectStyle}>
            {t('button.load', locale)}
          </button>
        </div>
      )}
    </div>
  );
};

export default FileDropdown;
