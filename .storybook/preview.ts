import { definePreview } from "@storybook/web-components-vite";
import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";

import { defineCssScroller } from "../src/main";
defineCssScroller();

export default definePreview({
    addons: [addonA11y(), addonDocs()],
    parameters: {
        actions: { disable: true },
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i,
            },
        },
    },
});
