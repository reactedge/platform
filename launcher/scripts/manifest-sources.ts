import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const [store, source] = process.argv.slice(2);
const manifests = join(store, 'manifests');
const registry = JSON.parse(readFileSync(join(store, 'registry.json'), 'utf8'));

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

const files = readdirSync(manifests).filter(file => file.endsWith('.json'));
if (!files.length) throw new Error(`No deployment manifests in ${manifests}`);
const widgets = new Set(files.map(sourceWidget));
process.stdout.write([...widgets].join('\n'));
