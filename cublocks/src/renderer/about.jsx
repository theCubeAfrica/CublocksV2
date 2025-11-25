import React from "react";
import packageJson from "../../package.json";

import logo from "../assets/icon/cubeicon.svg";
import styles from "./about.css";

const AboutElement = () => (
    <div className={styles.aboutBox}>
        <div>
            <img
                alt={`${packageJson.productName} icon`}
                src={logo}
                className={styles.aboutLogo}
            />
        </div>
        <div className={styles.aboutText}>
            <h2>{packageJson.productName}</h2>
            Version {packageJson.version}
            <h1></h1>
            https://thecubeafrica.com
        </div>
    </div>
);

export default <AboutElement />;
