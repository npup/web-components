import { defineElement } from "@/define";
import { CopyButton, token, elementName } from "./component";
export type { CopyButton };

export function defineCopyButton(name = elementName) {
    defineElement(name, CopyButton, token, elementName);
}
