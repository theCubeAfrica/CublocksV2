import React from "react";
import IconButton from "./IconButton";

const Settings = ({ style = {}, onClick }) => {
  const buttonStyle = {
    backgroundColor: "#4f83c3ff", // navy-ish blue
    padding: "8px",
    borderRadius: "8px",
    ...style,
  };

  return (
    <div>
      <IconButton
        iconSrc="/icons8-settings-94.png"
        alt="Settings"
        onClick={onClick}
        style={buttonStyle}
      />
    </div>
  );
};

export default Settings;
