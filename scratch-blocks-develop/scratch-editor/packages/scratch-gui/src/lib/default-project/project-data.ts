import projectDataMessages from "./messages";
import sharedMessages from "../shared-messages";
import { MessageObject, TranslatorFunction } from "../../gui-config";

const messages = { ...projectDataMessages, ...sharedMessages };

// use the default message if a translation function is not passed
const defaultTranslator = (msgObj: MessageObject) => msgObj.defaultMessage;

/**
 * Generate a localized version of the default project
 * @param {function} translateFunction a function to use for translating the default names
 * @return {object} the project data json for the default project
 */
const projectData = (translateFunction?: TranslatorFunction): object => {
    const translator = translateFunction || defaultTranslator;
    return {
        targets: [
            {
                isStage: true,
                name: "Stage",
                variables: {
                    "`jEk@4|i[#Fk?(8x)AV.-my variable": [
                        translator(messages.variable),
                        0,
                    ],
                },
                lists: {},
                broadcasts: {},
                blocks: {},
                currentCostume: 0,
                costumes: [
                    {
                        assetId: "f3eb165d6f3fd23370f97079f2e631bf",
                        name: translator(messages.backdrop, { index: 1 }),
                        md5ext: "f3eb165d6f3fd23370f97079f2e631bf.svg",
                        dataFormat: "svg",
                        rotationCenterX: 240,
                        rotationCenterY: 180,
                    },
                ],
                sounds: [
                    {
                        assetId: "83a9787d4cb6f3b7632b4ddfebf74367",
                        name: translator(messages.pop),
                        dataFormat: "wav",
                        format: "",
                        rate: 11025,
                        sampleCount: 258,
                        md5ext: "83a9787d4cb6f3b7632b4ddfebf74367.wav",
                    },
                ],
                volume: 100,
            },
            {
                isStage: false,
                name: translator(messages.sprite, { index: 1 }),
                variables: {},
                lists: {},
                broadcasts: {},
                blocks: {},
                currentCostume: 0,
                costumes: [
                    {
                        assetId: "254926ee81bfa82f2db7009a80635061",
                        name: translator(messages.costume, { index: 1 }),
                        bitmapResolution: 1,
                        md5ext: "254926ee81bfa82f2db7009a80635061.svg",
                        dataFormat: "svg",
                        rotationCenterX: 48,
                        rotationCenterY: 50,
                    },
                    {
                        assetId: "de0405b0576ade1282bdfcd198922baa",
                        name: translator(messages.costume, { index: 2 }),
                        bitmapResolution: 1,
                        md5ext: "de0405b0576ade1282bdfcd198922baa.svg",
                        dataFormat: "svg",
                        rotationCenterX: 46,
                        rotationCenterY: 53,
                    },
                    {
                        assetId: "ec6d62f0ff64bb5440ffdc662b6e46fa",
                        name: translator(messages.costume, { index: 3 }),
                        bitmapResolution: 1,
                        md5ext: "ec6d62f0ff64bb5440ffdc662b6e46fa.svg",
                        dataFormat: "svg",
                        rotationCenterX: 46,
                        rotationCenterY: 53,
                    },
                ],
                sounds: [
                    {
                        assetId: "10644c5cc83a9a2dd3ab466deb0eb03d",
                        name: translator(messages.meow),
                        dataFormat: "wav",
                        format: "",
                        rate: 22050,
                        sampleCount: 18688,
                        md5ext: "10644c5cc83a9a2dd3ab466deb0eb03d.wav",
                    },
                ],
                volume: 100,
                visible: true,
                x: 0,
                y: 0,
                size: 100,
                direction: 90,
                draggable: false,
                rotationStyle: "all around",
            },
        ],
        meta: {
            semver: "3.0.0",
            vm: "0.1.0",
            agent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_13_3) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/65.0.3325.181 Safari/537.36", // eslint-disable-line max-len
        },
    };
};

export default projectData;
