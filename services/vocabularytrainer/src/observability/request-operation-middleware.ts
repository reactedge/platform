import type {NextFunction, Request, RequestHandler, Response} from 'express';
import type {OpenTelemetryObserver} from './activity';
import type {Operation} from './operation';

export const createRequestOperationMiddleware = (name: string): RequestHandler => (
    req: Request,
    res: Response,
    next: NextFunction,
): void => {
    const telemetry = req.app.locals.telemetry as OpenTelemetryObserver;
    const operation = telemetry.startOperation(name, {
        'http.request.method': req.method,
        'url.path': req.path,
    });
    res.locals.requestOperation = operation;
    res.once('finish', () => operation.complete(res.statusCode));
    res.once('close', () => {
        if (!res.writableFinished) operation.fail(new Error('Response closed before completion.'));
    });
    next();
};

export const createRouteOperationMiddleware = (name: string): RequestHandler => (
    _req: Request,
    res: Response,
    next: NextFunction,
): void => {
    const telemetry = res.req.app.locals.telemetry as OpenTelemetryObserver;
    const parent = res.locals.requestOperation as Operation;
    res.locals.routeOperation = telemetry.startChildOperation(parent, name);
    next();
};
