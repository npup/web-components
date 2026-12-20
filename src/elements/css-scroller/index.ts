import { defineElement } from "../../define";
import { CssScroller, token, elementName } from "./component";
export type { CssScroller };

export function defineCssScroller(name = elementName) {
    defineElement(name, CssScroller, token, elementName);
}
