import type {Application} from 'express';
import {setupStatusRoutes} from './status-router';
import {evaluateHandler} from '../controller/evaluate-handler';
import {createRouteOperationMiddleware} from '../observability/request-operation-middleware';

export default function routes(app: Application, request = fetch) {
    setupStatusRoutes(app);
    app.post('/v1/listenintent/evaluate',
        createRouteOperationMiddleware('listenintent.evaluate'),
        evaluateHandler(request)
    );
}
