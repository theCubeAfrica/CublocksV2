import serialService from "../serial";

export interface DeviceNode {
    name: string;
    path: string;
    type: "file" | "folder";
    children?: DeviceNode[];
}

export class DeviceFileSystemService {
    async list(): Promise<DeviceNode[]> {
        if (!serialService.isConnected()) {
            throw new Error("Device not connected");
        }

        return serialService.executeJsonScript(`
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

print("__JSON_START__")
print(json.dumps(items))
print("__JSON_END__")
`);
    }

    async listFolder(path: string): Promise<DeviceNode[]> {
        if (!serialService.isConnected()) {
            throw new Error("Device not connected");
        }

        return serialService.executeJsonScript(`
import os, json

items = []

for name in os.listdir("${path}"):
    full_path = "${path}/" + name

    node = {
        "name": name,
        "path": full_path
    }

    try:
        os.listdir(full_path)
        node["type"] = "folder"
        node["children"] = []
    except:
        node["type"] = "file"

    items.append(node)

print("__JSON_START__")
print(json.dumps(items))
print("__JSON_END__")
`);
    }

    async readFile(path: string): Promise<string> {
        if (!serialService.isConnected()) {
            throw new Error("Device not connected");
        }

        const result = await serialService.executeJsonScript(`
import json

content = open("${path}").read()

print("__JSON_START__")
print(json.dumps({"content": content}))
print("__JSON_END__")
`);

        return result.content;
    }

    async writeFile(path: string, content: string): Promise<boolean> {
        if (!serialService.isConnected()) {
            throw new Error("Device not connected");
        }

        try {
            await serialService.sendCtrl("\x03");
            await new Promise((r) => setTimeout(r, 500));

            await serialService.sendCtrl("\x01");
            await new Promise((r) => setTimeout(r, 200));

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

            return true;
        } catch (error) {
            console.error(error);
            return false;
        }
    }

    async createFile(path: string): Promise<boolean> {
        if (!serialService.isConnected()) {
            throw new Error("Device not connected");
        }

        const result = await serialService.executeJsonScript(`
import json

success = False

try:
    f = open("${path}", "w")
    f.close()
    success = True
except:
    success = False

print("__JSON_START__")
print(json.dumps({"success": success}))
print("__JSON_END__")
`);

        return result.success;
    }

    async delete(path: string): Promise<boolean> {
        if (!serialService.isConnected()) {
            throw new Error("Device not connected");
        }

        const result = await serialService.executeJsonScript(`
import os, json

def delete_recursive(path):
    try:
        os.remove(path)
        return True
    except:
        pass

    try:
        items = os.listdir(path)

        for item in items:
            child = path + "/" + item
            delete_recursive(child)

        os.rmdir(path)
        return True
    except:
        return False

success = delete_recursive("${path}")

print("__JSON_START__")
print(json.dumps({"success": success}))
print("__JSON_END__")
`);

        return result.success;
    }

    async mkdir(path: string): Promise<boolean> {
        if (!serialService.isConnected()) {
            throw new Error("Device not connected");
        }

        const result = await serialService.executeJsonScript(`
import os, json

success = False

try:
    os.mkdir("${path}")
    success = True
except:
    success = False

print("__JSON_START__")
print(json.dumps({"success": success}))
print("__JSON_END__")
`);

        return result.success;
    }

    async rename(oldPath: string, newPath: string): Promise<boolean> {
        if (!serialService.isConnected()) {
            throw new Error("Device not connected");
        }

        const result = await serialService.executeJsonScript(`
import os, json

success = False

try:
    os.rename("${oldPath}", "${newPath}")
    success = True
except:
    success = False

print("__JSON_START__")
print(json.dumps({"success": success}))
print("__JSON_END__")
`);

        return result.success;
    }
}

export default new DeviceFileSystemService();
