import { readFile } from "node:fs/promises";
import { WIDGET_ID } from "../config/Config.ts";
import { parseRuntimeConfig } from "../config/ConfigSchemaRuntime.ts";

export async function loadRuntime() {
    const raw = await readFile(`./widgets/${WIDGET_ID}/public/reactedge-runtime.json`, "utf8");
    return parseRuntimeConfig(JSON.parse(raw));
}

export async function buildBootstrap() {
    return {};
}
