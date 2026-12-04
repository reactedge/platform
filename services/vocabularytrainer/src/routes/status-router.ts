import type {Application, Request, Response} from 'express';
import express from 'express';
import {corsOptions} from '../lib/cors-setup';
import {createRouteOperationMiddleware} from '../observability/request-operation-middleware';
import type {Operation} from '../observability/operation';

export function setupStatusRoutes(app: Application): void {
    const router = express.Router();
    router.use(corsOptions());
    router.get('/status', createRouteOperationMiddleware('vocabularytrainer.status'), status);
    app.use(router);
}

function status(_req: Request, res: Response): void {
    const operation = res.locals.routeOperation as Operation;
    operation.succeed();
    res.json({status: 'ok'});
}
