import React, { useState } from "react";

const LanguageItem = ({ code, name, isSelected, onSelect, baseStyle, hoverStyle, selectedStyle }) => {
    const [isHovered, setIsHovered] = useState(false);

    const getStyle = () => {
        if (isSelected) return selectedStyle;
        if (isHovered) return hoverStyle;
        return baseStyle;
    };

    return (
        <div
            style={getStyle()}
            onClick={() => onSelect(code)}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {name} {isSelected && "✓"}
        </div>
    );
};

const LanguageMenu = ({
    supportedLocales,
    currentLocale,
    onSelect,
    languageMenuStyle,
    languageItemStyle,
    languageItemHoverStyle,
    selectedLanguageStyle
}) => {
    return (
        <div style={languageMenuStyle}>
            {Object.entries(supportedLocales).map(([code, { name }]) => (
                <LanguageItem
                    key={code}
                    code={code}
                    name={name}
                    isSelected={code === currentLocale}
                    onSelect={onSelect}
                    baseStyle={languageItemStyle}
                    hoverStyle={languageItemHoverStyle}
                    selectedStyle={selectedLanguageStyle}
                />
            ))}
        </div>
    );
};

export default LanguageMenu;
