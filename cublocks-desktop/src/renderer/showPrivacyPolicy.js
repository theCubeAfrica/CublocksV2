import { ipcRenderer } from "electron";

const showPrivacyPolicy = async (event) => {
    if (event) {
        event.preventDefault(); // Prevent default link behavior
    }

    let locale = "en";

    try {
        // This matches exactly what your splash screen does — safe and consistent
        locale = await ipcRenderer.invoke("get-locale");
    } catch (err) {
        console.warn(
            "Failed to get locale for privacy policy, falling back to 'en'",
            err
        );
        locale = "en";
    }

    // Send the locale along with the open request
    ipcRenderer.send("open-privacy-policy-window", locale);

    return false;
};

export default showPrivacyPolicy;
