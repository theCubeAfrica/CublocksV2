import React from "react";
import { getLogger } from "../../common/logger";

const navLog = getLogger('renderer:backbutton');
import { navigateBack, navigateToSplash } from "../utils/navigation";

/**
 * BackButton component - provides a consistent way to navigate back across the app
 * @param {Object} props
 * @param {Function} props.onClick - Optional custom click handler
 * @param {string} props.label - Button label text
 * @param {Object} props.style - Additional styles
 * @param {boolean} props.disabled - Whether button is disabled
 */
const BackButton = ({ 
    onClick, 
    label = "← Back", 
    style = {}, 
    disabled = false,
    fallbackToSplash = true 
}) => {
    const handleClick = async () => {
        if (onClick) {
            onClick();
        } else if (fallbackToSplash) {
            try {
                await navigateBack();
            } catch (error) {
                navLog.error("Back navigation failed, going to splash:", error);
                await navigateToSplash();
            }
        } else {
            navigateBack();
        }
    };

    const defaultStyle = {
        padding: "8px 16px",
        borderRadius: "8px",
        border: "1px solid rgba(255, 255, 255, 0.3)",
        background: "rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(10px)",
        color: "#fff",
        fontSize: "14px",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        transition: "all 0.2s ease",
        display: "flex",
        alignItems: "center",
        gap: "4px",
        ...style,
    };

    return (
        <button
            onClick={handleClick}
            disabled={disabled}
            style={defaultStyle}
            onMouseEnter={(e) => {
                if (!disabled) {
                    e.target.style.background = "rgba(255, 255, 255, 0.3)";
                }
            }}
            onMouseLeave={(e) => {
                if (!disabled) {
                    e.target.style.background = "rgba(255, 255, 255, 0.2)";
                }
            }}
        >
            {label}
        </button>
    );
};

export default BackButton;
