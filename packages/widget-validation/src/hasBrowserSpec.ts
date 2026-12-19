import {readdirSync, statSync} from "node:fs";
import {resolve} from "node:path";

export function hasBrowserSpec(widgetRoot: string) {
    const directory = resolve(widgetRoot, "tests");
    if (!statSync(directory, {throwIfNoEntry: false})?.isDirectory()) return false;
    return readdirSync(directory, {recursive: true, withFileTypes: true})
        .some(entry => entry.isFile() && entry.name.endsWith(".spec.ts"));
}
