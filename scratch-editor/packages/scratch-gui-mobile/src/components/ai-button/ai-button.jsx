import React from "react";
import styles from "./ai-button.css";

const AiButton = ({ onClick, children = "Ai Button", className }) => (
    <button
        className={`${styles.aiButton} ${className || ""}`}
        onClick={onClick}
    >
        {children}
    </button>
);

export default AiButton;
