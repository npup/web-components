import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const rawSuffix = "?raw";

export default function () {
    return {
        name: "raw",

        resolveId(source: string, importer: string | undefined) {
            if (!source.endsWith(rawSuffix) || !importer) {
                return null;
            }
            const file = source.slice(0, -rawSuffix.length);
            return resolve(dirname(importer), file) + rawSuffix;
        },

        async load(this: { addWatchFile(id: string): void }, id: string) {
            if (!id.endsWith(rawSuffix)) {
                return null;
            }
            const file = id.slice(0, -rawSuffix.length);
            this.addWatchFile(file);
            const contents = await readFile(file, "utf8");
            return `export default ${JSON.stringify(contents)};`;
        },
    };
}
