import React from "react";

const Tutorials = ({label, onClick, style}) => {
    return (
        <button onClick={onClick} style={style}>
            {label}
        </button>
    );
}
 
export default Tutorials;