import React from "react";

const Toast = ({ message }) =>
    message ? (
        <div
            style={{
                position: "fixed",
                bottom: 20,
                left: "50%",
                transform: "translateX(-50%)",
                backgroundColor: "#855CD6",
                color: "white",
                padding: "10px 20px",
                borderRadius: 4,
                zIndex: 9999,
            }}
        >
            {message}
        </div>
    ) : null;

export default Toast;
