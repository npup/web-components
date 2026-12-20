import sharedCss from "./shared.css?raw";

// attaches shadow root + internals and returns them
// parses template (lazily) and appens to shadow root
// adopts the shared stylesheet (lazily created)
export function setup(instance: HTMLElement, elementName: string, html: string, mode: ShadowRootMode) {
    const shadowRoot = instance.attachShadow({ mode });
    shadowRoot.adoptedStyleSheets = [ensureSharedSheet()];
    const ctor = instance.constructor as CustomElementConstructor;
    const template = ensureTemplate(elementName, html, ctor);
    shadowRoot.append(document.importNode(template.content, true));
    // internals
    const elementInternals = instance.attachInternals(); // empty for now
    return { root: shadowRoot, elementInternals };
}

// one stylesheet shared by all components, lazily created
let sharedSheet: CSSStyleSheet | undefined;

function ensureSharedSheet(): CSSStyleSheet {
    if (!sharedSheet) {
        sharedSheet = new CSSStyleSheet();
        sharedSheet.replaceSync(sharedCss);
    }
    return sharedSheet;
}

// map of templates, lazily populated
const templates = new WeakMap<CustomElementConstructor, HTMLTemplateElement>();

// local helper, populates `templates` and returns root+internals
function ensureTemplate(elementName: string, source: string, ctor: CustomElementConstructor): HTMLTemplateElement {
    const existing = templates.get(ctor);
    if (existing) {
        return existing;
    }
    const outer = document.createElement("template");
    outer.innerHTML = source;
    const template = outer.content.querySelector("template");
    if (!template) {
        throw Error(`${elementName}: Did not find <template> in template source`);
    }
    templates.set(ctor, template);
    return template;
}

type ElemCtor<T> = new () => T;
export function assertElement<T extends Element>(
    elemType: ElemCtor<T>,
    root: ParentNode,
    selector: string,
    source?: string
): T {
    const sourceString = source ? `${source}: ` : "";
    const node = root.querySelector(selector);
    if (node == null) {
        throw Error(`${sourceString}Element not found for selector '${selector}'`);
    }
    if (!(node instanceof elemType)) {
        throw Error(
            `${sourceString}Node found was not of the expected type. Expected: ${elemType.name}, actual: ${node.constructor.name}`
        );
    }
    return node;
}
