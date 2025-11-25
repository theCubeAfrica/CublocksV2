import React, { useState, useRef, useEffect } from "react";
import IconButton from "./IconButton";
import settingicon from "../../../icon/icon--settings.svg"; // Adjust path based on file location
import themeicon from "../../../icon/icons8-theme-96.png"; // Adjust path based on file location
import languageicon from "../../../icon/icons8-language-96.png"; // Adjust path based on file location

const Settings = ({ label = "Debug", style = {}, buttonClick }) => {
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);

    const glassStyle = {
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
        WebkitAppearance: "none",
        MozAppearance: "none",
        appearance: "none",
        outline: "white",
    };

    const dropdownStyle = {
        position: "absolute",
        top: "calc(100% + 6px)",
        left: "50%",
        transform: "translateX(-50%)",
        background: "rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(255, 255, 255, 0.3)",
        borderRadius: "10px",
        boxShadow: "0px 4px 8px rgba(0,0,0,0.2)",
        zIndex: 1000,
        padding: "4px 8px",
        display: "flex",
        flexDirection: "row",
        gap: "8px",
        alignItems: "center",
        justifyContent: "center",
    };

    const toggleMenu = () => {
        setOpen((prev) => !prev);
        if (buttonClick) buttonClick();
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <div
            ref={dropdownRef}
            style={{ position: "relative", display: "inline-block", ...style }}
        >
            <IconButton
                onClick={toggleMenu}
                style={glassStyle}
                iconSrc={settingicon}
                alt="Settings"
            >
                {label}
                <span
                    style={{
                        display: "inline-block",
                        transform: open ? "rotate(180deg)" : "rotate(0deg)",
                        marginLeft: "8px",
                        transition: "transform 0.3s ease",
                    }}
                ></span>
            </IconButton>

            {open && (
                <div style={dropdownStyle}>
                    <IconButton
                        iconSrc={languageicon}
                        alt="Language"
                        onClick={() => {
                            setOpen(false);
                        }}
                        style={{
                            backgroundColor: "#007aff",
                            padding: "8px",
                            borderRadius: "8px",
                        }}
                    />
                    <IconButton
                        iconSrc={themeicon}
                        alt="Theme"
                        onClick={() => {
                            setOpen(false);
                        }}
                        style={{
                            backgroundColor: "#24292f",
                            padding: "8px",
                            borderRadius: "8px",
                        }}
                    />
                </div>
            )}
        </div>
    );
};

export default Settings;
