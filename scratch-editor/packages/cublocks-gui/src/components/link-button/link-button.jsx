import React from "react";
import styles from "./link-button.css";

const LinkButton = ({ onClick, children = "Link Button", className }) => (
    <button
        className={`${styles.linkButton} ${className || ""}`}
        onClick={onClick}
    >
        {children}
    </button>
);

export default LinkButton;
