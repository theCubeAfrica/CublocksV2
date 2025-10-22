import React, { useState, useRef, useEffect } from "react";
import IconButton from "./IconButton";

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
  };

  const toggleMenu = () => {
    setOpen((prev) => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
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
        style={{...glassStyle, backgroundColor: "#701705", padding: "8px", borderRadius: "8px", }} 
        iconSrc="/question-mark.png" 
        alt="About"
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
          <button
            onClick={() => {
              setOpen(false);
              window.open("/about", ""); // internal route
            }}
            style={glassStyle}
          >
            About
          </button>
          <button
            onClick={() => {
              setOpen(false);
              window.open("/privacy", ""); // internal route
            }}
            style={glassStyle}
          >
            Privacy Policy
          </button>
          <button
            onClick={() => {
              setOpen(false);
              window.open("/data-settings", ""); // internal route
            }}
            style={glassStyle}
          >
            Data Settings
          </button>
        </div>
      )}
    </div>
  );
};

export default About;
