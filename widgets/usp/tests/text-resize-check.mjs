/* global console, process */
import {execFileSync} from "node:child_process";
import {readFileSync, existsSync} from "node:fs";
import {resolve} from "node:path";

const OUTPUT_DIR = resolve(import.meta.dirname, ".measurements");

function print(rows, title) {
    console.log(`\n${title}`);
    console.table(rows);
}

function compare() {
    const load = label => {
        const path = resolve(OUTPUT_DIR, `${label}.json`);
        if (!existsSync(path)) {
            throw new Error(`Missing measurements: run with --label ${label} first`);
        }
        return JSON.parse(readFileSync(path, "utf8"));
    };

    const before = load("before");
    const after = load("after");

    print(before.map((row, index) => ({
        case: row.case,
        "clipped before": row.clippedPx,
        "clipped after": after[index]?.clippedPx,
        "panel before": row.panelHeight,
        "panel after": after[index]?.panelHeight,
        "under arrow before": row.textUnderArrow,
        "under arrow after": after[index]?.textUnderArrow,
    })), "USP slide height: before vs after");
}

// Keep the report utility, but run measurements through the platform launcher.
const [command, label] = process.argv.slice(2);
if (command === "--compare") {
    compare();
} else {
    const name = command === "--label" ? label : "run";
    if (!name || !/^[a-zA-Z0-9_-]+$/.test(name)) throw new Error("Invalid measurement label");
    execFileSync("./launcher/scripts/widget-test.sh", ["usp"], {
        cwd: resolve(import.meta.dirname, "../../.."),
        env: {...process.env, WIDGET_TEST_SPEC: "**/text-resize.spec.mjs", USP_RESIZE_LABEL: name},
        stdio: "inherit",
    });
}
