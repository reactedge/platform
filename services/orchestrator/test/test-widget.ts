import {spawnSync} from "node:child_process";
import {join} from "node:path";
import {ReactEdgeRoot} from "@reactedge/filesystem/reactedgeRoot.ts";

export function testWidget(widget: string): boolean {
    const root = ReactEdgeRoot.get();
    const result = spawnSync(join(root, "node_modules/.bin/playwright"), [
        "test", "--config=tests/playwright.stage.config.ts",
    ], {
        cwd: root,
        stdio: "inherit",
        env: {...process.env, WIDGET_UNDER_TEST: widget},
    });
    if (result.error) throw result.error;
    return result.status === 0;
}
