// About.jsx (or .js)
import React, { useState, useRef, useEffect } from "react";
import IconButton from "./IconButton";
import { ipcRenderer } from "electron";

// ---- 1. Import the PNGs (bundled by Vite/Webpack) ----
import questionIcon from "../../../icon/icon--about.svg";
import infoIcon from "../../../icon/icons8-info-96.png";
import privacyIcon from "../../../icon/icons8-privacy-policy-96.png";
import dataIcon from "../../../icon/icons8-database-96.png";

const About = ({ label = "?", style = {} }) => {
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);

    /* -------------------------- Glass UI -------------------------- */
    const glassStyle = {
        borderRadius: "12px",
        padding: "8px 12px",
        border: "1px solid rgba(255, 255, 255, 0.3)",
        background: "rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(10px)",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        color: "#fff",
        fontSize: "14px",
        cursor: "pointer",
        transition: "all 0.3s ease",
        display: "flex",
        alignItems: "center",
        gap: "8px",
    };

    const dropdownStyle = {
        position: "absolute",
        top: "calc(100% + 6px)",
        left: "50%",
        transform: "translateX(-90%)",
        background: "rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(255, 255, 255, 0.3)",
        padding: "8px",
        borderRadius: "8px",
        boxShadow: "0px 4px 8px rgba(0,0,0,0.2)",
        zIndex: 1000,
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        alignItems: "center",
    };

    /* -------------------------- Toggle -------------------------- */
    const toggleMenu = () => setOpen((prev) => !prev);

    /* -------------------------- Click-outside -------------------------- */
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(e.target)
            ) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    /* -------------------------- Icon map (fixed) -------------------------- */
    const icons = {
        about: infoIcon,
        privacy: privacyIcon,
        data: dataIcon,
    };

    const buttonColors = {
        about: "#0077b6", // blue
        privacy: "#8338ec", // purple
        data: "#fb5607", // orange
    };

    /* -------------------------- Render -------------------------- */
    return (
        <div
            ref={dropdownRef}
            style={{ position: "relative", display: "inline-block", ...style }}
        >
            {/* ---- Trigger button ---- */}
            <IconButton
                onClick={toggleMenu}
                style={{
                    ...glassStyle,
                    // backgroundColor: "#701705",
                    padding: "8px",
                    borderRadius: "12px",
                    width:"3.5rem",
                    height:"2rem"
                }}
                iconSrc={questionIcon}
                alt="About"
            >
                {label}
            </IconButton>

            {/* ---- Dropdown menu ---- */}
            {open && (
                <div style={dropdownStyle}>
                    {/* About */}
                    <button
                        onClick={() => {
                            setOpen(false);
                            ipcRenderer.send("open-about-window");
                        }}
                        className="dropdown-button"
                        style={{
                            ...glassStyle,
                            backgroundColor: buttonColors.about,
                        }}
                    >
                        <img
                            src={icons.about}
                            alt=""
                            className="dropdown-icon"
                        />
                        About
                    </button>

                    {/* Privacy Policy */}
                    <button
                        onClick={() => {
                            setOpen(false);
                            ipcRenderer.send("open-privacy-policy-window");
                        }}
                        className="dropdown-button"
                        style={{
                            ...glassStyle,
                            backgroundColor: buttonColors.privacy,
                        }}
                    >
                        <img
                            src={icons.privacy}
                            alt=""
                            className="dropdown-icon"
                        />
                        Policy
                    </button>

                    {/* Data Settings (now functional) */}
                    {/* <button
                        // onClick={() => {
                        //     setOpen(false);
                        //     ipcRenderer.send("open-data-settings-window");
                        // }}
                        className="dropdown-button"
                        style={{
                            ...glassStyle,
                            backgroundColor: buttonColors.data,
                        }}
                    >
                        <img
                            src={icons.data}
                            alt=""
                            className="dropdown-icon"
                        />
                        Your Data
                    </button> */}
                </div>
            )}

            {/* ---- Inline CSS (kept for easy tweaking) ---- */}
            <style jsx>{`
                .dropdown-icon {
                    width: 18px;
                    height: 18px;
                    opacity: 0.9;
                    transition: all 0.3s ease;
                    filter: brightness(1);
                }
                .dropdown-button {
                    transition: all 0.3s ease;
                    color: white;
                }
                .dropdown-button:hover {
                    transform: translateY(-2px);
                    filter: brightness(1.15);
                }
                .dropdown-button:hover .dropdown-icon {
                    transform: scale(1.1);
                }
            `}</style>
        </div>
    );
};

export default About;
