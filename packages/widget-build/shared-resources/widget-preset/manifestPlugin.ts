import { createHash } from 'crypto'
import fs from 'fs'
import path from 'path'
import type { Plugin } from "vite";
import { generateWidgetSignature } from './generateWidgetSignature.ts';

type Options = {
    widgetName: string;
    version: string;
};

export function manifestPlugin({
    widgetName,
    version
}: Options): Plugin {
    if (!widgetName) {
        throw new Error('manifestPlugin requires widgetName')
    }

    let widgetRoot: string;

    const plugin: Plugin = {
        name: 'reactedge-manifest-plugin',
        apply: 'build',

        // Vite calls this lifecycle hook after resolving the final configuration.
        // Capture the widget root for Git provenance extraction during bundle generation.
        configResolved(config) {
            widgetRoot = config.root;
        },

        generateBundle(_options, bundle) {
            const entries = Object.entries(bundle).filter(
                ([fileName, output]) =>
                    output.type === "chunk" &&
                    fileName.endsWith(".iife.js")
            );

            if (entries.length !== 1) {
                throw new Error(
                    `Expected exactly one IIFE bundle, found ${entries.length}`
                );
            }

            const [fileName, output] = entries[0];

            if (output.type !== "chunk") {
                throw new Error(`Expected ${fileName} to be a chunk`);
            }

            const sourceMap = bundle[`${fileName}.map`];

            if (sourceMap) {
                output.code = output.code.replace(
                    /^\/\/# sourceMappingURL=.*$/m,
                    ""
                );
            }

            const signature = generateWidgetSignature({
                widgetName,
                version,
                widgetRoot
            });

            output.code = `${signature}\n${output.code}`;
        },

        ...releaseManifest({ widgetName, version }, 'iife')
    };

    return plugin;
}

function removeObsoleteBundles(outDir: string, widgetName: string, current: string): void {
    for (const file of fs.readdirSync(outDir, { withFileTypes: true })) {
        if (!file.isFile()) continue;

        const name = file.name.replace(/\.map$/, '');
        const iife = name.startsWith(`widget-${widgetName}@`) && name.endsWith('.iife.js');
        if (name !== current && (name === 'index.js' || iife)) {
            fs.unlinkSync(path.join(outDir, file.name));
        }
    }
}

// Read the final bytes after Vite has written the signed entry and any source maps.
export function releaseManifest(
    { widgetName, version }: Options,
    format: 'es' | 'iife'
): Pick<Plugin, 'writeBundle'> {
    return {
        writeBundle({ dir }, bundle) {
            if (!dir) throw new Error('Widget build requires an output directory');

            const filename = format === 'es' ? 'index.js' : `widget-${widgetName}@${version}.iife.js`;
            if (bundle[filename]?.type !== 'chunk') {
                throw new Error(`Missing widget entry: ${filename}`);
            }

            const cssFilename = Object.keys(bundle).find(name => name.endsWith('.css'));
            const digest = createHash('sha256')
                .update(fs.readFileSync(path.join(dir, filename)))
                .digest('base64');
            const manifest = {
                widget: widgetName,
                version,
                hash: `sha256-${digest}`,
                cssFilename,
                filename,
                built_at: new Date().toISOString()
            };

            const manifestPath = path.join(dir, `widget-${widgetName}.manifest.json`);
            fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
            removeObsoleteBundles(dir, widgetName, filename);
        }
    };
}
