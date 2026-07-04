import serialService from "../serial";

export interface DeviceNode {
    name: string;
    path: string;
    type: "file" | "folder";
    children?: DeviceNode[];
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class DeviceFileSystemService {
    async list(): Promise<DeviceNode[]> {
        if (!serialService.isConnected()) {
            throw new Error("Device not connected");
        }

        return new Promise(async (resolve, reject) => {
            let buffer = "";

            const unsubscribe = serialService.onOutput((text: string) => {
                buffer += text;

                const match = buffer.match(/JSON_FILES:(\[.*\])/s);

                if (match) {
                    (async () => {
                        try {
                            const tree = JSON.parse(match[1]);

                            unsubscribe();

                            // Exit raw REPL
                            await serialService.sendCtrl("\x02");
                            await sleep(300);
                            await serialService.sendCtrl("\x03");
                            await sleep(200);

                            resolve(tree);
                        } catch (error) {
                            unsubscribe();
                            reject(error);
                        }
                    })();
                }
            });

            try {
                await serialService.executeInRawRepl(`
import os, json

items = []

for name in os.listdir():
    node = {"name": name, "path": name}

    try:
        os.listdir(name)
        node["type"] = "folder"
        node["children"] = []
    except:
        node["type"] = "file"

    items.append(node)

print("JSON_FILES:" + json.dumps(items))
`);
            } catch (error) {
                unsubscribe();
                reject(error);
            }
        });
    }
    async listFolder(path: string): Promise<DeviceNode[]> {
        if (!serialService.isConnected()) {
            throw new Error("Device not connected");
        }

        return new Promise(async (resolve, reject) => {
            let buffer = "";

            const unsubscribe = serialService.onOutput((text: string) => {
                buffer += text;

                const match = buffer.match(/JSON_FILES:(\[.*\])/s);

                if (match) {
                    (async () => {
                        try {
                            const tree = JSON.parse(match[1]);

                            unsubscribe();

                            // Exit raw REPL
                            await serialService.sendCtrl("\x02");
                            await sleep(300);
                            await serialService.sendCtrl("\x03");
                            await sleep(200);

                            resolve(tree);
                        } catch (error) {
                            unsubscribe();
                            reject(error);
                        }
                    })();
                }
            });

            try {
                await serialService.executeInRawRepl(`
import os, json

items = []

for name in os.listdir("${path}"):
    full_path = "${path}/" + name
    node = {"name": name, "path": full_path}

    try:
        os.listdir(full_path)
        node["type"] = "folder"
        node["children"] = []
    except:
        node["type"] = "file"

    items.append(node)

print("JSON_FILES:" + json.dumps(items))
`);
            } catch (error) {
                unsubscribe();
                reject(error);
            }
        });
    }

    async readFile(path: string): Promise<string> {
        if (!serialService.isConnected()) {
            throw new Error("Device not connected");
        }

        return new Promise(async (resolve, reject) => {
            let buffer = "";

            const unsubscribe = serialService.onOutput((text: string) => {
                buffer += text;

                const match = buffer.match(/JSON_FILE:(\{[\s\S]*?\})/);

                if (match) {
                    try {
                        const fileData = JSON.parse(match[1]);

                        unsubscribe();

                        resolve(fileData.content);
                    } catch (error) {
                        unsubscribe();
                        reject(error);
                    }
                }
            });

            try {
                await serialService.sendCtrl("\x03");
                await sleep(200);

                await serialService.sendCommand(`
import json
print("JSON_FILE:" + json.dumps({
    "name":"${path}",
    "content":open("${path}").read()
}))
`);
            } catch (error) {
                unsubscribe();
                reject(error);
            }
        });
    }

    async writeFile(path: string, content: string): Promise<boolean> {
        if (!serialService.isConnected()) {
            throw new Error("Device not connected");
        }

        try {
            await serialService.sendCtrl("\x03");
            await sleep(500);

            await serialService.sendCtrl("\x01");
            await sleep(200);

            const port = serialService.getPort();

            if (!port?.writable) {
                throw new Error("Serial port not writable");
            }

            const writer = port.writable.getWriter();

            await writer.write(
                new TextEncoder().encode(`f=open('${path}','wb')\nw=f.write\n`),
            );

            const encoder = new TextEncoder();
            const data = encoder.encode(content);

            const chunkSize = 48;

            for (let i = 0; i < data.length; i += chunkSize) {
                const chunk = data.slice(i, i + chunkSize);

                const cmd = `w(bytes(${JSON.stringify(Array.from(chunk))}))\n`;

                await writer.write(new TextEncoder().encode(cmd));
            }

            await writer.write(
                new TextEncoder().encode("f.close()\ndel f,w\n\x04"),
            );

            writer.releaseLock();

            await serialService.sendCtrl("\x02");
            await sleep(300);

            return true;
        } catch (error) {
            console.error(error);
            return false;
        }
    }

    async delete(path: string): Promise<boolean> {
        if (!serialService.isConnected()) {
            throw new Error("Device not connected");
        }

        try {
            await serialService.sendCtrl("\x03");
            await sleep(200);

            await serialService.sendCommand(`
import os

try:
    os.remove("${path}")
except:
    try:
        os.rmdir("${path}")
    except as e:
        print(e)
`);

            return true;
        } catch (error) {
            console.error(error);
            return false;
        }
    }

    async mkdir(path: string): Promise<boolean> {
        if (!serialService.isConnected()) {
            throw new Error("Device not connected");
        }

        try {
            await serialService.sendCtrl("\x03");
            await sleep(200);

            await serialService.sendCommand(`
import os
os.mkdir("${path}")
`);

            return true;
        } catch (error) {
            console.error(error);
            return false;
        }
    }

    async rename(oldPath: string, newPath: string): Promise<boolean> {
        if (!serialService.isConnected()) {
            throw new Error("Device not connected");
        }

        try {
            await serialService.sendCtrl("\x03");
            await sleep(200);

            await serialService.sendCommand(`
import os
os.rename("${oldPath}", "${newPath}")
`);

            return true;
        } catch (error) {
            console.error(error);
            return false;
        }
    }
}
