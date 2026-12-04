import type {Application} from 'express';
import {setupStatusRoutes} from './status-router';
import {setupWordRoutes} from './word-router';

export default function setupRoutes(app: Application): void {
    setupStatusRoutes(app);
    setupWordRoutes(app);
}
