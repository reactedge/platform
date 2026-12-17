import { existsSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { BuildWidgetRegistry } from '@reactedge/framework/contracts/buiild/BuildWidgetRegistry.ts';
import { getRegistryPath, getSsrArtifactPath, getWidgetManifestsPath } from '../build/paths.ts';
import { writeAtomicFile } from '../build/util.ts';
import { getConfig } from './config.ts';
import { loadRegistry } from './registry-loader.ts';
import { RegistrySchema } from './schema.ts';

function unselectedPath(): string {
    return join(dirname(getRegistryPath()), 'registry.unselected.json');
}

// Only the build picker needs definitions outside the deployed registry.
export function loadBuildRegistry(): BuildWidgetRegistry {
    const path = unselectedPath();
    const available = existsSync(path)
        ? RegistrySchema.parse(JSON.parse(readFileSync(path, 'utf8')))
        : {};
    return { ...available, ...loadRegistry() };
}

function pruneOutputs(names: string[], selected: Set<string>): void {
    const { ssrEnabled } = getConfig();
    for (const name of names) {
        if (!/^[a-zA-Z0-9_-]+$/.test(name)) continue;
        if (!selected.has(name)) {
            rmSync(getWidgetManifestsPath(`${name}.json`), { force: true });
        }
        if (!selected.has(name) || !ssrEnabled) {
            rmSync(getSsrArtifactPath(name), { recursive: true, force: true });
        }
    }
}

export async function saveSelection(registry: BuildWidgetRegistry, instances: string[]): Promise<void> {
    const selected = new Set(instances);
    const definitions = RegistrySchema.parse(registry);
    const entries = Object.entries(definitions);
    const included = Object.fromEntries(entries.filter(([name]) => selected.has(name)));
    const excluded = Object.fromEntries(entries.filter(([name]) => !selected.has(name)));
    const path = unselectedPath();
    // Keep every definition recoverable if publishing the new registry fails.
    if (Object.keys(excluded).length) {
        await writeAtomicFile(JSON.stringify(definitions, null, 2) + '\n', path);
    }
    await writeAtomicFile(JSON.stringify(included, null, 2) + '\n', getRegistryPath());
    if (existsSync(path)) {
        await writeAtomicFile(JSON.stringify(excluded, null, 2) + '\n', path);
    }
    pruneOutputs(Object.keys(registry), selected);
}
