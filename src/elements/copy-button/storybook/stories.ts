import type { Meta, StoryContext, StoryObj } from "@storybook/web-components-vite";
import { action } from "storybook/actions";
import { render } from "lit";
import { ref } from "lit/directives/ref.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { html, unsafeStatic } from "lit/static-html.js";
import { CopyButton, elementName, forceReducedMotionPref } from "../component";

import { defineCopyButton } from "../index";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
defineCopyButton();

const tag = unsafeStatic(elementName);

type Args = Pick<CopyButton, "for"> & {
    "no-haptic": boolean;
    "no-highlight": boolean;
    "button-title"?: string;
    "status-success"?: string;
    "status-failure"?: string;
    forceMotionPref: null | "full" | "reduced";
    customContent: string;
};

const meta = {
    component: "copy-button",
    title: "CopyButton",
    render(args) {
        const {
            for: forId,
            "no-haptic": noHaptic,
            "no-highlight": noHighlight,
            "button-title": buttonTitle,
            "status-success": statusSuccess,
            "status-failure": statusFailure,
            forceMotionPref,
            customContent,
        } = args;
        return html`
            <${tag}
                for="${forId}"
                ?no-haptic=${noHaptic}
                ?no-highlight=${noHighlight}
                button-title=${ifDefined(buttonTitle)}
                status-success=${ifDefined(statusSuccess)}
                status-failure=${ifDefined(statusFailure)}
                @copy-button--success=${storybookLogEvent}
                @copy-button--failure=${storybookLogEvent}
                ${ref((el) => {
                    if (el instanceof CopyButton) {
                        forceReducedMotionPref(el, forceMotionPref ?? null);
                    }
                })}
                >${unsafeHTML(customContent ?? "")}</${tag}
            >
        `;
    },
    parameters: {
        actions: {
            disable: false,
        },
        controls: { expanded: true }, // shows a Description column in the Controls tab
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
        forceMotionPref: {
            description: "Only in Storybook! Overrides the browser's current prefers-reduce-motion setting",
            control: {
                type: "inline-radio",
                labels: { null: "OS setting", full: "Full motion", reduced: "Reduced motion" },
            },
            options: [null, "full", "reduced"],
        },
        "button-title": {
            control: {
                type: "select",
                labels: { undefined: "Default", "Kopiera text": "Swedish", "Copier le texte": "French" },
            },
            options: [undefined, "Kopiera text", "Copier le texte"],
        },
        "status-success": {
            control: {
                type: "select",
                labels: { undefined: "Default", "Kopierat!": "Swedish", "Copié!": "French" },
            },
            options: [undefined, "Kopierat!", "Copié!"],
        },
        "status-failure": {
            control: {
                type: "select",
                labels: { undefined: "Default", "Kopiering misslyckades": "Swedish", "La copie a échoué": "French" },
            },
            options: [undefined, "Kopiering misslyckades", "La copie a échoué"],
        },
    },
    args: {
        forceMotionPref: "full",
        "no-haptic": false,
        "no-highlight": false,
    },
    decorators: [
        (story, { parameters }) => {
            return html`<div>
                <p>Copy text from some container</p>
                ${story()}
                <div style="display: flex; margin-block: 1rem;">
                    <fieldset style="flex: 1;">
                        <legend>id: ${parameters.ids[0]}</legend>
                        <div id="${parameters.ids[0]}">
                            <h2>Foo</h2>
                            <p>
                                Lorem, ipsum dolor sit amet consectetur adipisicing elit. Sed veniam quae voluptates
                                eius? Quia odit sed minus laborum facilis voluptatibus, nihil adipisci nisi veritatis
                                expedita dolorem. Recusandae culpa sit inventore!
                            </p>
                        </div>
                    </fieldset>
                    <fieldset style="flex: 1;">
                        <legend>id: ${parameters.ids[1]}</legend>
                        <div id="${parameters.ids[1]}">
                            <h2>Bar</h2>
                            <p>
                                Lorem ipsum dolor sit amet consectetur adipisicing elit. Iste quod, ratione optio
                                aliquam praesentium modi natus molestias temporibus totam eveniet. Placeat commodi
                                veniam odit ex quae ad earum, architecto illum.
                            </p>
                            <p>So, there!</p>
                        </div>
                    </fieldset>
                </div>
            </div>`;
        },
    ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {
    args: { for: "default-1" },
    parameters: {
        ids: ["default-1", "default-2"],
    },
};

export const DefaultAndFailing: Story = {
    args: { for: "__non-present-id__" },
    parameters: {
        ids: ["defaultfail-1", "defaultfail-2"],
    },
};

export const CustomContent: Story = {
    args: {
        for: "custom-1",
        customContent: "<span style='outline: 1px dashed green;'><b>Custom</b>&nbsp;content</span>",
    },
    parameters: {
        ids: ["custom-1", "custom-2"],
    },
};

export const NoHaptic: Story = {
    args: { for: "nohaptic-2", "no-haptic": true },
    parameters: {
        ids: ["nohaptic-1", "nohaptic-2"],
    },
};

export const NoHapticAndFailing: Story = {
    args: { for: "__non-present-id__", "no-haptic": true },
    parameters: {
        ids: ["nohapticfail-1", "nohapticfail-2"],
    },
};

function storybookLogEvent(e: Event) {
    const { error, ...rest } = (e as CustomEvent).detail ?? {};
    action(e.type)({
        type: e.type,
        detail: { ...rest, ...(error instanceof Error && { error: { name: error.name, message: error.message } }) },
    });
}
