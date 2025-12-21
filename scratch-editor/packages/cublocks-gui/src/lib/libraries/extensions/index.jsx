import React from "react";
import { FormattedMessage } from "react-intl";

import musicIconURL from "./music/music.png";
import musicInsetIconURL from "./music/music-small.svg";

import penIconURL from "./pen/pen.png";
import penInsetIconURL from "./pen/pen-small.svg";

import videoSensingIconURL from "./videoSensing/video-sensing.png";
import videoSensingInsetIconURL from "./videoSensing/video-sensing-small.svg";

import text2speechIconURL from "./text2speech/text2speech.png";
import text2speechInsetIconURL from "./text2speech/text2speech-small.svg";

import translateIconURL from "./translate/translate.png";
import translateInsetIconURL from "./translate/translate-small.png";

import makeymakeyIconURL from "./makeymakey/makeymakey.png";
import makeymakeyInsetIconURL from "./makeymakey/makeymakey-small.svg";

import microbitIconURL from "./microbit/microbit.png";
import microbitInsetIconURL from "./microbit/microbit-small.svg";
import microbitConnectionIconURL from "./microbit/microbit-illustration.svg";
import microbitConnectionSmallIconURL from "./microbit/microbit-small.svg";

import ev3IconURL from "./ev3/ev3.png";
import ev3InsetIconURL from "./ev3/ev3-small.svg";
import ev3ConnectionIconURL from "./ev3/ev3-hub-illustration.svg";
import ev3ConnectionSmallIconURL from "./ev3/ev3-small.svg";

import wedo2IconURL from "./wedo2/wedo.png"; // TODO: Rename file names to match variable/prop names?
import wedo2InsetIconURL from "./wedo2/wedo-small.svg";
import wedo2ConnectionIconURL from "./wedo2/wedo-illustration.svg";
import wedo2ConnectionSmallIconURL from "./wedo2/wedo-small.svg";
import wedo2ConnectionTipIconURL from "./wedo2/wedo-button-illustration.svg";

import boostIconURL from "./boost/boost.png";
import boostInsetIconURL from "./boost/boost-small.svg";
import boostConnectionIconURL from "./boost/boost-illustration.svg";
import boostConnectionSmallIconURL from "./boost/boost-small.svg";
import boostConnectionTipIconURL from "./boost/boost-button-illustration.svg";

import gdxforIconURL from "./gdxfor/gdxfor.png";
import gdxforInsetIconURL from "./gdxfor/gdxfor-small.svg";
import gdxforConnectionIconURL from "./gdxfor/gdxfor-illustration.svg";
import gdxforConnectionSmallIconURL from "./gdxfor/gdxfor-small.svg";

import esp32Icon from "./esp32/esp32.png"; // your icon
import actuatorsIcon from "./actuators/actuators.png"; // your icon
import communicationIcon from "./communication/communication.jpg"; // your icon
import linkIcon from "./link/link.png"; // your icon
import sensorsIcon from "./sensors/sensors.jpg"; // your icon

export default [
    // {
    //     name: "micro:bit",
    //     extensionId: "microbit",
    //     collaborator: "micro:bit",
    //     iconURL: microbitIconURL,
    //     insetIconURL: microbitInsetIconURL,
    //     description: (
    //         <FormattedMessage
    //             defaultMessage="Connect your projects with the world."
    //             description="Description for the 'micro:bit' extension"
    //             id="gui.extension.microbit.description"
    //         />
    //     ),
    //     featured: true,
    //     disabled: false,
    //     bluetoothRequired: true,
    //     internetConnectionRequired: true,
    //     launchPeripheralConnectionFlow: true,
    //     useAutoScan: false,
    //     connectionIconURL: microbitConnectionIconURL,
    //     connectionSmallIconURL: microbitConnectionSmallIconURL,
    //     prescanMessage: (
    //         <FormattedMessage
    //             defaultMessage="Turn on your micro:bit, then press the button below to start searching for your device."
    //             description="Prompt before searching for a micro:bit"
    //             id="gui.extension.microbit.prescanMessage"
    //         />
    //     ),
    //     scanBeginMessage: (
    //         <FormattedMessage
    //             defaultMessage="Keep your micro:bit on and nearby."
    //             description="Information shown while searching for a micro:bit, before one is found"
    //             id="gui.extension.microbit.scanBeginMessage"
    //         />
    //     ),
    //     connectingMessage: (
    //         <FormattedMessage
    //             defaultMessage="Connecting"
    //             description="Message to help people connect to their micro:bit."
    //             id="gui.extension.microbit.connectingMessage"
    //         />
    //     ),
    //     helpLink: "https://scratch.mit.edu/microbit",
    // },

    {
        name: "ESP32",
        extensionId: "esp32serial",
        iconURL: esp32Icon,

        description: (
            <FormattedMessage
                defaultMessage="Connect to an ESP32 to build smart and interactive projects."
                description="Description for the 'ESP32' extension."
                id="gui.extension.esp32.description"
            />
        ),
        featured: true,
        collaborator: "www.mitzkits.co.tz",
    },
    {

        name: (
            <FormattedMessage
                defaultMessage="Actuators"
                description="Name for the 'Actuators' extension."
                id="gui.extension.actuators.name"
            />
        ),
        extensionId: "actuators",
        iconURL: actuatorsIcon,

        description: (
            <FormattedMessage
                defaultMessage="Make your project move, blink, or create fun actions."
                description="Description for the 'Actuators' extension."
                id="gui.extension.actuators.description"
            />
        ),
        featured: true,
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Communication"
                description="Name for the 'Communication' extension."
                id="gui.extension.communication.name"
            />
        ),
        extensionId: "communication",
        iconURL: communicationIcon,
        description: (
            <FormattedMessage
                defaultMessage="Use a cable(wire) to talk to your board and control cool stuff."
                description="Description for the 'Communication' extension."
                id="gui.extension.communication.description"
            />
        ),
        featured: true,
    },
    {
    
        name: (
            <FormattedMessage
                defaultMessage="LINK"
                description="Name for the 'LINK' extension."
                id="gui.extension.link.name"
            />
        ),
        extensionId: "link",
        iconURL: linkIcon,
            description: (
            <FormattedMessage
                defaultMessage="Control devices and robots wirelessly using the LINK app."
                description="Description for the 'LINK' extension."
                id="gui.extension.link.description"
            />
        ),
        featured: true,
        bluetoothRequired: true,
    },
    {
    
        name: (
            <FormattedMessage
                defaultMessage="Sensors"
                description="Name for the 'Sensors' extension."
                id="gui.extension.sensors.name"
            />
        ),
        extensionId: "sensors",
        iconURL: sensorsIcon,
        description: (
            <FormattedMessage
                defaultMessage="Let your project feel things like light, sound,distance,and other changes around you."
                description="Description for the 'Sensors' extension."
                id="gui.extension.sensors.description"
            />
        ),
        featured: true,
    },
];
