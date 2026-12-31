import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { registerValidateContractTool } from "./tools/validateContract";
import { registerValidateStructureTool } from "./tools/validateStructure";
import { registerCreateWidgetTool } from './tools/createWidget';
import { registerListWidgetsTool } from './tools/listWidgets';

function createServer() {
    const server = new McpServer({
        name: 'reactedge',
        version: '1.0.0',
    });

    registerValidateContractTool(server)
    registerValidateStructureTool(server)
    registerListWidgetsTool(server);
    registerCreateWidgetTool(server);

    return server;
}

serveStdio(createServer);