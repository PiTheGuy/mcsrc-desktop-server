import type {DecompileResult} from "../workers/decompile/types.ts";
import type {JavadocDirectorySource} from "../javadoc/JavadocStorage.ts";

export type JavaMirrors = {
    DecompileResult: DecompileResult;
    JavadocDirectorySource: JavadocDirectorySource;
}