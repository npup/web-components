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

/**
 * A horizontal tape that repeats its content and scrolls it endlessly.
 *
 * The tag content is duplicated as needed and animated from right to left.
 * You can style the `css-scroller` tag itself, and its content as you like.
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

    static #template: HTMLTemplateElement; // instantiated lazily on first constructor call
    #root: ShadowRoot;
    #elementInternals: ElementInternals;

    static #maxWidth = 5000; // px ("should be enough for anyone")
    static #defaultSpeed = 50; // px/second
    static #defaultGap: CSSNumericValue; // instantiated lazily on first constructor call

    #scroll: HTMLDivElement;
    #scrollItemTemplate: HTMLSpanElement;
    #itemsCount: number;
    #itemWidth: number;
    #animation: Animation | undefined;

    static #_initialized = false;
    static #staticInit() {
        if (CssScroller.#_initialized) {
            return;
        }
        CssScroller.#template = parseTemplate(html);
        CssScroller.#defaultGap = CSSNumericValue.parse("1rem");
        CssScroller.#_initialized = true;
    }

    constructor() {
        super();
        CssScroller.#staticInit();
        this.#root = this.attachShadow({ mode: "closed" });
        this.#root.append(document.importNode(CssScroller.#template.content, true));
        const scroll = this.#root.querySelector<HTMLDivElement>(".scroll");
        if (!scroll) {
            throw Error(`${elementName}: Did not find .scroll div element in css-scroller tpl`);
        }
        this.#scroll = scroll;
        this.#itemsCount = 0;
        this.#itemWidth = 0;
        this.#animation = undefined;
        this.#gap = CssScroller.#defaultGap;
        this.#elementInternals = this.attachInternals();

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

        if (this.hasAttribute("gap")) {
            const gapAttr = this.getAttribute("gap")!;
            try {
                this.#gap = CSSNumericValue.parse(gapAttr);
            } catch (ex: unknown) {
                const msg = ex instanceof Error ? ex.message : String(ex);
                console.error(`${elementName}: Error`, msg);
                console.warn(
                    `${elementName}: Invalid gap attribute "${gapAttr}". Falling back to "${CssScroller.#defaultGap.toString()}"`
                );
                this.#gap = CssScroller.#defaultGap;
            }
        }

        // half the gap on each side of every item
        this.#scroll.style.setProperty("--css-scroller--padding-inline", this.#gap.div(2).toString());
        this.#createScrollItemTemplate();

        this.#applyUserPauseAble();

        // create one item, append to container and measure it
        const item = this.#cloneTemplate();
        this.#scroll.append(item);
        const { width: itemWidth } = item.getBoundingClientRect();
        this.#itemWidth = itemWidth;

        // calculate how many we need in total
        this.#itemsCount = Math.ceil(CssScroller.#maxWidth / this.#itemWidth) * 2;

        // add however many more is needed
        let added = 1;
        while (added++ < this.#itemsCount) {
            const span = this.#cloneTemplate();
            this.#scroll.append(span);
        }

        this.#setDuration();
        this.#applySpeed();
    }

    #gap: CSSNumericValue;
    #createScrollItemTemplate() {
        const range = document.createRange();
        range.selectNodeContents(this);
        const part = range.cloneContents();
        this.#scrollItemTemplate.append(part);
    }

    #cloneTemplate() {
        return this.#scrollItemTemplate.cloneNode(true) as HTMLSpanElement;
    }

    // Set the animation duration for one pass (50% of the total width) at the default speed.
    // The actual speed is applied as a playback rate on top of that, see #applySpeed.
    // Note: needs the item count and item width set
    #setDuration() {
        const pixelsToScroll = (this.#itemsCount * this.#itemWidth) / 2;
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
    #applyUserPauseAble() {
        if (this.hasAttribute("user-pauseable")) {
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
        const speed = parseInt(this.getAttribute("speed") ?? "");
        return isNaN(speed) ? CssScroller.#defaultSpeed : speed;
    }
    set speed(speed: number) {
        this.setAttribute("speed", String(speed));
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
        return this.hasAttribute("paused");
    }
    set paused(paused: boolean) {
        this.toggleAttribute("paused", paused);
    }

    /**
     * `user-pauseable` (boolean attribute)
     */
    get userPauseable(): boolean {
        return this.hasAttribute("user-pauseable");
    }
    set userPauseable(userPauseable: boolean) {
        this.toggleAttribute("user-pauseable", userPauseable);
    }

    // attributes ("paused" is handled in CSS only)
    static observedAttributes = ["speed", "user-pauseable"] as const;
    attributeChangedCallback(
        name: ObservedAttributeName,
        _oldValue: string | null | undefined,
        _newValue: string | null | undefined
    ) {
        switch (name) {
            case "speed":
                this.#applySpeed();
                break;
            case "user-pauseable":
                this.#applyUserPauseAble();
                break;
            default:
                break;
        }
    }
}

type ObservedAttributeName = (typeof CssScroller.observedAttributes)[number];

function parseTemplate(source: string): HTMLTemplateElement {
    const outer = document.createElement("template");
    outer.innerHTML = source;
    const inner = outer.content.querySelector("template");
    if (!inner) {
        throw Error(`${elementName}: Did not find <template> in template file`);
    }
    return inner;
}
