import type {Application} from 'express';
import {rateLimit} from 'express-rate-limit';
import {corsOptions} from '../lib/cors-setup';
import {setupJsonBodyParse} from './jsonParser';

export default function access(app: Application) {
    app.use(corsOptions());
    app.use(rateLimit({limit: 30, windowMs: 60_000}));
    setupJsonBodyParse(app);
}
