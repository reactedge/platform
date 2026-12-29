import type {Application} from 'express';
import express from 'express'
import {config} from "../config";
import {StatusHandler} from "../controller/status-handler"
import {createRouteOperationMiddleware} from "../observability/request-operation-middleware";

export const setupStatusRoutes = (app: Application) => {
    const router = express.Router()

    const statusHandler = new StatusHandler()
    router.get(
        "/status",
        createRouteOperationMiddleware('listenintent.status'),
        statusHandler.status
    )

    app.use(config.route.servicePrefix, router)
}
