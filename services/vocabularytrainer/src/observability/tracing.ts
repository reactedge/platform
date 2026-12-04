import type {Application} from 'express';
import {OpenTelemetryObserver} from './activity';

export function setupTelemetry(app: Application): void {
    app.locals.telemetry = new OpenTelemetryObserver();
}
