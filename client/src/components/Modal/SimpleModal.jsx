import React, { useEffect } from "react";
import "./SimpleModal.css";
import { UilTimes } from "@iconscout/react-unicons";

const SimpleModal = ({ opened, onClose, size = "55%", children }) => {
    useEffect(() => {
        const handleKey = (e) => { if (e.key === "Escape") onClose(); };
        if (opened) document.addEventListener("keydown", handleKey);
        return () => document.removeEventListener("keydown", handleKey);
    }, [opened, onClose]);

    if (!opened) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal-content"
                style={{ maxWidth: size }}
                onClick={(e) => e.stopPropagation()}
            >
                <button className="modal-close" onClick={onClose} aria-label="Close">
                    <UilTimes />
                </button>
                {children}
            </div>
        </div>
    );
};

export default SimpleModal;
