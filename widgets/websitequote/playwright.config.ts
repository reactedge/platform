import {defineConfig} from "@playwright/test";
import {mkdtempSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";

export default defineConfig({
    webServer: [
        {
            command: "npm start",
            cwd: "../../widgets-api/websitequote",
            env: {QUOTE_DATA: mkdtempSync(join(tmpdir(), "quote-browser-")), PORT: "18096"},
            url: "http://127.0.0.1:18096/websitequote/status",
        },
        {
            command: "npm run dev -- --host 127.0.0.1 --port 5187 --strictPort",
            env: {QUOTE_DEV_PORT: "18096"},
            url: "http://127.0.0.1:5187/",
        },
    ],
});
