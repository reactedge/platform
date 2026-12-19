import {compareUseCases} from "../../tests/capability-reporter.ts";
import {hasBrowserSpec} from "../../packages/widget-validation/src/hasBrowserSpec.ts";
import assert from "node:assert/strict";
import {spawn, spawnSync} from "node:child_process";
import {once} from "node:events";
import {cpSync, existsSync, readFileSync, readdirSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync} from "node:fs";
import {createServer} from "node:http";
import {tmpdir} from "node:os";
import {join, resolve} from "node:path";
import test, {type TestContext} from "node:test";

const platform = resolve(import.meta.dirname, "../..");

test("local tests accept exactly one installed widget", () => {
    for (const args of [[], ["all"], ["../usp"], ["usp", "websitequote"]]) {
        const result = spawnSync("bash", ["launcher/scripts/widget-test.sh", ...args], {cwd: platform});
        assert.equal(result.status, 1);
        assert.match(result.stderr.toString(), /Usage/);
    }
});

function fixture(t: TestContext) {
    const root = mkdtempSync(join(tmpdir(), "reactedge-tests-"));
    t.after(() => rmSync(root, {recursive: true, force: true}));
    for (const path of ["node_modules", "packages"]) symlinkSync(join(platform, path), join(root, path));
    for (const path of ["tsconfig.json", "tests/capability-reporter.ts", "launcher/scripts/widgets-test.sh", "tests/playwright.stage.config.ts",
        "services/orchestrator/package.json", "services/orchestrator/tsconfig.json", "services/orchestrator/test.ts",
        "services/orchestrator/test", "services/orchestrator/build", "services/orchestrator/deployment"]) {
        cpSync(join(platform, path), join(root, path), {recursive: true});
    }
    mkdirSync(join(root, "workspace/demo"), {recursive: true});
    writeFileSync(join(root, "workspace/demo/registry.json"), JSON.stringify({
        first: {contract: "default.json"}, second: {contract: "default.json"},
    }));
    return root;
}

async function run(root: string) {
    const child = spawn("bash", ["launcher/scripts/widgets-test.sh", "first", "second"], {
        cwd: root,
        env: {...process.env, REACTEDGE_ROOT: root, STORE_CODE: "demo", SITEURL: "https://stale.invalid", PWDEBUG: "0"},
    });
    let log = "";
    child.stdout.on("data", data => log += data);
    child.stderr.on("data", data => log += data);
    const [status] = await once(child, "close");
    return {status, log};
}

test("deployed tests use the store URL, run both suites and propagate failures", async t => {
    const root = fixture(t);
    const server = createServer((_req, res) => res.end("demo store")).listen(0, "127.0.0.1");
    t.after(() => { server.close(); });
    await once(server, "listening");
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    const site = "http://127.0.0.1:" + address.port;
    const target = join(root, "services/orchestrator/.env.demo");
    writeFileSync(target, "STORE_CODE=demo\nSITEURL=" + site);
    for (const widget of ["first", "second"]) {
        const dir = join(root, "widgets", widget, "tests");
        mkdirSync(dir, {recursive: true});
        writeFileSync(join(dir, "../capability.json"), JSON.stringify({useCases: [`check ${widget}`]}));
        writeFileSync(join(dir, "page.spec.ts"), `
            import {test, expect} from "@playwright/test";
            test("check ${widget}", async ({page}) => {
                await page.goto("/");
                expect(page.url()).toBe("${site}/");
                await expect(page.locator("body")).toContainText("demo store");
            });
        `);
    }
    const success = await run(root);
    assert.equal(success.status, 0, success.log);
    assert.match(success.log, /check first/);
    assert.match(success.log, /check second/);
    writeFileSync(join(root, "widgets/first/capability.json"), JSON.stringify({useCases: ["missing behaviour"]}));
    const drift = await run(root);
    assert.notEqual(drift.status, 0);
    assert.match(drift.log, /Missing test: missing behaviour/);
    assert.match(drift.log, /Undeclared test: check first/);
    assert.match(drift.log, /Widget tests failed: first/);
    assert.match(drift.log, /check second/);
    writeFileSync(join(root, "widgets/first/capability.json"), JSON.stringify({useCases: ["check first"]}));
    writeFileSync(join(root, "widgets/first/tests/page.spec.ts"), 'throw new Error("fixture failure");');
    const failure = await run(root);
    assert.notEqual(failure.status, 0);
    assert.match(failure.log, /Widget tests failed: first/);
    assert.match(failure.log, /check second/);
    writeFileSync(target, "STORE_CODE=demo");
    const missing = await run(root);
    assert.notEqual(missing.status, 0);
    assert.match(missing.log, /Missing or invalid SITEURL/);
});

test("each installed widget owns browser specs and leaves orchestration to the platform", () => {
    const widgets = join(platform, "widgets");
    for (const widget of readdirSync(widgets)) {
        const directory = join(widgets, widget);
        const manifest = join(directory, "package.json");
        if (!existsSync(manifest)) continue;
        assert.ok(hasBrowserSpec(directory), `${widget} needs at least one Playwright spec in tests/`);
        const {scripts} = JSON.parse(readFileSync(manifest, "utf8"));
        assert.doesNotMatch(JSON.stringify(scripts ?? {}), /\bplaywright\s+test\b/, widget);
        assert.equal(readdirSync(directory).some(file => /^playwright.*\.config\./.test(file)), false, widget);
    }
});

test("capabilities require a unique single-line use case for each independent test title", () => {
    assert.deepEqual(compareUseCases(["A", "B"], ["B", "A"]), []);
    for (const invalid of [null, [], "A", [1], [" "], [" A"], ["A\nB"], ["A", "A"]]) {
        assert.ok(compareUseCases(invalid, ["A"]).length);
    }
    assert.deepEqual(compareUseCases(["A"], ["A", "A"]), ["Duplicate test title: A"]);
    assert.deepEqual(compareUseCases(["A"], ["a"]), ["Missing test: A", "Undeclared test: a"]);
});
