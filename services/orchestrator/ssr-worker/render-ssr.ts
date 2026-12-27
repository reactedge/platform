import fs from 'fs/promises';
import 'dotenv/config';
import { ReactEdgeRoot } from "@reactedge/filesystem/reactedgeRoot.ts";

export function resolveEntry(widget: string): string {
    return `${ReactEdgeRoot.get()}/widgets/${widget}/src/bootstrap/ssr/render.tsx`;
}

const run = async () => {
    const widgetName = process.argv[2];
    const variant = process.argv[3];

    if (!widgetName) {
        throw new Error('Missing widget name');
    }

    if (!variant) {
        throw new Error('Missing variant');
    }

    const jsson = await readStdin();

    if (!jsson.trim()) {
        throw new Error('Missing contract');
    }

    const data = JSON.parse(jsson);

    const config = data.contract;
    const bootstrap = data.bootstrap;

    let runtime: unknown = {
        rendering: {
            userAgent: process.argv[3] ?? ''
        }
    };

    const entry = resolveEntry(widgetName);

    try {
        await fs.access(entry);
    } catch {
        console.log(`Widget '${widgetName}' does not implement SSR.`);
        return;
    }

    const { renderHtml, loadRuntime, buildBootstrap } = await import(entry);

    if (loadRuntime) runtime = await loadRuntime();

    // Widgets that own their SSR data source can build a fresh bootstrap from
    // the runtime and selected contract. Other widgets use queue-provided data.
    const resolvedBootstrap = buildBootstrap
        ? await buildBootstrap(runtime, config)
        : bootstrap;

    const finalHtml = renderHtml(config, runtime, resolvedBootstrap);

    process.stdout.write(finalHtml);
};

run();

async function readStdin(): Promise<string> {
    return new Promise((resolve, reject) => {
        let data = '';

        process.stdin.setEncoding('utf8');

        process.stdin.on('data', chunk => {
            data += chunk;
        });

        process.stdin.on('end', () => {
            resolve(data);
        });

        process.stdin.on('error', reject);
    });
}
