import {spawnSync} from "node:child_process";
import {join} from "node:path";
import {ReactEdgeRoot} from "@reactedge/filesystem/reactedgeRoot.ts";

export function testWidget(widget: string, siteUrl: string): boolean {
    const root = ReactEdgeRoot.get();
    process.stdout.write(`Testing ${widget} on ${siteUrl}\n`);
    const result = spawnSync(join(root, "node_modules/.bin/playwright"), [
        "test", "--config=tests/playwright.stage.config.ts",
    ], {
        cwd: root,
        stdio: "inherit",
        env: {...process.env, SITEURL: siteUrl, WIDGET_UNDER_TEST: widget},
    });
    if (result.error) throw result.error;
    return result.status === 0;
}
