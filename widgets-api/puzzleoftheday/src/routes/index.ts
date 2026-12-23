import type {Application} from 'express';
import {puzzleHandler} from '../controller/puzzle-handler';
import {StatusHandler} from '../controller/status-handler';
import {createRouteOperationMiddleware} from '../observability/request-operation-middleware';

export default function routes(app: Application) {
    app.get('/status', createRouteOperationMiddleware('puzzleoftheday.status'), new StatusHandler().status);
    app.get('/puzzle', createRouteOperationMiddleware('puzzleoftheday.puzzle'), puzzleHandler);
}
