import {sendCefQuery} from "../cef/cef.ts";

export async function getDirectory(root: FileSystemDirectoryHandle, path: string): Promise<FileSystemDirectoryHandle> {
    let directory = root;
    for (const part of path ? path.split("/") : []) {
        directory = await directory.getDirectoryHandle(part);
    }
    return directory;
}

export async function writeFile(handle: FileSystemFileHandle, data: FileSystemWriteChunkType): Promise<void> {
    if ("path" in handle) {
        const bytes = await chunkToBytes(data);
        await sendCefQuery({
            type: "file",
            action: "write",
            path: handle.path as string,
            bytes: Array.from(bytes)
        })
        return;
    }
    const writable = await handle.createWritable();
    try {
        await writable.write(data);
        await writable.close();
    } catch (error) {
        await writable.abort().catch(() => {});
        throw error;
    }
}

async function chunkToBytes(data: FileSystemWriteChunkType): Promise<Uint8Array> {
    if (typeof data === "string") return new TextEncoder().encode(data);
    if (data instanceof Blob) return new Uint8Array(await data.arrayBuffer());
    if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    if (data instanceof ArrayBuffer) return new Uint8Array(data);

    // WriteParams ({ type: "write" | "seek" | "truncate", ... })
    if (data.type === "write" && data.data != null) return chunkToBytes(data.data);
    throw new Error(`Can't convert a "${data.type}" write to bytes`);
}

export function isNotFoundError(error: unknown): boolean {
    return error instanceof DOMException && error.name === "NotFoundError";
}

interface DirectoryFile {
    handle: FileSystemFileHandle;
    path: string[];
}

export async function collectFiles(
    directory: FileSystemDirectoryHandle,
    extension: string,
    directories?: string[],
    parentPath: string[] = [],
): Promise<DirectoryFile[]> {
    const result: DirectoryFile[] = [];

    for await (const entry of directory.values()) {
        const path = [...parentPath, entry.name];

        if (entry.kind === "directory") {
            directories?.push(path.join("/"));
            result.push(...await collectFiles(entry, extension, directories, path));
        } else if (entry.name.endsWith(extension)) {
            result.push({ handle: entry, path });
        }
    }

    if (parentPath.length === 0) {
        result.sort((a, b) => a.path.join("/").localeCompare(b.path.join("/")));
    }

    return result;
}

