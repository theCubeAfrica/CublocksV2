import React, { useEffect } from "react";

const Toast = ({ message, duration = 3000, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, duration);
        return () => clearTimeout(timer);
    }, [duration, onClose]);

    return (
        <div
            style={{
                position: "fixed",
                bottom: "20px",
                right: "20px",
                background: "#333",
                color: "#fff",
                padding: "10px 20px",
                borderRadius: "8px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
                zIndex: 9999,
            }}
        >
            {message}
        </div>
    );
};

export default Toast;
