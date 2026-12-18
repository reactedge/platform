import console from "node:console";
import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";

const [widget, ...extra] = process.argv.slice(2);
if (!/^[a-z0-9][a-z0-9-]*$/.test(widget ?? "") || extra.length) {
    throw new Error("Usage: mise run widget-publish -- <widget>");
}
const cwd = resolve(import.meta.dirname, "../../widgets", widget);
const registry = "--registry=https://registry.npmjs.org/";
const read = file => JSON.parse(readFileSync(resolve(cwd, file), "utf8"));
const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
const npm = (...args) => execFileSync("npm", args, { cwd, stdio: "inherit" });

function checkRelease() {
    const source = read("package.json");
    if (source.name !== "widget-" + widget || !source.private ||
        !/^\d+\.\d+\.\d+$/.test(source.version)) {
        throw new Error("Expected a private widget workspace with a stable x.y.z version");
    }
    if (git("rev-parse", "--show-toplevel") !== realpathSync(cwd) || git("status", "--porcelain")) {
        throw new Error("Use a clean, independent widget checkout");
    }
    const tag = "v" + source.version;
    if (!git("tag", "--points-at", "HEAD").split("\n").includes(tag)) {
        throw new Error("Check out " + tag + " before publishing");
    }
    return source.version;
}

const version = checkRelease();
const name = "@reactedge/" + widget;
npm("whoami", registry);
npm("run", "test:package");
const pkg = read("dist/npm/package.json");
if (pkg.name !== name || pkg.version !== version || pkg.private ||
    pkg.publishConfig?.access !== "public" || checkRelease() !== version) {
    throw new Error("Generated package does not match the tagged public release");
}
npm("publish", "./dist/npm", "--access", "public", registry);
console.log("Publish succeeded. Checking the exact version on npm...");
npm("view", name + "@" + version, "version", registry, "--prefer-online");
