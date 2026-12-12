import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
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
        outDir: string;
        emitCss?: boolean;
        sourcemap?: boolean
    }
): TBuild {
    const { widgetName, version, entry, outDir, emitCss, sourcemap } = options;

    return {
        outDir,
        cssCodeSplit: false,
        emptyOutDir: false,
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

    const stylesheet = resolve(widgetRoot, 'src/styles/widget.css');

    return {
        outDir: `../../workspace/release/source/${widgetName}/`,
        emptyOutDir: false,
        cssCodeSplit: true,
        lib: {
            entry: existsSync(stylesheet)
                ? { index: entry, [`widget-${widgetName}`]: stylesheet }
                : { index: entry },
            formats: ["es"],
            fileName: (_format: string, name: string) => `${name}.js`,
        },
        rollupOptions: {
            plugins: [{
                name: 'reactedge-npm-manifest',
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
