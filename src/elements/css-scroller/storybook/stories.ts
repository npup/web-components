import type { Meta, StoryContext, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import type { CssScroller } from "../component";
import "./theme-1.css";

import { defineCssScroller } from "../index";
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
        content: `Scrolling text, and an svg icon... <svg style="vertical-align: middle; width: 1.5em" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 24 21" shape-rendering="geometricPrecision" text-rendering="geometricPrecision">
    <path d="M0,21L0,20L2,20L2,19L4,19L4,12L10,12L10,14L12,14L12,19L14,19L14,20L16,20L16,21L10,21L10,15L8,15L8,14L6,14L6,21L0,21Z" fill="rgb(17,17,17)" stroke="none" stroke-width="0"/>
    <path d="M2,11L2,7L4,7L4,1L8,1L8,3L10,3L10,6L8,6L8,8L10,8L10,9L12,9L12,10L14,10L14,11L10,11L10,12L4,12L4,11L2,11Z" fill="rgb(238,238,119)" stroke="none" stroke-width="0"/>
    <path d="M2,5L2,1L4,1L4,0L8,0L8,1L6,1L6,2L4,2L4,5L2,5Z" fill="rgb(17,17,17)" stroke="none" stroke-width="0"/>
    <rect width="2" height="1" rx="0" ry="0" transform="matrix(1 0 0 1 8 2)" fill="rgb(17,17,17)" stroke="none" stroke-width="0"/>
    <rect width="2" height="1" rx="0" ry="0" transform="matrix(1 0 0 1 6 3)" fill="rgb(17,17,17)" stroke="none" stroke-width="0"/>
    <path d="M4,11L4,10L6,10L6,9L8,9L8,11L4,11Z" fill="rgb(17,17,17)" stroke="none" stroke-width="0"/>
    <rect width="2" height="2" rx="0" ry="0" transform="matrix(1 0 0 1 14 9)" fill="rgb(17,17,17)" stroke="none" stroke-width="0"/>
</svg>`,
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
