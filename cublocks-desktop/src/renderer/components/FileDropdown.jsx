import React, { useState, useEffect, useRef } from "react";
import fileicon from "../../icon/icon--file.svg"; // Adjust path based on file location
// import IconButton from "./buttons/IconButton";

const FileDropdown = ({
    onRequestSave,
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
        color: "white",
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
                <img
                    src={fileicon}
                    alt="file icon"
                    style={{
                        width: 16,
                        height: 16,
                        marginRight: 6,
                        verticalAlign: "middle",
                    }}
                />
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
                        style={{
                            backgroundColor: "rgba(224, 95, 95, 0.72)",
                            padding: "8px",
                            borderRadius: "8px",
                            color: "white",
                        }}
                    >
                        Save
                    </button>
                    <button
                        onClick={handleLoadClickInternal}
                        style={{
                            backgroundColor: "rgba(224, 95, 95, 0.72)",
                            padding: "8px",
                            borderRadius: "8px",
                            color: "white",
                        }}
                    >
                        Load
                    </button>
                </div>
            )}
        </div>
    );
};

export default FileDropdown;
