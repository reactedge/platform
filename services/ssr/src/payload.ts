import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ReactEdgeRoot } from "@reactedge/filesystem/reactedgeRoot";

interface RenderRequest {
    widget: string;
    widgetId?: string;
    contract?: unknown;
    contractFile?: string;
    runtimeConfig?: unknown;
    ssrContext?: unknown;
}

async function fetchContract(widget: string, file = "default.json"): Promise<unknown> {
    if (typeof file !== "string" || !/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.json$/.test(file)) {
        throw new Error("Invalid widget contract filename");
    }
    const path = join(ReactEdgeRoot.get(), "widgets", widget, "public", file);
    return JSON.parse(await readFile(path, "utf8"));
}

export async function buildRenderPayload(body: RenderRequest) {
    const { widget, widgetId, contract, contractFile, runtimeConfig } = body;
    if (typeof widget !== "string" || !/^[a-zA-Z0-9_-]+$/.test(widget)) {
        throw new Error("Invalid widget name");
    }

    return {
        widget,
        widgetId,
        contract: contract ?? await fetchContract(widget, contractFile),
        contractFile,
        runtimeConfig
    };
}
