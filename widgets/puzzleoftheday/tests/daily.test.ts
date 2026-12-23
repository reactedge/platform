import test from "node:test";
import assert from "node:assert/strict";
import contract from "../public/default.json" with {type: "json"};
import {readPreviewConfig, readWidgetConfig} from "../src/bootstrap/config/Config.ts";
import {renderHtml} from "../src/bootstrap/ssr/render.tsx";
import {localDay} from "../src/domain/daily.ts";

test("Browser and preview use the same validated contract without a runtime", () => {
    for (const read of [readPreviewConfig, readWidgetConfig]) {
        const config = read(contract);
        assert.ok(Object.isFrozen(config));
        assert.deepEqual(config, {data: contract.data});
        assert.throws(() => read({data: {title: " "}}));
    }
});

test("The completion date changes at local midnight", () => {
    const day = localDay(new Date(2026, 2, 29, 0, 0));
    assert.equal(localDay(new Date(2026, 2, 29, 23, 59)), day);
    assert.equal(localDay(new Date(2026, 2, 30)), day + 1);
});

test("SSR renders the localised board without exposing the answer or choosing a date", () => {
    const html = renderHtml({...contract, translations: {[contract.data.title]: "<Jeu du jour>"}});
    assert.match(html, /class="reactedge-puzzleoftheday"/);
    assert.match(html, /&lt;Jeu du jour&gt;/);
    assert.match(html, /Arrange the letters to match the clue\./);
    assert.match(html, /Boat/);
    assert.match(html, /Check answer/);
    assert.doesNotMatch(html, /<time|BATEAU|Loading/);
});
