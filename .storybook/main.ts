import type { StorybookConfig } from "@storybook/web-components-vite";

const config: StorybookConfig = {
    core: {
        allowedHosts: ["0.0.0.0"],
    },
    stories: ["../src/elements/**/*.docs.mdx", "../src/elements/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
    addons: ["@storybook/addon-vitest", "@storybook/addon-a11y", "@storybook/addon-docs"],
    framework: "@storybook/web-components-vite",
    features: {
        docgenServer: true,
    },
};
export default config;
