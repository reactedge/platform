import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { widgetOutput } from '../filesystem/releaseSource.ts';
import { releaseManifest } from './manifestPlugin.ts';
import { generateWidgetSignature } from './generateWidgetSignature.ts';

const reactGlobals = {
    "react": "ReactEdgeSharedReact.React",
    "react-dom": "ReactEdgeSharedReact.ReactDOM",
    "react-dom/client": "ReactEdgeSharedReact.ReactDOMClient",
    "react/jsx-runtime": "ReactEdgeSharedReact.JSXRuntime",
};

export function createWidgetBuildDefaults<TBuild>(
    options: {
        widgetName: string;
        version: string;
        entry: string;
        widgetRoot?: string;
        // Already installed widget packages may still supply this option.
        outDir?: string;
        emitCss?: boolean;
        sourcemap?: boolean
    }
): TBuild {
    const { widgetName, version, entry, widgetRoot, emitCss, sourcemap } = options;

    return {
        outDir: widgetOutput(widgetName, widgetRoot),
        cssCodeSplit: false,
        emptyOutDir: true,
        lib: {
            entry,
            name: `ReactEdge_${widgetName}`,
            fileName: () => `widget-${widgetName}@${version}.iife.js`,
            ...(emitCss && {
                cssFileName: `widget-${widgetName}`,
            }),
            formats: ["iife"],
        },
        rollupOptions: {
            external: Object.keys(reactGlobals),
            output: {
                assetFileNames: `widget-${widgetName}.[ext]`,
                globals: reactGlobals,
            },
        },
        minify: true,
        sourcemap: sourcemap ?? false
    } as TBuild
}

export function createNpmBuildDefaults<TBuild>({
    widgetName,
    version,
    widgetRoot = process.cwd(),
    entry = "api/package.ts",
}: {
    widgetName: string;
    version: string;
    widgetRoot?: string;
    entry?: string;
}): TBuild {
    if (typeof version !== 'string' || !version.trim()) {
        throw new Error(`createNpmBuildDefaults requires a version for ${widgetName}`);
    }

    // The package entry omits the browser bootstrap that normally imports this stylesheet.
    const packageEntry = resolve(widgetRoot, entry);
    const stylesheet = resolve(widgetRoot, 'src/styles/widget.css');
    return {
        outDir: widgetOutput(widgetName, widgetRoot),
        emptyOutDir: true,
        cssCodeSplit: false,
        lib: {
            entry,
            cssFileName: `widget-${widgetName}`,
            formats: ["es"],
            fileName: () => "index.js",
        },
        rollupOptions: {
            plugins: [{
                name: 'reactedge-npm-manifest',
                transform(code: string, id: string) {
                    if (id !== packageEntry || !existsSync(stylesheet)) return null;
                    return `${code}\nimport ${JSON.stringify(stylesheet)};`;
                },
                ...releaseManifest({ widgetName, version }, 'es'),
            }],
            external: [
                "react",
                "react-dom",
                "react-dom/client",
                "react-dom/server",
                "react/jsx-runtime",
            ],
            output: {
                banner: () => generateWidgetSignature({
                    widgetName,
                    version,
                    widgetRoot,
                }),
            },
        },
    } as TBuild
}
