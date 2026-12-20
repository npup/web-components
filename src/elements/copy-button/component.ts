import { assertElement, setup } from "@/helpers";

import htmlSource from "./template.html?raw";
import copyIcon from "./icons/copy.svg?raw";
import successIcon from "./icons/success.svg?raw";
import failureIcon from "./icons/failure.svg?raw";

const privateAPIToken = Symbol();

type CopyResult = "success" | "failure";
type ForcedPrefersReducedMotion = "full" | "reduced" | null;
/** @internal */
export function forceReducedMotionPref(el: CopyButton, value: ForcedPrefersReducedMotion) {
    const privateApi = el[privateAPIToken];
    privateApi.forcePrefersReducedMotion(value);
}

// inject svg icons
const html = [
    ["##copy-icon##", copyIcon],
    ["##success-icon##", successIcon],
    ["##failure-icon##", failureIcon],
].reduce((html, [pattern, icon]) => {
    return html.replace(pattern, icon);
}, htmlSource);

declare global {
    interface HTMLElementTagNameMap {
        ["copy-button"]: CopyButton;
    }
}
export const elementName = "copy-button";
const uid = "0629bfbc-da96-4d12-af0c-5dec0dfb5da6"; // must _never_ change

/** @internal */
export const token: symbol = Symbol.for(`${elementName}:${uid}`);

const Attr = {
    FOR: "for",
    NO_HAPTIC: "no-haptic",
    NO_HIGHLIGHT: "no-highlight",
    BUTTON_TITLE: "button-title",
    STATUS_FAILURE: "status-failure",
    STATUS_SUCCESS: "status-success",
} as const;

const Texts = {
    BUTTON_TITLE: { value: "Copy text", attr: Attr.BUTTON_TITLE },
    STATUS_SUCCESS: { value: "Copied!", attr: Attr.STATUS_SUCCESS },
    STATUS_FAILURE: { value: "Copying failed", attr: Attr.STATUS_FAILURE },
} as const;
type TextKey = keyof typeof Texts;

/**
 * A button that can copy some element's text into the clipboard.
 *
 * - Its `for` attribute takes the `ìd` of an element whose text shall be copied
 * - The button renders with its default icon, or, if provided - with slotted content
 *
 * There is both visual (including animations), and haptic feeback.
 *
 * - A highlight effect on the target element can be opted out of with the attribute `no-highlight`
 * - The moving animations respect a user's `prefers-reduced-motion` setting
 * - Haptic feedback can be opted out of with the attribute `no-haptic`
 *
 * Success and failure events are dispatched, for anyone to listen to:
 * ```javascript
 * elem.addEventListener(`copy-button--success`, (e) => {
 *    console.log(e.detail);
 * });
 * elem.addEventListener(`copy-button--failure`, (e) => {
 *    console.log(e.detail);
 * });
 * ```
 *
 *
 *
 * @tag copy-button
 * @attr {string} for - id of element to copy on activating the control
 * @attr {boolean} no-haptic - boolean attribute, whether to disallow a subtle haptic feedback effect on copy attempts
 * @attr {boolean} no-highlight - boolean attribute, whether to disallow a highlight feedback effect on the target element on copy success
 * @attr {string} button-title - override of the title text for the actual copy button. Default is `Copy text`.
 * @attr {string} status-success - override of the status text for successful copying. Default is `Copied!`.
 * @attr {string} status-failure - override of the status text for failed copying. Default is `Copying failed`.
 * @fires copy-button--success - Text was copied. `detail: { target, text }`
 * @fires copy-button--failure - Copying failed. `detail: { target, error }`
 */
export class CopyButton extends HTMLElement {
    /** @internal */
    #forcedPrefersMotionSetting: ForcedPrefersReducedMotion = null;

    /** @internal */
    [privateAPIToken] = {
        forcePrefersReducedMotion: (pref: "full" | "reduced" | null) => {
            this.#forcedPrefersMotionSetting = pref;
            const motionOverrideProp = "motionOverride";
            if (pref == null) {
                delete this.#button.dataset[motionOverrideProp];
            } else {
                this.#button.dataset[motionOverrideProp] = pref;
            }
        },
    };
    /** @internal */
    static [token] = true;

    #root: ShadowRoot;

    /** @internal */
    #getText(key: TextKey): string {
        const { attr, value } = Texts[key];
        return (this.getAttribute(attr) ?? "").trim() || value;
    }

    constructor() {
        super();
        const { root } = setup(this, elementName, html, "closed");
        this.#root = root;

        this.#button = assertElement(HTMLButtonElement, root, "button", elementName);
        this.#main = assertElement(HTMLSpanElement, root, "#main", elementName);
        this.#status = assertElement(HTMLSpanElement, root, "#status", elementName);
        this.#copyIcon = assertElement(HTMLSpanElement, root, "#copy-icon", elementName);
        this.#slot = assertElement(HTMLSlotElement, root, "slot", elementName);
        this.#successIcon = assertElement(HTMLSpanElement, root, "#success-icon", elementName);
        this.#failureIcon = assertElement(HTMLSpanElement, root, "#failure-icon", elementName);

        // listener+handler to hide default icon if slotted content is present
        this.#slot.addEventListener("slotchange", () => {
            const hasContent = this.#slot
                .assignedNodes()
                .some((node) => node.nodeType !== Node.TEXT_NODE || (node.textContent ?? "").trim() !== "");
            this.#copyIcon.hidden = hasContent;
        });
    }
    #slot: HTMLSlotElement;
    #button: HTMLButtonElement;
    #copyIcon: HTMLSpanElement;
    #successIcon: HTMLSpanElement;
    #failureIcon: HTMLSpanElement;
    #main: HTMLSpanElement;
    #status: HTMLSpanElement;

    #handleButtonClick = async (_event: MouseEvent) => {
        await this.#doCopy();
    };

    async #doCopy() {
        if (this.for == null) {
            return;
        }
        const root = this.getRootNode();
        let target: HTMLElement | null = null;
        if (root instanceof Document || root instanceof ShadowRoot) {
            target = root.getElementById(this.for);
        }
        if (!target) {
            const msg = `${elementName}: Failed to copy, no element with id '${this.for}' found`;
            this.#onCopyFailure(Error(msg), null);
            return;
        }

        let text = "";
        switch (true) {
            case target instanceof HTMLInputElement:
            case target instanceof HTMLTextAreaElement:
                text = target.value;
                break;
            default:
                text = target.innerText.trim();
                break;
        }
        try {
            if (window.isSecureContext && navigator.clipboard) {
                await navigator.clipboard.writeText(text);
            } else {
                const textarea = document.createElement("textarea");
                textarea.style = "position: fixed; opacity: 0;";
                textarea.value = text;
                this.#root.append(textarea);
                textarea.select();
                const success = document.execCommand("copy");
                textarea.remove();
                if (success == false) {
                    throw Error("document.execCommand('copy') failed");
                }
            }
            this.#onCopySuccess(text, target);
        } catch (e: unknown) {
            this.#onCopyFailure(e, target);
        }
    }

    #dispatchEventStatusSuccess(target: HTMLElement, text: string) {
        this.dispatchEvent(
            new CustomEvent("copy-button--success", { detail: { target, text }, bubbles: true, composed: true })
        );
    }
    #dispatchEventStatusFailure(target: HTMLElement | null, error: unknown) {
        this.dispatchEvent(
            new CustomEvent("copy-button--failure", { detail: { target, error }, bubbles: true, composed: true })
        );
    }

    #statusMessageTimer: ReturnType<typeof setTimeout> | undefined;
    static #statusMessageDurationMs = 2000;
    #setStatusText(text: string) {
        clearTimeout(this.#statusMessageTimer);
        this.#status.textContent = "";
        this.#statusMessageTimer = setTimeout(() => {
            this.#status.textContent = text;
            this.#statusMessageTimer = setTimeout(() => {
                this.#status.textContent = "";
            }, CopyButton.#statusMessageDurationMs);
        }, 100);
    }

    #onCopySuccess(text: string, target: HTMLElement) {
        this.#showFeedback("success");
        this.#tryHighlightTarget(target);
        this.#tryBzzz("success");
        this.#setStatusText(this.#getText("STATUS_SUCCESS"));
        this.#dispatchEventStatusSuccess(target, text);
    }

    #onCopyFailure(error: unknown, target: HTMLElement | null) {
        console.error(`${elementName}: failed copying text from element '${this.for}'`, error);
        this.#showFeedback("failure");
        this.#tryBzzz("failure");
        this.#setStatusText(this.#getText("STATUS_FAILURE"));
        this.#dispatchEventStatusFailure(target, error);
    }

    static #vibratePatterns = {
        success: 20,
        failure: [30, 60, 30],
    } satisfies Record<string, VibratePattern>;

    #tryBzzz(kind: CopyResult) {
        if (this.hasAttribute(Attr.NO_HAPTIC)) {
            return;
        }
        const { [kind]: signal } = CopyButton.#vibratePatterns;
        navigator.vibrate?.(signal);
    }

    connectedCallback() {
        this.#setButtonTitleFromAttr();
        this.#button.addEventListener("click", this.#handleButtonClick);
    }

    // Stop listening
    disconnectedCallback() {
        this.#button.removeEventListener("click", this.#handleButtonClick);
    }

    static #feedbackAnimations = {
        duration: 1500,
        hold: 0.5, // part of the duration the check stays fully visible
        keyframes: {
            motion: { shown: { opacity: 1, scale: 1 }, hidden: { opacity: 0, scale: 0 } },
            still: { shown: { opacity: 1 }, hidden: { opacity: 0 } },
        },
        shake: [
            { translate: "0" },
            { translate: "-0.2em" },
            { translate: "0.2em" },
            { translate: "-0.2em" },
            { translate: "0.2em" },
            { translate: "-0.2em" },
            { translate: "0.2em" },
            { translate: "0" },
        ],
        targetFlash: [
            { outlineColor: "transparent" },
            { outlineColor: "black" },
            { outlineColor: "white" },
            { outlineColor: "black" },
            { outlineColor: "transparent" },
        ].map((frame) => ({ ...frame, outlineStyle: "solid", outlineWidth: "2px", outlineOffset: "2px" })),
    };

    #isPrefersReducedMotion() {
        switch (this.#forcedPrefersMotionSetting) {
            case null:
                return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            case "full":
                return false;
            case "reduced":
                return true;
        }
    }

    #showFeedback(kind: CopyResult) {
        const icon = kind == "success" ? this.#successIcon : this.#failureIcon;
        const { duration, hold, keyframes } = CopyButton.#feedbackAnimations;
        const prefersReduced = this.#isPrefersReducedMotion();
        const { shown, hidden } = keyframes[prefersReduced ? "still" : "motion"];
        icon.animate([shown, { ...shown, offset: hold, easing: "ease-in" }, hidden], { duration });
        this.#main.animate([hidden, { ...hidden, offset: hold, easing: "ease-out" }, shown], { duration });
        if (kind == "failure" && prefersReduced == false) {
            this.#failureIcon.animate(CopyButton.#feedbackAnimations.shake, {
                duration: duration * hold,
                easing: "ease-in-out",
            });
        }
    }

    #tryHighlightTarget(target: HTMLElement) {
        if (this.hasAttribute(Attr.NO_HIGHLIGHT)) {
            return;
        }
        const { duration, hold } = CopyButton.#feedbackAnimations;
        const tint = "color-mix(in srgb, currentColor 10%, transparent)";
        target.animate([{ backgroundColor: tint }, { backgroundColor: tint, offset: hold, easing: "ease-in" }], {
            duration,
        });
    }

    /**
     * `for`
     */
    get for(): string | null {
        return this.getAttribute(Attr.FOR);
    }
    set for(id: string) {
        this.setAttribute(Attr.FOR, id);
    }

    /** @internal */
    #setButtonTitleFromAttr() {
        this.#button.title = this.#getText("BUTTON_TITLE");
    }

    static observedAttributes = [Attr.BUTTON_TITLE] as const;
    attributeChangedCallback(
        name: ObservedAttributeName,
        _oldValue: string | null | undefined,
        _newValue: string | null | undefined
    ) {
        switch (name) {
            case Attr.BUTTON_TITLE:
                this.#setButtonTitleFromAttr();
                break;
            default:
                break;
        }
    }
}

type ObservedAttributeName = (typeof CopyButton.observedAttributes)[number];
