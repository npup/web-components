/// <reference types="vitest/config" />
import { defineConfig } from "vite-plus";
import pluginRaw from "./scripts/plugin-raw";
import path from "node:path";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "vite-plus/test/browser-playwright";

export default defineConfig({
    resolve: {
        tsconfigPaths: true,
    },

    build: {
        outDir: "dist-demo",
        emptyOutDir: true,
    },
    server: {
        port: 3001,
        strictPort: true,
    },
    staged: {
        "*": "vp check --fix",
    },
    fmt: {
        semi: true,
        tabWidth: 4,
        useTabs: false,
        printWidth: 120,
        arrowParens: "always",
        insertFinalNewline: true,
        singleQuote: false,
        trailingComma: "es5",
        ignorePatterns: ["custom-elements.json", "CHANGELOG.md", "package-lock.json", ".storybook/storybook.lock"],
    },
    lint: {
        jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
        rules: { "vite-plus/prefer-vite-plus-imports": "error" },
        options: { typeAware: true, typeCheck: true },
    },
    pack: {
        entry: {
            index: "src/main.ts",
            "css-scroller": "src/elements/css-scroller/index.ts",
            "copy-button": "src/elements/copy-button/index.ts",
        },
        platform: "browser",
        dts: true,
        plugins: [pluginRaw()],
    },
    test: {
        projects: [
            {
                extends: true,
                plugins: [
                    // The plugin will run tests for the stories defined in your Storybook config
                    // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
                    storybookTest({ configDir: path.join(import.meta.dirname, ".storybook") }),
                ],
                test: {
                    name: "storybook",
                    browser: {
                        enabled: true,
                        headless: true,
                        provider: playwright({}),
                        instances: [{ browser: "chromium" }],
                    },
                },
            },
        ],
    },
});
