import React from 'react';

const IconButton = ({ iconSrc, alt, onClick, style = {}, size = 24 }) => {
  const baseStyle = {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    padding: "6px",
    borderRadius: "8px",
    transition: "background 0.2s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  };

  const mergedStyle = { ...baseStyle, ...style };

  return (
    <button
      onClick={onClick}
      style={mergedStyle}
      title={alt}
      onMouseEnter={(e) => {
        e.currentTarget.style.filter = "brightness(1.2)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.filter = "none";
      }}
    >
      <img src={iconSrc} alt={alt} style={{ width: size, height: size }} />
    </button>
  );
};
 
export default IconButton;