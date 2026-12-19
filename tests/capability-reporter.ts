import type {FullConfig, Reporter, Suite} from "@playwright/test/reporter";
import {readFileSync} from "node:fs";
import {join} from "node:path";

function uniqueLines(values: unknown[], source: string, errors: string[]): Set<string> {
    const lines = new Set<string>();
    for (const value of values) {
        if (typeof value !== "string" || !value.trim() || value !== value.trim() || /[\r\n\u2028\u2029]/.test(value)) {
            errors.push(`Invalid single-line ${source}: ${JSON.stringify(value)}`);
            continue;
        }
        if (lines.has(value)) errors.push(`Duplicate ${source}: ${value}`);
        lines.add(value);
    }
    return lines;
}

export function compareUseCases(useCases: unknown, titles: string[]): string[] {
    if (!Array.isArray(useCases) || !useCases.length) return ["Expected a non-empty useCases array"];
    const errors: string[] = [];
    const declared = uniqueLines(useCases, "use case", errors);
    const discovered = uniqueLines(titles, "test title", errors);
    for (const line of declared) {
        if (!discovered.has(line)) errors.push(`Missing test: ${line}`);
    }
    for (const title of discovered) {
        if (!declared.has(title)) errors.push(`Undeclared test: ${title}`);
    }
    return errors;
}

export default class CapabilityReporter implements Reporter {
    private errors: string[] = [];

    onBegin(config: FullConfig, suite: Suite) {
        const path = join(config.rootDir, "..", "capability.json");
        try {
            const contract = JSON.parse(readFileSync(path, "utf8"));
            this.errors = compareUseCases(contract.useCases, suite.allTests().map(test => test.title));
        } catch (error) {
            this.errors = [String(error)];
        }
        if (this.errors.length) process.stderr.write(`${path}\n${this.errors.join("\n")}\n`);
    }

    async onEnd() {
        return this.errors.length ? {status: "failed" as const} : undefined;
    }
}
