import { readFileSync } from 'node:fs';
import { join } from 'node:path';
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

// Older widget configs only supply the widget name.
function readWidgetVersion(widgetRoot: string): string {
    const packagePath = join(widgetRoot, 'package.json');
    const { version } = JSON.parse(readFileSync(packagePath, 'utf8'));
    if (typeof version !== 'string' || !version) {
        throw new Error(`Missing widget version in ${packagePath}`);
    }
    return version;
}

export function createNpmBuildDefaults<TBuild>({
    widgetName,
    version,
    widgetRoot = process.cwd(),
    entry = "api/package.ts",
}: {
    widgetName: string;
    version?: string;
    widgetRoot?: string;
    entry?: string;
}): TBuild {
    return {
        outDir: `../../workspace/release/source/${widgetName}/`,
        emptyOutDir: false,
        lib: {
            entry,
            formats: ["es"],
            fileName: () => "index.js",
        },
        rollupOptions: {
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
                    version: version ?? readWidgetVersion(widgetRoot),
                    widgetRoot,
                }),
            },
        },
    } as TBuild
}
