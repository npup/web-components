import { defineElement } from "../../define";
import { CssScroller, token } from "./component";
export type { CssScroller };

export function defineCssScroller(name = "css-scroller") {
    defineElement(name, CssScroller, token, "css-scroller");
}
