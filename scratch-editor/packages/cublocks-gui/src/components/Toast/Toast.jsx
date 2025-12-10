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
                // bottom: "20px",
                // right: "20px",
                top: "20%",
                // top: "30px",
                left: "50%",
                background: "#574f9f",
                color: "#fff",
                padding: "10px 20px",
                borderRadius: "8px",
                boxShadow: "0 2px 6px #574f9f",
                zIndex: 9999,
            }}
        >
            {message}
        </div>
    );
};

export default Toast;
