import React from "react";
import styles from "./my-button.css";

const MyButton = ({ onClick, children = "My Button", className }) => (
    <button
        className={`${styles.myButton} ${className || ""}`}
        onClick={onClick}
    >
        {children}
    </button>
);

export default MyButton;
