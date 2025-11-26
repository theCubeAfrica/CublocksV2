import React, { useState, useEffect, useRef } from "react";
import fileicon from "../../icon/icon--file.svg"; // Adjust path based on file location

const FileDropdown = ({ onRequestSaveAs, handleLoadClick }) => {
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

    const handleSaveAsClick = () => {
        if (onRequestSaveAs) {
            onRequestSaveAs();
        }
        setIsFileDropDownOpen(false);
    };

    const handleLoadClickInternal = () => {
        if (handleLoadClick) {
            handleLoadClick();
        }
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
                        marginLeft: 4,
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
                        padding: "4px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                        minWidth: "140px",
                    }}
                >
                    <button
                        onClick={handleLoadClickInternal}
                        style={{
                            backgroundColor: "#0077b6",
                            padding: "8px",
                            borderRadius: "8px",
                            color: "white",
                            textAlign: "left",
                            border: "none",
                            cursor: "pointer",
                            width: "11rem",
                        }}
                    >
                        Load from your computer
                    </button>
                    <button
                        onClick={handleSaveAsClick}
                        style={{
                            backgroundColor: "#8338ec",
                            padding: "8px",
                            borderRadius: "8px",
                            color: "white",
                            textAlign: "left",
                            border: "none",
                            cursor: "pointer",
                             width: "11rem",
                     
                        }}
                    >
                        Save to your computer
                    </button>
                </div>
            )}
        </div>
    );
};

export default FileDropdown;
