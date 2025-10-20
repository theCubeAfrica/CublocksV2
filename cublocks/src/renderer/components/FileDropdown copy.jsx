import React, { useState, useEffect, useRef } from "react";
import "./FileDropdown.css";

const FileDropdown = ({
    handleSave,
    handleLoadClick,
    lastSavedFileName,
    isDirty,
}) => {
    const [isFileDropDownOpen, setIsFileDropDownOpen] = useState(false);
    const fileDropdownRef = useRef(null);

    const toggleFileDropDown = () => {
        setIsFileDropDownOpen((prev) => !prev);
    };

    const handleSaveAndCloseDropdown = () => {
        handleSave();
        setIsFileDropDownOpen(false);
    };

    const handleLoadAndCloseDropdown = () => {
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
        } else {
            document.removeEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isFileDropDownOpen]);

    return (
        <div ref={fileDropdownRef} className="file-dropdown-container">
            <button className="file-button" onClick={toggleFileDropDown}>
                File
                <span
                    className="dropdown-arrow"
                    style={{
                        transform: isFileDropDownOpen
                            ? "rotate(180deg)"
                            : "rotate(0deg)",
                    }}
                >
                    ⏷
                </span>
            </button>
            {isFileDropDownOpen && (
                <div className="dropdown-menu">
                    <button
                        className="dropdown-item"
                        onClick={handleSaveAndCloseDropdown}
                        disabled={!lastSavedFileName || !isDirty}
                    >
                        Save Project
                    </button>
                    <button
                        className="dropdown-item"
                        onClick={handleLoadAndCloseDropdown}
                    >
                        Load Project
                    </button>
                </div>
            )}
        </div>
    );
};

export default FileDropdown;
