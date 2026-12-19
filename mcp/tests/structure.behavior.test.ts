import test from "node:test";
import assert from "node:assert/strict";
import {
    cp,
    mkdtemp,
    mkdir,
    readFile,
    rm,
    unlink,
    writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { McpServer } from "@modelcontextprotocol/server";

import { registerValidateStructureTool } from "../tools/validateStructure";

type ToolHandler = (input: Record<string, unknown>) => Promise<unknown>;

type ToolRegistration = {
    name: string;
    handler: ToolHandler;
};

class RecordingServer {
    readonly tools = new Map<string, ToolRegistration>();

    registerTool(
        name: string,
        _config: unknown,
        handler: ToolHandler,
    ): void {
        this.tools.set(name, { name, handler });
    }

    asMcpServer(): McpServer {
        return this as unknown as McpServer;
    }
}

function textPayload(result: unknown): Record<string, unknown> {
    assert.ok(result && typeof result === "object");

    const content = (result as {
        content?: Array<{ type?: string; text?: string }>;
    }).content;

    assert.ok(Array.isArray(content));
    assert.equal(content.length, 1);
    assert.equal(content[0]?.type, "text");
    assert.equal(typeof content[0]?.text, "string");

    return JSON.parse(content[0]!.text!);
}

async function withTemporaryReactEdgeRoot<T>(
    callback: (root: string) => Promise<T>,
): Promise<T> {
    const root = await mkdtemp(join(tmpdir(), "reactedge-mcp-structure-"));
    const originalRoot = process.env.REACTEDGE_ROOT;

    try {
        process.env.REACTEDGE_ROOT = root;

        await mkdir(resolve(root, "packages"), { recursive: true });
        await mkdir(resolve(root, "widgets"), { recursive: true });

        await cp(
            resolve(process.cwd(), "packages/widget-template"),
            resolve(root, "packages/widget-template"),
            { recursive: true },
        );

        return await callback(root);
    } finally {
        if (originalRoot === undefined) {
            delete process.env.REACTEDGE_ROOT;
        } else {
            process.env.REACTEDGE_ROOT = originalRoot;
        }

        await rm(root, { recursive: true, force: true });
    }
}

async function createWidgetFixture(
    root: string,
    variant: "standard" | "runtime" | "runtime-shadow",
    widget: string,
): Promise<string> {
    const widgetRoot = resolve(root, "widgets", widget);

    await cp(
        resolve(root, "packages/widget-template", variant),
        widgetRoot,
        { recursive: true },
    );

    return widgetRoot;
}

async function validate(widget: string): Promise<Record<string, unknown>> {
    const server = new RecordingServer();
    registerValidateStructureTool(server.asMcpServer());

    const tool = server.tools.get("validate_structure");
    assert.ok(tool);

    return textPayload(await tool.handler({ widget }));
}

for (const variant of ["standard", "runtime", "runtime-shadow"] as const) {
    test(`validate_structure accepts an untouched ${variant} widget`, async () => {
        await withTemporaryReactEdgeRoot(async root => {
            const widget = `fixture-${variant}`;
            await createWidgetFixture(root, variant, widget);

            const result = await validate(widget);

            assert.equal(result.widget, widget);
            assert.equal(result.variant, variant);
            assert.equal(result.valid, true);
            assert.deepEqual(result.missing, []);
            assert.deepEqual(result.canonicalMissing, []);
            assert.deepEqual(result.modified, []);
        });
    });
}

test("validate_structure flags a modified canonical shared file", async () => {
    await withTemporaryReactEdgeRoot(async root => {
        const widget = "fixture-standard-modified";
        const widgetRoot = await createWidgetFixture(root, "standard", widget);
        const file = resolve(widgetRoot, "vite.config.ts");

        const current = await readFile(file, "utf8");
        await writeFile(file, `${current}\n// deliberate test mutation\n`, "utf8");

        const result = await validate(widget);

        assert.equal(result.valid, false);
        assert.ok(Array.isArray(result.modified));
        assert.ok((result.modified as string[]).includes("vite.config.ts"));
    });
});

test("validate_structure flags a missing canonical shared file", async () => {
    await withTemporaryReactEdgeRoot(async root => {
        const widget = "fixture-standard-missing-shared";
        const widgetRoot = await createWidgetFixture(root, "standard", widget);

        await unlink(resolve(widgetRoot, "src/bootstrap/view/Widget.tsx"));

        const result = await validate(widget);

        assert.equal(result.valid, false);
        assert.ok(Array.isArray(result.missing));
        assert.ok((result.missing as string[]).includes("src/bootstrap/view/Widget.tsx"));
    });
});

test("validate_structure flags a missing standard-specific required file", async () => {
    await withTemporaryReactEdgeRoot(async root => {
        const widget = "fixture-standard-missing-required";
        const widgetRoot = await createWidgetFixture(root, "standard", widget);

        await unlink(resolve(widgetRoot, "src/bootstrap/ssr/render.tsx"));

        const result = await validate(widget);

        assert.equal(result.valid, false);
        assert.ok(Array.isArray(result.missing));
        assert.ok((result.missing as string[]).includes("src/bootstrap/ssr/render.tsx"));
    });
});

test("validate_structure flags a missing runtime-specific schema", async () => {
    await withTemporaryReactEdgeRoot(async root => {
        const widget = "fixture-runtime-missing-schema";
        const widgetRoot = await createWidgetFixture(root, "runtime", widget);

        await unlink(resolve(widgetRoot, "src/bootstrap/config/ConfigSchemaRuntime.ts"));

        const result = await validate(widget);

        assert.equal(result.valid, false);
        assert.ok(Array.isArray(result.missing));
        assert.ok((result.missing as string[]).includes("src/bootstrap/config/ConfigSchemaRuntime.ts"));
    });
});

test("validate_structure rejects legacy API files and entrypoints folders", async () => {
    await withTemporaryReactEdgeRoot(async root => {
        const widget = "fixture-standard-legacy-paths";
        const widgetRoot = await createWidgetFixture(root, "standard", widget);

        await writeFile(resolve(widgetRoot, "api/index.ts"), "export {};\n");
        await mkdir(resolve(widgetRoot, "src/entrypoints"), { recursive: true });

        const result = await validate(widget);

        assert.equal(result.valid, false);
        assert.deepEqual(result.unexpected, ["api/index.ts", "src/entrypoints/"]);
    });
});

for (const variant of ["runtime", "runtime-shadow"] as const) {
    test(`validate_structure accepts ${variant} before runtime configuration is generated`, async () => {
        await withTemporaryReactEdgeRoot(async root => {
            const widget = `fixture-${variant}-without-runtime`;
            const widgetRoot = await createWidgetFixture(root, variant, widget);

            await rm(resolve(widgetRoot, "public/reactedge-runtime.json"), { force: true });

            const result = await validate(widget);
            assert.equal(result.valid, true);
            assert.deepEqual(result.missing, []);
            assert.deepEqual(result.canonicalMissing, []);
            assert.deepEqual(result.modified, []);
        });
    });

    test(`validate_structure accepts ${variant} with locally generated runtime configuration`, async () => {
        await withTemporaryReactEdgeRoot(async root => {
            const widget = `fixture-${variant}-custom-runtime`;
            const widgetRoot = await createWidgetFixture(root, variant, widget);

            await mkdir(resolve(widgetRoot, "public"), { recursive: true });
            await writeFile(
                resolve(widgetRoot, "public/reactedge-runtime.json"),
                JSON.stringify({ integrations: { golfcoursesApi: { api: "http://localhost:4181" } } }),
                "utf8",
            );

            const result = await validate(widget);
            assert.equal(result.valid, true);
            assert.deepEqual(result.missing, []);
            assert.deepEqual(result.canonicalMissing, []);
            assert.deepEqual(result.modified, []);
        });
    });
}

test("validate_structure currently rejects a widget when its API entrypoint no longer identifies a variant", async () => {
    await withTemporaryReactEdgeRoot(async root => {
        const widget = "fixture-shadow-missing-entrypoint";
        const widgetRoot = await createWidgetFixture(root, "runtime-shadow", widget);

        await unlink(resolve(widgetRoot, "api/runtime-shadow-widget.tsx"));

        await assert.rejects(
            () => validate(widget),
            /Widget contains no recognised API entrypoint/,
        );
    });
});

test("validate_structure accepts package preview entries and checks declaration filenames", async () => {
    await withTemporaryReactEdgeRoot(async root => {
        const widget = "fixture-standard-package";
        const widgetRoot = await createWidgetFixture(root, "standard", widget);
        await mkdir(resolve(widgetRoot, "api/types"));
        for (const file of ["ssr.tsx", "types/index.d.ts", "types/ssr.d.ts"]) {
            await writeFile(resolve(widgetRoot, "api", file), "export {};\n");
        }
        assert.equal((await validate(widget)).valid, true);
        await writeFile(resolve(widgetRoot, "api/types/index.ts"), "export {};\n");
        assert.deepEqual((await validate(widget)).unexpected, ["api/types/index.ts"]);
    });
});

test("validate_structure requires a Playwright spec in the widget tests directory", async () => {
    await withTemporaryReactEdgeRoot(async root => {
        const widget = "fixture-browser-specs";
        const directory = resolve(await createWidgetFixture(root, "standard", widget), "tests");
        await rm(directory, {recursive: true});
        assert.deepEqual((await validate(widget)).missing, ["tests/**/*.spec.ts"]);
        await mkdir(resolve(directory, "browser"), {recursive: true});
        await writeFile(resolve(directory, "pricing.test.ts"), "");
        assert.equal((await validate(widget)).valid, false);
        await writeFile(resolve(directory, "browser/checkout.spec.ts"), "import {test} from '@playwright/test';");
        assert.equal((await validate(widget)).valid, true);
    });
});

test("validate_structure recognises optional shadow preview pairs", async () => {
    await withTemporaryReactEdgeRoot(async root => {
        const widget = "fixture-shadow-preview";
        const api = resolve(await createWidgetFixture(root, "runtime-shadow", widget), "api");
        await mkdir(resolve(api, "types"));
        await writeFile(resolve(api, "ssr.tsx"), "export {};");
        assert.equal((await validate(widget)).valid, false);
        await writeFile(resolve(api, "types/ssr.d.ts"), "export {};");
        assert.equal((await validate(widget)).valid, true);
    });
});
