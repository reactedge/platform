import { resolve } from 'node:path';

export function releaseSource(root: string, store = process.env.STORE_CODE ?? 'default'): string {
    if (!/^[a-zA-Z0-9_-]+$/.test(store)) throw new Error('Invalid release store code');
    return resolve(root, 'workspace', store, 'release', 'source');
}

export function widgetOutput(widget: string, widgetRoot = process.cwd()): string {
    if (!/^[a-zA-Z0-9_-]+$/.test(widget)) throw new Error('Invalid widget name');
    return resolve(releaseSource(resolve(widgetRoot, '../..')), widget);
}
