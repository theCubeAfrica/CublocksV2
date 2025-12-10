import React, { useState, useRef, useEffect } from "react";
import { getLogger } from "../../../common/logger";

const settingsLog = getLogger('renderer:settings');
import IconButton from "./IconButton";
import LanguageMenu from "./LanguageMenu";
import settingicon from "../../../../public/icons8-gear-96.png"; // Adjust path based on file location
import Language from "../../../../public/icons8-language-96.png"; // Adjust path based on file location
import Themer from "../../../../public/icons8-theme-96.png"; // Adjust path based on file location

// Only include languages with translations in Robotics playground
const locales = {
    en: { name: 'English' },
    es: { name: 'Español' },
    fr: { name: 'Français' },
    de: { name: 'Deutsch' },
    ja: { name: '日本語' },
    'zh-cn': { name: '简体中文' },
    pt: { name: 'Português' },
    ar: { name: 'العربية' },
    ru: { name: 'Русский' },
};

const Settings = ({ label = "Debug", style = {}, buttonClick }) => {
    const [open, setOpen] = useState(false);
    const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
    const dropdownRef = useRef(null);
    const languageMenuRef = useRef(null);
    const [currentLocale, setCurrentLocale] = useState(
        () => localStorage.getItem('cublocks.locale') || 'en'
    );

    const glassStyle = {
        borderRadius: "12px",
        padding: "8px 12px",
        border: "1px solid rgba(255, 255, 255, 0.3)",
        background: "rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(10px)",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        color: "#7B3306",
        fontSize: "14px",
        cursor: "pointer",
        transition: "all 0.3s ease",
        WebkitAppearance: "none",
        MozAppearance: "none",
        appearance: "none",
        outline: "white",
    };

    const dropdownStyle = {
        position: "absolute",
        top: "calc(100% + 6px)",
        left: "50%",
        transform: "translateX(-50%)",
        background: "rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(255, 255, 255, 0.3)",
        borderRadius: "10px",
        boxShadow: "0px 4px 8px rgba(0,0,0,0.2)",
        zIndex: 1000,
        padding: "4px 8px",
        display: "flex",
        flexDirection: "row",
        gap: "8px",
        alignItems: "center",
        justifyContent: "center",
    };

    const languageMenuStyle = {
        position: "absolute",
        top: "0",
        left: "calc(100% + 8px)",
        background: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(255, 255, 255, 0.3)",
        borderRadius: "10px",
        boxShadow: "0px 4px 12px rgba(0,0,0,0.3)",
        zIndex: 1001,
        padding: "8px",
        maxHeight: "400px",
        overflowY: "auto",
        minWidth: "200px",
    };

    const languageItemStyle = {
        padding: "8px 12px",
        cursor: "pointer",
        borderRadius: "6px",
        transition: "background 0.2s ease",
        fontSize: "14px",
        color: "#333",
        whiteSpace: "nowrap",
    };

    const languageItemHoverStyle = {
        ...languageItemStyle,
        background: "rgba(0, 122, 255, 0.1)",
    };

    const selectedLanguageStyle = {
        ...languageItemStyle,
        background: "rgba(0, 122, 255, 0.2)",
        fontWeight: "bold",
    };

    const toggleMenu = () => {
        setOpen((prev) => !prev);
        setLanguageMenuOpen(false);
        if (buttonClick) buttonClick();
    };

    const handleLanguageClick = () => {
        setLanguageMenuOpen((prev) => !prev);
    };

    const handleLanguageSelect = (localeCode) => {
        setCurrentLocale(localeCode);
        localStorage.setItem('cublocks.locale', localeCode);
        
        // Dispatch Redux action to change locale in Scratch GUI
        try {
            const { ipcRenderer } = window.require('electron');
            ipcRenderer.send('change-locale', localeCode);
            
            // Get the locale name for the toast
            const localeName = locales[localeCode]?.name || localeCode;
            
            // Show success message
            setTimeout(() => {
                alert(`Language changed to ${localeName}!\n\nNote: Language change applies to Games & Animations view.\nSwitch to Games & Animations to see the change.`);
            }, 100);
        } catch (error) {
            settingsLog.error('Failed to change locale:', error);
        }

        setLanguageMenuOpen(false);
        setOpen(false);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target) &&
                languageMenuRef.current &&
                !languageMenuRef.current.contains(event.target)
            ) {
                setOpen(false);
                setLanguageMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <div
            ref={dropdownRef}
            style={{ position: "relative", display: "inline-block", ...style }}
        >
            <IconButton
                onClick={toggleMenu}
                style={glassStyle}
                iconSrc={settingicon}
                alt="Settings"
            >
                {label}
                <span
                    style={{
                        display: "inline-block",
                        transform: open ? "rotate(180deg)" : "rotate(0deg)",
                        marginLeft: "8px",
                        transition: "transform 0.3s ease",
                    }}
                ></span>
            </IconButton>

            {open && (
                <div style={dropdownStyle}>
                    <div style={{ position: "relative" }} ref={languageMenuRef}>
                        <IconButton
                            iconSrc={Language}
                            alt="Language"
                            onClick={handleLanguageClick}
                            style={{
                                backgroundColor: "#007aff",
                                padding: "8px",
                                borderRadius: "8px",
                            }}
                        />
                        {languageMenuOpen && (
                            <LanguageMenu
                                supportedLocales={locales}
                                currentLocale={currentLocale}
                                onSelect={handleLanguageSelect}
                                languageMenuStyle={languageMenuStyle}
                                languageItemStyle={languageItemStyle}
                                languageItemHoverStyle={languageItemHoverStyle}
                                selectedLanguageStyle={selectedLanguageStyle}
                            />
                        )}
                    </div>
                    <IconButton
                        iconSrc={Themer}
                        alt="Theme"
                        onClick={() => {
                            setOpen(false);
                        }}
                        style={{
                            backgroundColor: "#24292f",
                            padding: "8px",
                            borderRadius: "8px",
                        }}
                    />
                </div>
            )}
        </div>
    );
};

export default Settings;
