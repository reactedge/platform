import test from "node:test";
import assert from "node:assert/strict";
import contract from "../public/default.json" with {type: "json"};
import {readPreviewConfig, readWidgetConfig} from "../src/bootstrap/config/Config.ts";
import {renderHtml} from "../src/bootstrap/ssr/render.tsx";
import {localDay, parsePuzzle, scramble} from "../src/domain/daily.ts";

const runtime = {integrations: {puzzleofthedayApi: {baseUrl: "https://example.org/api/"}, unrelated: {}}};

test("Preview and browser require a valid contract, only the browser needs the service", () => {
    const preview = readPreviewConfig(contract);
    const browser = readWidgetConfig(contract, runtime);
    assert.ok(Object.isFrozen(preview));
    assert.ok(Object.isFrozen(browser));
    assert.deepEqual(browser, {...preview, integrations: {puzzleofthedayApi: {baseUrl: "https://example.org/api"}}});
    assert.equal("integrations" in preview, false);
    assert.throws(() => readPreviewConfig({data: contract.data}));
    assert.throws(() => readWidgetConfig({data: contract.data}, runtime));
    assert.throws(() => readWidgetConfig(contract, {}));
    for (const baseUrl of ["file:///tmp", "https://user@site.test", "https://site.test/?a=b", ""]) {
        assert.throws(() => readWidgetConfig(contract, {integrations: {puzzleofthedayApi: {baseUrl}}}));
    }
});

test("The service must provide a playable word, clue and hint", () => {
    const sample = {word: "e\u0301te\u0301", clue: "Summer", hint: "A season"};
    assert.equal(parsePuzzle(sample).word, "ÉTÉ");
    for (const word of ["a", "AAA", "123", "abcdefghi", "foo-bar"]) {
        assert.throws(() => parsePuzzle({...sample, word}));
    }
    assert.throws(() => parsePuzzle({...sample, hint: ""}));
    assert.throws(() => parsePuzzle({...sample, clue: ""}));
});

test("The puzzle advances once per local date", () => {
    const day = localDay(new Date(2026, 2, 29, 0, 0));
    assert.equal(localDay(new Date(2026, 2, 29, 23, 59)), day);
    assert.equal(localDay(new Date(2026, 2, 30)), day + 1);
});

test("Each shuffle is repeatable, preserves accents and duplicates, and hides the solution", () => {
    for (const word of ["ÉTÉ", "FORÊT", "PAPILLON", "ŒIL"]) {
        for (let day = 0; day < 100; day++) {
            const tiles = scramble(word, day);
            assert.notEqual(tiles.join(""), word);
            assert.deepEqual(tiles, scramble(word, day));
            assert.deepEqual(tiles.sort(), [...word].sort());
        }
    }
});

test("SSR localises and escapes the preview before the browser chooses a date", () => {
    const html = renderHtml({...contract, translations: {[contract.data.title]: "<Jeu du jour>"}});
    assert.match(html, /class="reactedge-puzzleoftheday"/);
    assert.match(html, /&lt;Jeu du jour&gt;/);
    assert.match(html, /Arrange the letters to match the clue\./);
    assert.doesNotMatch(html, /<time|<button/);
});
