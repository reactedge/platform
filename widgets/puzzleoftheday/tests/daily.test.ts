import test from "node:test";
import assert from "node:assert/strict";
import contract from "../public/default.json" with {type: "json"};
import {readPreviewConfig, readWidgetConfig} from "../src/bootstrap/config/Config.ts";
import {renderHtml} from "../src/bootstrap/ssr/render.tsx";
import {localDay, puzzleForDay} from "../src/domain/daily.ts";

test("Browser and preview use the same validated contract without a runtime", () => {
    for (const read of [readPreviewConfig, readWidgetConfig]) {
        const config = read(contract);
        assert.ok(Object.isFrozen(config));
        assert.deepEqual(config, {data: contract.data});
        assert.throws(() => read({data: {title: " "}}));
    }
});

test("SSR renders the localised idiom poster and all three choices", () => {
    const html = renderHtml({...contract, translations: {[contract.data.title]: "<Jeu du jour>"}});
    assert.match(html, /class="reactedge-puzzleoftheday"/);
    assert.match(html, /&lt;Jeu du jour&gt;/);
    assert.match(html, /Se mettre sur son/);
    assert.match(html, /trente-et-un/);
    assert.match(html, /What does it mean\?/);
    assert.equal(html.match(/<button /g)?.length, 3);
    assert.match(html, /Reply with A, B or C/);
    assert.doesNotMatch(html, /data-result/);
});

test("The four-day cycle wraps in both directions across calendar boundaries", () => {
    const start = localDay(new Date(2026, 11, 23));
    assert.equal(puzzleForDay(start).lines.join(" "), "Se mettre sur son trente-et-un");
    assert.equal(puzzleForDay(start - 1), puzzleForDay(start + 3));
    assert.equal(puzzleForDay(start + 4), puzzleForDay(start));
    assert.equal(localDay(new Date(2027, 0, 1)) - start, 9);
});

test("The local calendar date changes once across daylight saving transitions", () => {
    for (const [month, date] of [[2, 29], [9, 25]] as const) {
        const day = localDay(new Date(2026, month, date));
        assert.equal(localDay(new Date(2026, month, date, 23, 59)), day);
        assert.equal(localDay(new Date(2026, month, date + 1)), day + 1);
    }
});
