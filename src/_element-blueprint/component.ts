//import { setup } from "@/helpers";

//import html from "./template.html?raw";

declare global {
    interface HTMLElementTagNameMap {
        ["__element-name__"]: BlueprintElement;
    }
}
export const elementName = "__element-name__";
const uid = "__uuidv4__"; // must _never_ change

/** @internal */
export const token: symbol = Symbol.for(`${elementName}:${uid}`);

export class BlueprintElement extends HTMLElement {
    /** @internal */
    static [token] = true;

    //#root: ShadowRoot;
    //#elementInternals: ElementInternals;

    constructor() {
        super();
        //const { root, elementInternals } = setup(this, elementName, html, "closed");
        //this.#root = root;
        //this.#elementInternals = elementInternals;
    }

    async connectedCallback() {
        await this.#setup();
    }

    async #setup() {}

    static observedAttributes = [] as const;
    attributeChangedCallback(
        name: ObservedAttributeName,
        _oldValue: string | null | undefined,
        _newValue: string | null | undefined
    ) {
        console.log("changed", name, "to", _newValue);
        switch (name) {
            // case "speed":
            //     this.#applySpeed();
            //     break;
            default:
                break;
        }
    }
}

type ObservedAttributeName = (typeof BlueprintElement.observedAttributes)[number];
