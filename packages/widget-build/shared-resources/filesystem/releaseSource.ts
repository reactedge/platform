import { resolve } from 'node:path';

export function releaseSource(root: string): string {
    return resolve(root, process.env.REACTEDGE_RELEASE_SOURCE || 'dist');
}

export function widgetOutput(widget: string, widgetRoot = process.cwd()): string {
    if (!/^[a-zA-Z0-9_-]+$/.test(widget)) throw new Error('Invalid widget name');
    return resolve(releaseSource(resolve(widgetRoot, '../..')), widget);
}
