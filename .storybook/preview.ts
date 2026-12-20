import { definePreview } from "@storybook/web-components-vite";
import type { Decorator, StoryContext } from "@storybook/web-components-vite";
import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import addonThemes, { withThemeByDataAttribute } from "@storybook/addon-themes";
import "./global.css";

export default definePreview({
    addons: [addonA11y(), addonDocs(), addonThemes()],
    decorators: [
        withThemeByDataAttribute({
            defaultTheme: "theme-1",
            attributeName: "data-theme",
            themes: {
                none: "",
                "theme-1": "theme-1",
                "theme-2": "theme-2",
                "theme-3": "theme-3",
            },
        }),
        withComponentName,
    ],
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

// marks <html> with data-attr with the current story's component, for theme scoping
function withComponentName(story: Parameters<Decorator>[0], context: StoryContext) {
    const root = document.documentElement;
    if (typeof context.component === "string") {
        root.dataset.componentScope = context.component;
    } else {
        delete root.dataset.componentScope;
    }
    return story();
}
