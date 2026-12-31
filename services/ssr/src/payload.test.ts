import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { buildRenderPayload } from "./payload";

test("SSR resolves public widget contracts without a store directory", async t => {
    const original = process.env.REACTEDGE_ROOT;
    const root = await mkdtemp(join(tmpdir(), "reactedge-ssr-"));
    t.after(async () => {
        if (original === undefined) delete process.env.REACTEDGE_ROOT;
        else process.env.REACTEDGE_ROOT = original;
        await rm(root, { recursive: true, force: true });
    });
    process.env.REACTEDGE_ROOT = root;
    const widget = "example";
    const dir = join(root, "widgets", widget, "public");
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, "default.json"), '{"id":1}');
    await writeFile(join(dir, "fr.json"), '{"id":2}');
    assert.deepEqual((await buildRenderPayload({ widget })).contract, { id: 1 });
    assert.deepEqual((await buildRenderPayload({ widget, contractFile: "fr.json" })).contract, { id: 2 });
    const contract = { id: 3 };
    assert.equal((await buildRenderPayload({ widget, contract })).contract, contract);
    await assert.rejects(buildRenderPayload({ widget, contractFile: "../package.json" }), /Invalid/);
    await assert.rejects(buildRenderPayload({ widget: "..", contract }), /Invalid/);
});
