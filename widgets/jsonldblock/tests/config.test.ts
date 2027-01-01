import assert from "node:assert/strict";
import { test } from "node:test";
import { readPreviewConfig, readWidgetConfig } from "../src/bootstrap/config/Config.ts";
import contract from "../public/default.json" with { type: "json" };
import organization from "../public/organization.json" with { type: "json" };
import homepage from "../public/page-home.json" with { type: "json" };
import contact from "../public/page-contact.json" with { type: "json" };
import runtime from "../examples/reactedge-runtime.json" with { type: "json" };

test("Only the editor requires a runtime API URL", () => {
    const preview = readPreviewConfig(contract);
    assert.ok(Object.isFrozen(preview));
    assert.ok(!("integrations" in preview));
    const editor = readWidgetConfig(contract, runtime);
    assert.ok(Object.isFrozen(editor));
    assert.deepEqual(editor.integrations, runtime.integrations);
    for (const api of [undefined, "invalid", "file:///tmp", "https://user:pass@example.org"]) {
        assert.throws(() => readWidgetConfig(contract, { integrations: { cmsblockApi: { api } } }));
    }
    assert.throws(() => readWidgetConfig(contract, undefined));
});

test("Preview and editor reject mismatched fields, HTML, duplicate keys and invalid declarations", () => {
    const { data } = contract;
    const { fields } = data.structured;
    const name = fields[0]!;
    const invalid = [
        { data },
        { ...contract, data: { ...data, siteUrl: "https://example.org/page" } },
        ...[fields.slice(1), [...fields, name], [{ ...name, type: "html" }, ...fields.slice(1)]]
            .map(fields => ({ ...contract, data: { ...data, structured: { ...data.structured, fields } } })),
    ];
    for (const value of invalid) {
        assert.throws(() => readPreviewConfig(value));
        assert.throws(() => readWidgetConfig(value, runtime));
    }
});

test("The website name alone is sufficient", () => {
    const value = structuredClone(contract);
    const block = value.data.structured;
    block.fields = block.fields.slice(0, 1);
    Object.assign(block, { initialContent: { name: "  Example  " } });
    assert.deepEqual(readPreviewConfig(value).data.structured.initialContent, { name: "Example" });
});

test("Organisation fields accept a blank logo and reject invalid URLs or email addresses", () => {
    assert.equal(readWidgetConfig(organization, runtime).data.structured.templateId, "organization");
    for (const invalid of [{ url: "not a URL" }, { logo: "javascript:alert(1)" }, { email: "not-email" }]) {
        const contract = structuredClone(organization);
        Object.assign(contract.data.structured.initialContent, invalid);
        assert.throws(() => readPreviewConfig(contract));
        assert.throws(() => readWidgetConfig(contract, runtime));
    }
});

test("Homepage metadata accepts an empty image and rejects invalid sharing URLs or blank titles", () => {
    assert.equal(readWidgetConfig(homepage, runtime).data.structured.templateId, "webpage");
    for (const invalid of [{ image: "javascript:alert(1)" }, { image: "relative.png" }, { title: " " }]) {
        const value = structuredClone(homepage);
        Object.assign(value.data.structured.initialContent, invalid);
        assert.throws(() => readPreviewConfig(value));
        assert.throws(() => readWidgetConfig(value, runtime));
    }
});

test("WebPage sharing images support local paths without accepting a different authority", () => {
    const { initialContent } = contact.data.structured;
    assert.deepEqual(readPreviewConfig(contact).data.structured.initialContent, initialContent);
    assert.deepEqual(readWidgetConfig(contact, runtime).data.structured.initialContent, initialContent);
    for (const image of ["//example.org/file", "/\\example.org/file", "/\t/example.org/file"]) {
        const value = structuredClone(contact);
        value.data.structured.initialContent.image = image;
        assert.throws(() => readPreviewConfig(value));
        assert.throws(() => readWidgetConfig(value, runtime));
    }
});
