import assert from "node:assert/strict";
import test from "node:test";
import {createElement} from "react";
import {renderToString} from "react-dom/server";
import {WidgetComponent} from "../api/ssr.tsx";
import contract from "../public/default.json" with {type: "json"};
import {readPreviewConfig, readWidgetConfig} from "../src/bootstrap/config/Config.ts";
import {renderHtml} from "../src/bootstrap/ssr/render.tsx";

const baseUrl = "https://example.test/practice";
const runtime = {integrations: {listenintentApi: {baseUrl: baseUrl + "/"}, other: {}}};

test("Preview and browser validate the contract, with the service URL confined to the browser", () => {
    const preview = readPreviewConfig(contract);
    const resolved = readWidgetConfig(contract, runtime);
    assert.ok(Object.isFrozen(preview));
    assert.ok(Object.isFrozen(resolved));
    assert.ok(!("integrations" in preview));
    assert.deepEqual(resolved.integrations, {listenintentApi: {baseUrl}});
    const invalid = {...contract, integration: {requires: []}};
    assert.throws(() => readPreviewConfig(invalid));
    assert.throws(() => readWidgetConfig(invalid, runtime));
    assert.throws(() => readWidgetConfig(contract, {integrations: {}}));
    for (const url of ["", "file:///tmp", "https://name:secret@example.test", baseUrl + "?query=x"]) {
        assert.throws(() => readWidgetConfig(contract, {integrations: {listenintentApi: {baseUrl: url}}}));
    }
});

test("Server rendering and npm preview translate the title and retain French fallback copy", () => {
    const translated = {...contract, translations: {[contract.data.title]: "Listening <practice>"}};
    const preview = renderToString(createElement(WidgetComponent, {contract: translated}));
    for (const html of [renderHtml(translated), preview]) {
        assert.match(html, /reactedge-learntolisten/);
        assert.match(html, /Listening &lt;practice&gt;/);
        assert.match(html, /Débutant/);
        assert.doesNotMatch(html, /localhost|listenintentApi/);
    }
});
