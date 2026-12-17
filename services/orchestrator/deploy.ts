import {execFileSync} from "node:child_process";
import {ReactEdgeRoot} from "@reactedge/filesystem/reactedgeRoot.ts";
import {BuildPaths} from "./build/paths.ts";
import {closeSsrQueue} from "./ssr-worker/queue.ts";
import {RegistryRebuilder} from "./build/rebuild-registry.ts";
import {Report} from "./deployment/report.ts";
import {loadBuildRegistry} from "./deployment/build-registry.ts";
import {TargetSelector} from "./build/target-selection.ts";
import {WidgetSelector} from "./build/widget-selection.ts";
import {loadConfig} from "./deployment/config.ts";

const target = await new TargetSelector().select()
loadConfig(target);

const report = new Report();

const registry =
    loadBuildRegistry();

report.info(
    'Registry loaded',
    {
        "widgets & instances": Object.keys(registry).length
    }
);

const widgets = await new WidgetSelector(registry).select()
try {
    execFileSync("bash", ["launcher/scripts/build-shared-react.sh", "--runtime-only"], {
        cwd: ReactEdgeRoot.get(),
        stdio: "inherit",
        env: { ...process.env, REACTEDGE_RELEASE_SOURCE: new BuildPaths().getReleaseSource() },
    });
    await new RegistryRebuilder(registry, report).rebuild(widgets);
} finally {
    await closeSsrQueue();
}
