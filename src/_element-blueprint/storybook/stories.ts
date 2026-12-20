import type { Meta, StoryContext, StoryObj } from "@storybook/web-components-vite";
import { render } from "lit";
import { html, unsafeStatic } from "lit/static-html.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { type BlueprintElement, elementName } from "../component";

import { defineBlueprintElement } from "../index";
defineBlueprintElement();

const tag = unsafeStatic(elementName);

type Args = BlueprintElement & {
    content: string; // the children in the markup
};

const meta = {
    component: "blueprint-element",
    title: "BlueprintElement",
    render({ content }) {
        return html`<${tag} some="prop" other="prop2"> ${unsafeHTML(content)} </${tag}>`;
    },
    parameters: {
        docs: {
            source: {
                language: "html",
                transform(_code: string, context: StoryContext) {
                    const container = document.createElement("div");
                    render(context.originalStoryFn(context.args, context), container);
                    return container.innerHTML.replace(/<!--\??(lit\$\d+\$)?-->/g, "").trim();
                },
            },
        },
    },
    argTypes: {
        content: { control: "text" },
    },
    args: {
        content: "Example content",
    },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = { args: {} };
