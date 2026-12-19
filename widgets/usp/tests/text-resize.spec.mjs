/* global process, document, window */
import {test} from "@playwright/test";
import {mkdirSync, writeFileSync} from "node:fs";
import {resolve} from "node:path";

const OUTPUT_DIR = resolve(import.meta.dirname, ".measurements");

const LONG_SLIDES = [
    {
        heading: "HHHHHHHHHH Free Delivery Now",
        text: "On all orders over fifty pounds, delivered to your door in two working days max.",
    },
    { heading: "Secure Payment", text: "100% secure checkout" },
    { text: "30-day returns" },
];

const CASES = [
    { name: "default contract, 320px", width: 320, textScale: 1, long: false },
    { name: "default contract, 375px", width: 375, textScale: 1, long: false },
    { name: "default contract, 375px, 200% text", width: 375, textScale: 2, long: false },
    { name: "default contract, 1280px", width: 1280, textScale: 1, long: false },
    { name: "max-length contract, 320px", width: 320, textScale: 1, long: true },
    { name: "max-length contract, 375px", width: 375, textScale: 1, long: true },
    { name: "max-length contract, 375px, 200% text", width: 375, textScale: 2, long: true },
    { name: "max-length contract, 1280px", width: 1280, textScale: 1, long: true },
];

/** Measures clipped pixels and arrow overlap for the active slide. */
function measureSlide() {
    const panel = document.querySelector("[data-usp-widget]");
    const slide = document.querySelector('[data-usp-active="true"]');
    const panelBox = panel.getBoundingClientRect();
    const slideBox = slide.getBoundingClientRect();
    const parts = [...slide.children].map(child => child.getBoundingClientRect());

    const clipped = Math.max(
        0,
        ...parts.map(part => part.bottom - panelBox.bottom),
        ...parts.map(part => panelBox.top - part.top)
    );

    const arrows = [
        document.querySelector("[data-usp-prev]"),
        document.querySelector("[data-usp-next]"),
    ].filter(Boolean).map(arrow => arrow.getBoundingClientRect());

    const overlaps = parts.some(part =>
        arrows.some(arrow =>
            part.left < arrow.right && part.right > arrow.left &&
            part.top < arrow.bottom && part.bottom > arrow.top
        )
    );

    return {
        panelHeight: Math.round(panelBox.height),
        slideHeight: Math.round(slideBox.height),
        contentHeight: slide.scrollHeight,
        clippedPx: Math.round(clipped),
        textUnderArrow: overlaps,
        horizontalScroll: document.documentElement.scrollWidth > window.innerWidth,
    };
}

async function runCase(page, label, testCase) {
    await page.setViewportSize({width: testCase.width, height: 700});
    await page.goto("/?reactedge_debug=eager");
    await page.waitForSelector("[data-usp-widget]");

    if (testCase.long) {
        await page.evaluate(slides => {
            const host = document.createElement("usp-widget");
            document.querySelector("usp-widget").replaceWith(host);
            window.ReactEdge_usp.mount(host, {
                data: { slides },
                settings: { timer: 60000, theme: "light" },
            });
        }, LONG_SLIDES);
        await page.waitForSelector('[data-usp-active="true"]');
    }

    if (testCase.textScale !== 1) {
        await page.addStyleTag({
            content: `html { font-size: ${testCase.textScale * 100}% }`,
        });
    }

    await page.waitForTimeout(150);
    const measured = await page.evaluate(measureSlide);
    const box = await page.locator("[data-usp-widget]").boundingBox();

    await page.screenshot({
        path: resolve(
            OUTPUT_DIR,
            `${label}-${testCase.name.replace(/[^\w]+/g, "-")}.png`
        ),
        clip: {
            x: 0,
            y: Math.max(0, box.y - 8),
            width: Math.min(testCase.width, 900),
            height: box.height + 16,
        },
    });

    return { case: testCase.name, ...measured };
}

test("record text resize measurements", async ({page}) => {
    const label = process.env.USP_RESIZE_LABEL ?? "run";
    mkdirSync(OUTPUT_DIR, {recursive: true});
    const rows = [];
    for (const testCase of CASES) rows.push(await runCase(page, label, testCase));
    writeFileSync(resolve(OUTPUT_DIR, label + ".json"), JSON.stringify(rows, null, 2));
});
