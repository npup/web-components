import { assertElement, setup } from "@/helpers";
import html from "./template.html?raw";

declare global {
    interface HTMLElementTagNameMap {
        "css-scroller": CssScroller;
    }
}
export const elementName = "css-scroller";

const uid = "156fe75c-7b57-4290-b8b4-66dcc4af5ac6"; // must _never_ change
/** @internal */
export const token: symbol = Symbol.for(`CssScroller:${uid}`);

const Attr = {
    GAP: "gap",
    SPEED: "speed",
    PAUSED: "paused",
    USER_PAUSEABLE: "user-pauseable",
} as const;

/**
 * A horizontal tape that repeats its content and scrolls it endlessly.
 *
 * The tag content is duplicated as needed and animated from right to left.
 *
 * ### Styling
 *
 * The `css-scroller` tag itself can be styled as any element.
 *
 * Its content is rendered as copies inside the component's shadow root, so page CSS
 * selectors (like `css-scroller button`) do not reach it. What does reach it:
 *
 * - Inline styles in the content (`style="..."`), which are copied along
 * - [Inherited](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Inheritance) properties
 *   set on `css-scroller` or its ancestors, like `color`, `font-*`, `line-height`, `letter-spacing`,
 *   `text-transform`, `text-shadow` and `white-space`
 * - Custom properties (`--my-color`), so theme variables can be used in inline styles via `var(--my-color)`
 *
 * Non-inherited properties like `background`, `border` and `padding` apply to the `css-scroller` box only.
 *
 * There are attributes for `speed`, `paused`, `user-pausable` and `gap`, which
 * are also reflected as read/write props (except `gap`, which is not writeable).
 *
 * @tag css-scroller
 * @attr {number} speed - Scroll speed in px/second. Default is 50 - 0 and means not moving.
 * @attr {string} gap - Space between repeats, as a CSS length (% unit is weird though). Default is `1rem`.
 * @attr {boolean} paused - Pauses the scrolling. Attribute present means `true`, whatever its value is.
 * @attr {boolean} user-pauseable - Whether the scrolling shall be pauseable by a user hovering or focusing the scroller element. Attribute present means `true`, whatever its value is.
 */
export class CssScroller extends HTMLElement {
    /** @internal */
    static [token] = true;

    #elementInternals: ElementInternals;

    static #maxWidth = 5000; // px ("should be enough for anyone")
    static #defaultSpeed = 50; // px/second
    static #defaultGap = CSS.rem(1);

    #scroll: HTMLDivElement;
    #scrollItemTemplate: HTMLSpanElement;
    #animation: Animation | undefined = undefined;

    constructor() {
        super();
        const { root, elementInternals } = setup(this, elementName, html, "closed");
        this.#scroll = assertElement(HTMLDivElement, root, ".scroll", elementName);
        this.#elementInternals = elementInternals;

        this.#setupAria();

        const itemTemplate = document.createElement("span");
        itemTemplate.classList.add("item");
        this.#scrollItemTemplate = itemTemplate;
    }

    #setupAria() {
        this.#elementInternals.role = "marquee";
        this.#elementInternals.ariaLabel = "Scrolling message";
    }

    async connectedCallback() {
        await this.#setup();
    }

    // Runs on every connect (the element may have been moved), so it always starts from scratch.
    async #setup() {
        await document.fonts.ready;
        // removed again while waiting: the next connect runs setup anew
        if (!this.isConnected) {
            return;
        }

        // start clean: drop items, item template content, gap and animation from an earlier connect
        this.#scroll.replaceChildren();
        this.#scrollItemTemplate.replaceChildren();
        this.#gap = CssScroller.#defaultGap;
        this.#animation = undefined;

        const gapAttr = this.getAttribute(Attr.GAP);
        if (gapAttr != null) {
            try {
                this.#gap = CSSNumericValue.parse(gapAttr);
            } catch (ex: unknown) {
                console.warn(
                    `${elementName}: Invalid gap attribute "${gapAttr}". Falling back to "${CssScroller.#defaultGap.toString()}"`,
                    ex
                );
            }
        }

        // half the gap on each side of every item
        this.#scroll.style.setProperty("--css-scroller--padding-inline", this.#gap.div(2).toString());
        this.#createScrollItemTemplate();

        this.#applyUserPauseable();

        // create one item, append to container and measure it
        const item = this.#cloneTemplate();
        this.#scroll.append(item);
        const { width: itemWidth } = item.getBoundingClientRect();

        // calculate how many we need in total
        const itemsCount = Math.ceil(CssScroller.#maxWidth / itemWidth) * 2;

        // add however many more is needed
        let added = 1;
        while (added++ < itemsCount) {
            const span = this.#cloneTemplate();
            this.#scroll.append(span);
        }

        this.#setDuration({ itemsCount, itemWidth });
        this.#applySpeed();
    }

    #gap: CSSNumericValue = CssScroller.#defaultGap;
    #createScrollItemTemplate() {
        const range = document.createRange();
        range.selectNodeContents(this);
        const part = range.cloneContents();
        // strip bad (or not useful) elements
        const elementsToStrip = part.querySelectorAll("style, link, script");
        elementsToStrip.forEach((el) => el.remove());
        this.#scrollItemTemplate.append(part);
    }

    #cloneTemplate() {
        return this.#scrollItemTemplate.cloneNode(true) as HTMLSpanElement;
    }

    // Set the animation duration for one pass (50% of the total width) at the default speed.
    // The actual speed is applied as a playback rate on top of that, see #applySpeed.
    #setDuration(data: { itemsCount: number; itemWidth: number }) {
        const { itemsCount, itemWidth } = data;
        const pixelsToScroll = (itemsCount * itemWidth) / 2;
        const scrollSeconds = pixelsToScroll / CssScroller.#defaultSpeed;
        this.#scroll.style.setProperty("--css-scroller--duration", `${scrollSeconds}s`);
        this.#animation = this.#scroll
            .getAnimations()
            .find((animation) => animation instanceof CSSAnimation && animation.animationName === "scroller");
    }

    // Apply the current speed as a playback rate, keeping the current position (no jump).
    // Does nothing before #setup has created the animation.
    #applySpeed() {
        this.#animation?.updatePlaybackRate(Math.max(0, this.speed) / CssScroller.#defaultSpeed);
    }
    #didSetTabIdx = false;
    #applyUserPauseable() {
        if (this.hasAttribute(Attr.USER_PAUSEABLE)) {
            if (!this.hasAttribute("tabindex")) {
                this.setAttribute("tabindex", "0");
                this.#didSetTabIdx = true;
            }
        } else {
            if (this.#didSetTabIdx && this.getAttribute("tabindex") == "0") {
                this.removeAttribute("tabindex");
                this.#didSetTabIdx = false;
            }
        }
    }

    /**
     * `speed`
     */
    get speed(): number {
        const speed = parseInt(this.getAttribute(Attr.SPEED) ?? "");
        return isNaN(speed) ? CssScroller.#defaultSpeed : speed;
    }
    set speed(speed: number) {
        this.setAttribute(Attr.SPEED, String(speed));
    }

    /**
     * `gap`
     */
    get gap(): string {
        return this.#gap.toString();
    }

    /**
     * `paused` (boolean attribute)
     */
    get paused(): boolean {
        return this.hasAttribute(Attr.PAUSED);
    }
    set paused(paused: boolean) {
        this.toggleAttribute(Attr.PAUSED, paused);
    }

    /**
     * `user-pauseable` (boolean attribute)
     */
    get userPauseable(): boolean {
        return this.hasAttribute(Attr.USER_PAUSEABLE);
    }
    set userPauseable(userPauseable: boolean) {
        this.toggleAttribute(Attr.USER_PAUSEABLE, userPauseable);
    }

    // attributes ("paused" is handled in CSS only)
    static observedAttributes = [Attr.SPEED, Attr.USER_PAUSEABLE] as const;
    attributeChangedCallback(
        name: ObservedAttributeName,
        _oldValue: string | null | undefined,
        _newValue: string | null | undefined
    ) {
        switch (name) {
            case Attr.SPEED:
                this.#applySpeed();
                break;
            case Attr.USER_PAUSEABLE:
                this.#applyUserPauseable();
                break;
            default:
                break;
        }
    }
}

type ObservedAttributeName = (typeof CssScroller.observedAttributes)[number];
