import assert from "node:assert/strict";
import test from "node:test";
import contract from "../public/default.json" with {type: "json"};
import {parseConfig} from "../src/bootstrap/config/ConfigSchema";
import {estimate, initial, paletteText} from "../src/domain/quote";

const config = parseConfig(contract);
const rates = config.settings;

test("base includes the brief and starting fee", () => {
    const quote = estimate(initial, rates);
    assert.equal(quote.total, 3000);
    assert.equal(quote.balance, 2500);
    assert.equal(quote.discount, 12000);
});

test("only the build is discounted, including custom design, features and code", () => {
    const quote = estimate({...initial, palette: "Other", code: true, hosting: true, extras: ["usp", "regionmap"]}, rates);
    assert.equal(quote.total, 10100);
    assert.equal(quote.balance, 9600);
    assert.equal(estimate(initial, {...rates, discountPercent: 0}).total, 15000);
    assert.equal(estimate(initial, {...rates, discountPercent: 75, base: 151}).total, 3775);
});

test("discarded custom colours are excluded from the saved brief", () => {
    assert.doesNotMatch(paletteText({...initial, colours: "discarded"}), /discarded/);
});

test("rejects unpayable offers, missing rates and unsafe terms links", () => {
    for (const change of [{startFee: 31}, {discountPercent: -1}, {features: {}}]) {
        assert.throws(() => parseConfig({...contract, settings: {...rates, ...change}}));
    }
    assert.throws(() => parseConfig({...contract, data: {...contract.data, termsUrl: "javascript:alert(1)"}}));
});
