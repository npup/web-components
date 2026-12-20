import type { StorybookConfig } from "@storybook/web-components-vite";

const config: StorybookConfig = {
    core: {
        allowedHosts: ["0.0.0.0"],
    },
    stories: ["../src/elements/**/storybook/docs.mdx", "../src/elements/**/storybook/stories.@(js|jsx|mjs|ts|tsx)"],
    addons: ["@storybook/addon-vitest", "@storybook/addon-a11y", "@storybook/addon-docs", "@storybook/addon-themes"],
    framework: "@storybook/web-components-vite",
    features: {
        docgenServer: true,
    },
};
export default config;
