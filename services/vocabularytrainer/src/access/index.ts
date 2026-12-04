import type {Application} from 'express';
import {corsOptions} from '../lib/cors-setup';

export default function setupAccess(app: Application): void {
    app.use(corsOptions());
}
