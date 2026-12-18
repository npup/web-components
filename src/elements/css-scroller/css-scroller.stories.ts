import type { Meta, StoryContext, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import type { CssScroller } from "./component";

import { defineCssScroller } from "./index";
defineCssScroller();

type Args = Pick<CssScroller, "speed" | "gap" | "paused"> & {
    "user-pauseable": boolean;
    userPauseable?: never;
    content: string;
};

const meta = {
    component: "css-scroller",
    title: "CssScroller",
    render({ content, speed, gap, paused, "user-pauseable": userPauseable }) {
        // gap is only read on connect: a new key makes lit create a new element
        return html`${keyed(
            gap,
            html`<css-scroller speed="${speed}" gap="${gap}" ?paused=${paused} ?user-pauseable=${userPauseable}>
                ${unsafeHTML(content)}
            </css-scroller>`
        )}`;
        // return html`<css-scroller speed="${speed}" gap="${gap}" ?paused=${paused} ?user-pauseable=${userPauseable}>
        //     ${unsafeHTML(content)}
        // </css-scroller>`;
    },
    parameters: {
        docs: {
            source: {
                language: "html",
                transform(_code: string, context: StoryContext) {
                    const container = document.createElement("div");
                    render(context.originalStoryFn(context.args, context), container);
                    return container.innerHTML
                        .replace(/<!--\??(lit\$\d+\$)?-->/g, "")
                        .replace(/\b(paused|user-pauseable)=""/g, "$1")
                        .trim();
                },
            },
        },
    },
    argTypes: {
        content: { control: "text" },
        speed: { control: { type: "range", min: 0, max: 1000, step: 5 } },
        userPauseable: { table: { disable: true } },
        gap: { control: "select", options: ["0", "2px", "1rem", "2em", "25vw", "100vw"] },
    },
    args: {
        content: "Scrolling text, and a button.. <button onclick='alert(`we are the robots`)'>click me</button>...",
        speed: 50,
        gap: "1rem",
        paused: false,
        "user-pauseable": false,
    },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = { args: { gap: "2em" } };

export const Short: Story = { args: { content: "Short text", gap: "50vw" } };

export const WideGap: Story = { args: { content: "Gap is one whole viewport width", gap: "100vw" } };

export const Paused: Story = { args: { paused: true, gap: "2em" } };
