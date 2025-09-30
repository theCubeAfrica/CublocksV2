import projectData from "./project-data";
import { TranslatorFunction } from "../../gui-config";

/* eslint-disable import/no-unresolved */
import popWav from "!arraybuffer-loader!./83a9787d4cb6f3b7632b4ddfebf74367.wav?";
import ScreechWav from "!arraybuffer-loader!./10644c5cc83a9a2dd3ab466deb0eb03d.wav?";
import backdrop from "!raw-loader!./f3eb165d6f3fd23370f97079f2e631bf.svg?";
import costume1 from "!raw-loader!./254926ee81bfa82f2db7009a80635061.svg?";
import costume2 from "!raw-loader!./de0405b0576ade1282bdfcd198922baa.svg?";
import costume3 from "!raw-loader!./ec6d62f0ff64bb5440ffdc662b6e46fa.svg?";
/* eslint-enable import/no-unresolved */

declare function require(path: "fastestsmallesttextencoderdecoder"): {
    TextEncoder: typeof TextEncoder;
};

const defaultProject = (translator?: TranslatorFunction) => {
    let _TextEncoder: typeof TextEncoder;
    if (typeof TextEncoder === "undefined") {
        _TextEncoder = require("fastestsmallesttextencoderdecoder").TextEncoder;
    } else {
        _TextEncoder = TextEncoder;
    }
    const encoder = new _TextEncoder();

    const projectJson = projectData(translator);
    return [
        {
            // TODO: This is weird - the ids are annotated by scratch-storage to be strigns, but
            //       this one is an int. May have implications on checking with `!` and in conditions,
            //       so leaving it as is for now.
            id: 0,
            assetType: "Project",
            dataFormat: "JSON",
            data: JSON.stringify(projectJson),
        },
        {
            id: "83a9787d4cb6f3b7632b4ddfebf74367",
            assetType: "Sound",
            dataFormat: "WAV",
            data: new Uint8Array(popWav),
        },
        {
            id: "10644c5cc83a9a2dd3ab466deb0eb03d",
            assetType: "Sound",
            dataFormat: "WAV",
            data: new Uint8Array(ScreechWav),
        },
        {
            id: "f3eb165d6f3fd23370f97079f2e631bf",
            assetType: "ImageVector",
            dataFormat: "SVG",
            data: encoder.encode(backdrop),
        },
        {
            id: "254926ee81bfa82f2db7009a80635061",
            assetType: "ImageVector",
            dataFormat: "SVG",
            data: encoder.encode(costume1),
        },
        {
            id: "de0405b0576ade1282bdfcd198922baa",
            assetType: "ImageVector",
            dataFormat: "SVG",
            data: encoder.encode(costume2),
        },
        {
            id: "ec6d62f0ff64bb5440ffdc662b6e46fa",
            assetType: "ImageVector",
            dataFormat: "SVG",
            data: encoder.encode(costume3),
        },
    ];
};

export default defaultProject;
