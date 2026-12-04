import express from 'express';
import type {Application} from 'express';
import type {Server} from 'node:http';
import {config} from '../config';
import {initialiseApp} from './initilisers';
import type {OpenTelemetryObserver} from '../observability/activity';

export async function startServer(): Promise<void> {
    const app: Application = express();
    await initialiseApp(app);
    const telemetry = app.locals.telemetry as OpenTelemetryObserver;
    const server = await listen(app, config.port);
    telemetry.logObservation('vocabularytrainer.server.started', {'server.port': config.port});
    registerShutdown(server, telemetry);
}

function listen(app: Application, port: number): Promise<Server> {
    return new Promise((resolve, reject) => {
        const server = app.listen(port, '127.0.0.1', () => resolve(server));
        server.once('error', reject);
    });
}

function registerShutdown(server: Server, telemetry: OpenTelemetryObserver): void {
    const shutdown = () => {
        server.close(error => {
            if (error) {
                process.exitCode = 1;
                return;
            }
            telemetry.logObservation('vocabularytrainer.server.stopped');
        });
    };
    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);
}
