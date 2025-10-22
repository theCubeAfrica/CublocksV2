import React from "react";
import IconButton from "./IconButton";

const Tutorial = ({ style = {}, onClick }) => {
  const buttonStyle = {
    backgroundColor: "#4f83c3ff", // navy-ish blue
    padding: "8px",
    borderRadius: "8px",
    ...style,
  };

  return (
    <div>
      <IconButton
        iconSrc="/icons8-tuition-48.png"
        alt="Tutorial"
        onClick={onClick}
        style={buttonStyle}
      />
    </div>
  );
};

export default Tutorial;
