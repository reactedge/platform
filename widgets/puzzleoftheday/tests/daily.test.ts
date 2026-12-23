import test from "node:test";
import assert from "node:assert/strict";
import contract from "../public/default.json" with {type: "json"};
import {readPreviewConfig, readWidgetConfig} from "../src/bootstrap/config/Config.ts";
import {renderHtml} from "../src/bootstrap/ssr/render.tsx";
import {localDay, parsePuzzle} from "../src/domain/daily.ts";

test("The preview needs only the public contract and the browser validates the service URL", () => {
    const preview = readPreviewConfig(contract);
    const runtime = {integrations: {puzzleofthedayApi: {baseUrl: "https://example.org/api/"}, unrelated: {}}};
    const config = readWidgetConfig(contract, runtime);
    assert.ok(Object.isFrozen(preview));
    assert.ok(Object.isFrozen(config));
    assert.deepEqual(preview, contract);
    assert.deepEqual(config, {...contract, integrations: {puzzleofthedayApi: {baseUrl: "https://example.org/api"}}});
    assert.throws(() => readPreviewConfig({data: contract.data}));
    assert.throws(() => readWidgetConfig({data: contract.data}, runtime));
    assert.throws(() => readWidgetConfig(contract, {}));
    for (const baseUrl of ["file:///tmp", "https://user@site.test", "https://site.test/?a=b", ""]) {
        assert.throws(() => readWidgetConfig(contract, {integrations: {puzzleofthedayApi: {baseUrl}}}));
    }
});

test("SSR renders the translated title and loading status without a puzzle request", () => {
    const html = renderHtml({...contract, translations: {[contract.data.title]: "<Jeu du jour>"}});
    assert.match(html, /class="reactedge-puzzleoftheday"/);
    assert.match(html, /&lt;Jeu du jour&gt;/);
    assert.match(html, /Loading today’s puzzle…/);
    assert.doesNotMatch(html, /<button|puzzleofthedayApi|localhost/);
});

test("A puzzle needs both lines, all choices, the correct letter and feedback", () => {
    const sample = {
        lines: ["Tomber dans", "les pommes"],
        choices: {A: "To go shopping", B: "To faint", C: "To pick apples"},
        correct: "B", feedback: "Correct! It means to faint.",
    };
    assert.deepEqual(parsePuzzle(sample), sample);
    for (const bad of [{lines: ["One"]}, {choices: {A: "One"}}, {correct: "D"}, {feedback: " "}]) {
        assert.throws(() => parsePuzzle({...sample, ...bad}));
    }
});

test("The API date uses local calendar fields, including across year and daylight saving boundaries", () => {
    assert.equal(localDay(new Date(2027, 0, 1)), "2027-01-01");
    assert.equal(localDay(new Date(2026, 2, 29, 23, 59)), "2026-03-29");
    assert.equal(localDay(new Date(2026, 9, 25, 0, 30)), "2026-10-25");
});
