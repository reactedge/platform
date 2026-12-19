import {defineConfig, type PlaywrightTestConfig} from "@playwright/test";
import {join} from "node:path";

const widget = process.env.WIDGET_UNDER_TEST;
if (!widget || !/^[a-zA-Z0-9_-]+$/.test(widget)) throw new Error("Run mise run widget-test -- <widget>");

const widgetDir = join(__dirname, "../widgets", widget);
const port = Number(process.env.WIDGET_TEST_PORT ?? 5173);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid WIDGET_TEST_PORT");
const baseURL = `http://127.0.0.1:${port}`;
const servers: Extract<PlaywrightTestConfig["webServer"], unknown[]> = [];
const env: Record<string, string> = {};

if (widget === "websitequote") {
    if (!process.env.QUOTE_DATA) throw new Error("Missing isolated quote database");
    env.QUOTE_DEV_PORT = "18096";
    servers.push({
        command: "npm start",
        cwd: join(__dirname, "../widgets-api/websitequote"),
        env: {QUOTE_DATA: process.env.QUOTE_DATA, PORT: env.QUOTE_DEV_PORT},
        url: `http://127.0.0.1:${env.QUOTE_DEV_PORT}/websitequote/status`,
    });
}
servers.push({
    command: `npm run dev -- --host 127.0.0.1 --port ${port} --strictPort`,
    cwd: widgetDir,
    env,
    url: baseURL,
});

export default defineConfig({
    name: "local",
    reporter: process.env.WIDGET_TEST_SPEC ? "list" : [["list"], ["./capability-reporter.ts"]],
    testDir: join(widgetDir, "tests"),
    outputDir: join(__dirname, "test-results", "local", widget),
    testMatch: process.env.WIDGET_TEST_SPEC || "**/*.spec.ts",
    webServer: servers,
    use: {baseURL, ignoreHTTPSErrors: true, headless: true},
});
