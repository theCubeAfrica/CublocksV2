import React, { useState, useRef, useEffect } from "react";
import IconButton from "./IconButton";
import { ipcRenderer } from "electron";

const About = ({ label = "?", style = {} }) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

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

  const toggleMenu = () => setOpen((prev) => !prev);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const icons = {
    about: "/icons8-info-96.png",
    privacy: "/icons8-privacy-policy-96.png",
    data: "/icons8-database-96.png",
  };

  const buttonColors = {
    about: "#0077b6", // blue
    privacy: "#8338ec", // purple
    data: "#fb5607", // orange
  };

  return (
    <div ref={dropdownRef} style={{ position: "relative", display: "inline-block", ...style }}>
      <IconButton
        onClick={toggleMenu}
        style={{
          ...glassStyle,
          backgroundColor: "#701705",
          padding: "8px",
          borderRadius: "8px",
        }}
        iconSrc="/question-mark.png"
        alt="About"
      >
        {label}
      </IconButton>

      {open && (
        <div style={dropdownStyle}>
          <button
            onClick={() => {
              setOpen(false);
              ipcRenderer.send("open-about-window")
            }}
            className="dropdown-button"
            style={{
              ...glassStyle,
              backgroundColor: buttonColors.about,
            }}
          >
            <img src={icons.about} alt="About Icon" className="dropdown-icon" />
            About
          </button>

          <button
            onClick={() => {
              setOpen(false);
              ipcRenderer.send("open-privacy-policy-window")
            }}
            className="dropdown-button"
            style={{
              ...glassStyle,
              backgroundColor: buttonColors.privacy,
            }}
          >
            <img src={icons.privacy} alt="Privacy Icon" className="dropdown-icon" />
            Policy
          </button>
            {/* //This button is not Functional at the moment but can be later activated
            //and please make sure it has its ipcRenderer corrected because 
            //the one that is there is Not Functionable, Just Written there 
            //to mimick real ipcRenderer is to be created.
          <button
            onClick={() => {
              setOpen(false);
              ipcRenderer.send("open-data-settings-window")
            }}
            className="dropdown-button"
            style={{
              ...glassStyle,
              backgroundColor: buttonColors.data,
            }}
          >
            <img src={icons.data} alt="Data Icon" className="dropdown-icon" />
            Your Data
          </button> */}
        </div>
      )}

      <style>
        {`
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
        `}
      </style>
    </div>
  );
};

export default About;