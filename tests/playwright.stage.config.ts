import {defineConfig} from "@playwright/test";
import {join} from "node:path";

const {SITEURL: baseURL, WIDGET_UNDER_TEST: widget} = process.env;
if (!baseURL || !widget || !/^[a-zA-Z0-9_-]+$/.test(widget)) throw new Error("Run mise run widgets-test");

export default defineConfig({
    name: "deployed",
    reporter: [["list"], ["./capability-reporter.ts"]],
    testDir: join(__dirname, "../widgets", widget, "tests"),
    testMatch: "**/*.spec.ts",
    outputDir: join(__dirname, "test-results", "deployed", widget),
    use: {
        baseURL,
        ignoreHTTPSErrors: true,
        headless: true,
        trace: "on",
        video: "on",
        screenshot: "only-on-failure",
    },
});
