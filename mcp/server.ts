import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { registerValidateContractTool } from "./tools/validateContract";
import { registerValidateStructureTool } from "./tools/validateStructure";
import { registerCreateWidgetTool } from './tools/createWidget';
import { registerListWidgetsTool, listWidgetIds } from './tools/listWidgets';
import { registerWidgetResource } from './resources/capability';

function createServer() {
    const server = new McpServer({
        name: 'reactedge',
        version: '1.0.0',
    });

    for (const widget of listWidgetIds()) {
        registerWidgetResource(server, widget);
    }

    registerValidateContractTool(server)
    registerValidateStructureTool(server)
    registerListWidgetsTool(server);
    registerCreateWidgetTool(server);

    return server;
}

serveStdio(createServer);