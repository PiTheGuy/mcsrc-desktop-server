import type {UnpickConfig} from "../unpick/UnpickDefinitions.ts";

export type DownloadQueryResult = {
    jar: string;
    mappings: string;
}

export type SerializedProject = {
    path: string;
    unpickPath?: string;
    unpick?: UnpickConfig;
    runtimeLibraries?: SerializedRuntimeLibrary[];
    version: string;
    files: SerializedMappingFile[];
}

export type SerializedRuntimeLibrary = {
    name: string;
    url: string;
}

export type SerializedMappingFile = {
    path: string;
    content: ArrayBuffer;
}

export type DirectoryContents = DirectoryEntry[];

export type DirectoryEntry = {
    path: string;
    kind: "file" | "directory";
}