import {realpathSync} from "node:fs";
import console from "node:console";
import {readFile, writeFile} from "node:fs/promises";
import {createRequire} from "node:module";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import process from "node:process";

/** @param {string} path */
const url = path => pathToFileURL(resolve(path)).href;

/** Metadata widgets can render a single non-executable JSON-LD document. */
function isStructuredData(html) {
    const match = html.trim().match(/^<script type="application\/ld\+json">([^<]+)<\/script>$/);
    if (!match) return false;
    try {
        const data = JSON.parse(match[1]);
        return data?.["@context"] === "https://schema.org" &&
            typeof data["@type"] === "string" && data["@type"].trim().length > 0;
    } catch {
        return false;
    }
}

/**
 * @param {string} entry
 * @param {() => unknown} produce
 */
async function render(entry, produce) {
    try {
        const html = await produce();
        if (typeof html !== "string") throw new Error("expected an HTML string");
        if (isStructuredData(html)) return html;
        const visible = html.replace(/<!--.*?-->|<(script|style|noscript)\b[^>]*>.*?<\/\1>/gis, "");
        if (!visible.replace(/<[^>]*>|&nbsp;/gi, "").trim() && !/<(?:img|svg|video)\b/i.test(visible)) {
            throw new Error("no visible content");
        }
        return html;
    } catch (error) {
        throw new Error(`${entry}: ${error instanceof Error ? error.message : String(error)}`, {cause: error});
    }
}

/**
 * @param {() => unknown} platformRenderer
 * @param {() => unknown} previewRenderer
 */
export async function compareSSR(platformRenderer, previewRenderer) {
    const platform = await render("renderHtml", platformRenderer);
    const preview = await render("WidgetComponent", previewRenderer);
    if (platform.trim() !== preview.trim()) {
        throw new Error("renderHtml and WidgetComponent returned different HTML");
    }
    return platform;
}

async function main() {
    const json = await readFile("public/default.json", "utf8");
    const platformRenderer = async () => {
        const {renderHtml} = await import(url("src/bootstrap/ssr/render.tsx"));
        return renderHtml(JSON.parse(json));
    };
    const previewRenderer = async () => {
        const require = createRequire(resolve("package.json"));
        const {createElement} = require("react");
        const {renderToString} = require("react-dom/server");
        const {WidgetComponent} = await import(url("dist/npm/ssr.js"));
        return renderToString(createElement(WidgetComponent, {contract: JSON.parse(json)}));
    };
    const platform = await compareSSR(platformRenderer, previewRenderer);
    console.log("SSR passed: renderHtml and WidgetComponent match");
    if (process.env.usage_html === "true") {
        await writeFile("dist/ssr-preview.html", platform);
        console.log(`Saved ${resolve("dist/ssr-preview.html")}`);
    }
}

if (process.argv[1] && url(realpathSync(process.argv[1])) === import.meta.url) {
    main().catch(error => {
        console.error(`SSR failed: ${error.message}`);
        process.exitCode = 1;
    });
}
