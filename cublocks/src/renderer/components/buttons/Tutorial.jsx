import React from "react";
import IconButton from "./IconButton";
import tuitionicon from "../../../../public/icons8-tuition-48.png"; // Adjust path based on file location

const Tutorial = ({ style = {}, onClick }) => {
    const wrapperStyle = {
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#4f83c3ff",
        padding: "8px 12px",
        borderRadius: 8,
        cursor: "pointer",
        userSelect: "none",
        ...style,
    };

    const iconStyle = {
        padding: 0,
        background: "transparent",
        border: "none",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick?.();
        }
    };

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={() => {
                setOpen(false);
            }}
            onKeyDown={handleKeyDown}
            style={wrapperStyle}
            aria-label="Tutorial"
        >
            <IconButton
                iconSrc={tuitionicon}
                alt="Tutorial"
                style={iconStyle}
            />
            <span>Tutorial</span>
        </div>
    );
};

export default Tutorial;
