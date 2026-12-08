import React, { useEffect, useRef } from "react";

const Toast = ({ message, duration = 3000, onClose }) => {
    // The parent passes a new onClose on every render, so depending on it
    // restarted the timer on each re-render and the toast could stay forever.
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    useEffect(() => {
        const timer = setTimeout(() => {
            if (onCloseRef.current) onCloseRef.current();
        }, duration);
        return () => clearTimeout(timer);
    }, [message, duration]);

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
