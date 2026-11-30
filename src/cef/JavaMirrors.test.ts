import {createGenerator} from "ts-json-schema-generator";
import {describe, expect, it} from "vitest";

const config = {
    path: "src/cef/JavaMirrors.ts",
    tsconfig: "tsconfig.app.json",
    type: "*", // Or <type-name> if you want to generate schema for that one type only
    skipTypeCheck: true
};

describe("javaMirrors", () => {
    it("matches the expected schema", async () => {
        const schema = createGenerator(config).createSchema("JavaMirrors");
        await expect(JSON.stringify(schema, null, 2)).toMatchFileSnapshot("./java-mirrors.schema.json");
    })
})
