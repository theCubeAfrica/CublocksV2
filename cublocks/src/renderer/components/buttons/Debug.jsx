import React, { useState, useRef, useEffect } from "react";

const Debug = ({ label = "Debug", style = {}, buttonClick }) => {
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
    if (buttonClick) buttonClick();
  };

  // Close dropdown when clicking outside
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
    <div ref={dropdownRef} style={{ position: "relative", display: "inline-block", ...style }}>
      <button onClick={toggleMenu} style={glassStyle}>
        {label}
        <span
          style={{
            display: "inline-block",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            marginLeft: "8px",
            transition: "transform 0.3s ease",
          }}
        >
          ⏷
        </span>
      </button>

      {open && (
        <div style={dropdownStyle}>
            <button
              onClick={() => {
                setOpen(false);
                window.open("https://github.com/theCubeAfrica/CublocksV2/issues", "_blank");
              }}
              style={glassStyle}
            >
              GitHub
            </button>
            <button
              onClick={() => {
                setOpen(false);
                window.open("https://t.me/CublocksSupport", "_blank");
              }}
              style={glassStyle}
            >
              Telegram
            </button>
        </div>
      )}
    </div>
  );
};

export default Debug;
