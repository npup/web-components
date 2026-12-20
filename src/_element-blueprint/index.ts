import { defineElement } from "@/define";
import { BlueprintElement, token, elementName } from "./component";
export type { BlueprintElement };

export function defineBlueprintElement(name = elementName) {
    defineElement(name, BlueprintElement, token, elementName);
}
