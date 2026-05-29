import React from "react";
import styles from "./connectButton.css";

const ConnectButton = ({ onClick, children = "Connect Button", className }) => (
    <button
        className={`${styles.connectButton} ${className || ""}`}
        onClick={onClick}
    >
        {children}
    </button>
);

export default ConnectButton;
