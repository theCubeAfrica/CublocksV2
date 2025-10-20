import React, { useState, useEffect, useRef } from "react";

const FileDropdown = ({
    handleSave,
    handleLoadClick,
    lastSavedFileName,
    isDirty,
}) => {
    const [isFileDropDownOpen, setIsFileDropDownOpen] = useState(false);
    const fileDropdownRef = useRef(null);
    const selectStyle = {
        borderRadius: "12px",
        padding: "8px 12px",
        border: "1px solid rgba(255, 255, 255, 0.3)",
        background: "rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(10px)",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        color: "#F0E6E6",
        fontSize: "14px",
        cursor: "pointer",
        transition: "all 0.3s ease",
        WebkitAppearance: "none",
        MozAppearance: "none",
        appearance: "none",
        outline: "white",
    };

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
        <div
            ref={fileDropdownRef}
            style={{ position: "relative", display: "inline-block" }}
        >
            <button onClick={toggleFileDropDown} style={selectStyle}>
                File
                <span
                    style={{
                        display: "inline-block",
                        transform: isFileDropDownOpen
                            ? "rotate(180deg)"
                            : "rotate(0deg)",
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
                        boxShadow: "0px 4px 8px rgba(0,0,0,0.2)",
                        borderRadius: "10px",
                        zIndex: 1000,
                        minWidth: "150px",
                        overflow: "hidden",
                    }}
                >
                    <button
                        onClick={handleSaveAndCloseDropdown}
                        disabled={!lastSavedFileName || !isDirty}
                        style={selectStyle}
                    >
                        Save Project
                    </button>
                    <button
                        onClick={handleLoadAndCloseDropdown}
                        style={selectStyle}
                    >
                        Load Project
                    </button>
                </div>
            )}
        </div>
    );
};

export default FileDropdown;
