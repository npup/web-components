export function defineElement(name: string, Ctor: CustomElementConstructor, token: symbol, label: string) {
    try {
        window.customElements.define(name, class extends Ctor {});
        // success!
        return;
    } catch (ex: unknown) {
        if (ex instanceof DOMException) {
            if (ex.name == "NotSupportedError") {
                const existing = customElements.get(name);
                if (existing) {
                    if (token in existing) {
                        console.warn(
                            `${label}: Some class is already registered as a Custom Element under the name "${name}"`
                        );
                        return;
                    }
                    throw Error(
                        `${label}: Some other class is already registered as a Custom Element under the name "${name}"`
                    );
                }
            } else if (ex.name === "SyntaxError") {
                // invalid name altogether
                throw ex;
            }
        }
        // whatever else happened
        throw ex;
    }
}
