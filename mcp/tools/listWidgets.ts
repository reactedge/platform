import type { McpServer } from '@modelcontextprotocol/server';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ReactEdgeRoot } from '@reactedge/filesystem/reactedgeRoot';

interface WidgetCapability {
    id: string;
}

export function listWidgetIds(root = ReactEdgeRoot.get()): string[] {
    const widgetsRoot = resolve(root, 'widgets');
    return readdirSync(widgetsRoot, { withFileTypes: true })
        .filter(entry => entry.isDirectory())
        .flatMap(entry => {
            const capabilityPath = resolve(widgetsRoot, entry.name, 'capability.json');
            if (!existsSync(capabilityPath)) return [];
            const capability = JSON.parse(readFileSync(capabilityPath, 'utf8')) as WidgetCapability;
            return [capability.id];
        })
        .sort((a, b) => a.localeCompare(b));
}

export function registerListWidgetsTool(server: McpServer) {
    server.registerTool(
        'list_widgets',
        {
            title: 'List ReactEdge widgets',
            description: 'Lists the ReactEdge widgets available in the current repository.',
            inputSchema: {},
        },
        async () => {
            const widgets = listWidgetIds().map(id => ({ id }));

            return result({ count: widgets.length, widgets });
        },
    );
}

function result(data: unknown) {
    return {
        content: [{
            type: 'text' as const,
            text: JSON.stringify(data, null, 2),
        }],
    };
}