import { lstatSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [store, filters, source] = process.argv.slice(2);
const manifests = join(store, 'manifests');
const registry = readRegistry();

function readRegistry(): Record<string, { widget?: string; contract?: string }> {
    const data = JSON.parse(readFileSync(join(store, 'registry.json'), 'utf8'));
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error('Invalid store registry');
    }
    return data;
}

// Sender-only filters let rsync --delete remove files dropped from the registry.
const rules = new Set<string>();

function includeContract(widget: string, contract: string): void {
    if (typeof contract !== 'string' || !/^(?:[\w-]+\/)*[\w-][\w.-]*\.json$/.test(contract)) {
        throw new Error(`Invalid contract for ${widget}`);
    }
    const parts = contract.split('/');
    const file = parts.pop();
    let directory = `/contracts/${widget}`;
    rules.add(`S ${directory}/`);
    for (const part of parts) {
        directory += `/${part}`;
        rules.add(`S ${directory}/`);
    }
    rules.add(`S ${directory}/${file}`);
}

function selectContracts(): void {
    for (const instance of Object.keys(registry)) {
        const { widget = instance, contract } = registry[instance];
        if (!/^[\w-]+$/.test(instance) || typeof widget !== 'string' || !/^[\w-]+$/.test(widget)) {
            throw new Error(`Invalid registry entry for ${instance}`);
        }
        if (contract !== undefined) includeContract(widget, contract);
    }
    rules.add('H /contracts/**');
}

function checkAsset(widget: string, file: unknown): void {
    if (typeof file !== 'string' || !/^[\w@-][\w.@-]*$/.test(file)) {
        throw new Error(`Invalid asset name for ${widget}`);
    }
    const asset = join(source, widget, file);
    if (!lstatSync(asset).isFile()) throw new Error(`Expected a release file at ${asset}`);
}

function sourceWidget(file: string): string {
    const instance = file.slice(0, -5);
    const { id, widget, src, css } = JSON.parse(readFileSync(join(manifests, file), 'utf8'));
    if (id !== instance || !Object.hasOwn(registry, instance)) {
        throw new Error(`Manifest ${file} does not match the store registry`);
    }
    const expected = registry[instance].widget ?? instance;
    if (widget !== expected || !/^[\w-]+$/.test(widget)) {
        throw new Error(`Unexpected widget in ${file}`);
    }
    if (!lstatSync(join(source, widget)).isDirectory()) throw new Error(`Invalid source directory for ${widget}`);
    checkAsset(widget, src);
    if (css != null) checkAsset(widget, css);
    return widget;
}

selectContracts();
if (source) {
    const files = readdirSync(manifests).filter(file =>
        file.endsWith('.json') && Object.hasOwn(registry, file.slice(0, -5)),
    );
    if (!files.length) throw new Error(`No deployment manifests in ${manifests}`);
    const widgets = new Set(files.map(sourceWidget));
    for (const file of files) rules.add(`S /manifests/${file}`);
    rules.add('H /manifests/**');
    process.stdout.write([...widgets].join('\n'));
}
writeFileSync(filters, [...rules].join('\n') + '\n');
