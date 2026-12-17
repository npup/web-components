import { moduleName } from "./constants";
import { CssScroller, token } from "./elements/css-scroller/";
export type { CssScroller };

export function define(name?: string) {
    name ??= moduleName;
    try {
        window.customElements.define(name, class extends CssScroller {});
        return;
    } catch (ex: unknown) {
        if (ex instanceof DOMException) {
            if (ex.name == "NotSupportedError") {
                const existing = customElements.get(name);
                if (existing) {
                    if (token in existing) {
                        console.warn(
                            `${moduleName}: A CssScroller class is already registered as a Custom Element under the name "${name}"`
                        );
                        return;
                    }
                    throw Error(
                        `${moduleName}: Some other class is already registered as a Custom Element under the name "${name}"`
                    );
                }
            } else if (ex.name === "SyntaxError") {
                // invalid name
                throw ex;
            }
        }
        // whatever else happened
        throw ex;
    }
}
