import {setupQuotes} from "../../routes/quotes";
import {Projects} from "../../store";
import type {Application} from "express";
import access from "../../access/index"
import routes from "../../routes/index.js";
import {setupTelemetry} from "../../observability/tracing";
import {createRequestOperationMiddleware} from "../../observability/request-operation-middleware";

export const initialiseApp = async (app: Application) => {
    setupTelemetry(app)
    app.use(createRequestOperationMiddleware('websitequote.request'))
    const store = new Projects(process.env.QUOTE_DATA || "./data");
    store.db.exec("UPDATE quotes SET status='blocked' WHERE status='building'");
    setupQuotes(app, store);
    access(app)
    routes(app)
}
