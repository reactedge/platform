import express, {type Application, type Request, type ErrorRequestHandler} from "express";
import {rateLimit} from "express-rate-limit";
import {Problem, validate, registration} from "../model";
import type {Projects} from "../store";
import {build} from "../build";
import {pdf} from "../pdf";
import {checkout, confirm, stripeCheckout} from "../payment";

const errors: ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error instanceof Problem) res.status(error.status).json({error: error.message});
    else res.status(500).json({error: "Service unavailable. Please try again."});
};

export function setupQuotes(app: Application, store: Projects, provider = stripeCheckout, registered = registration, launch = build) {
    const router = express.Router();
    const project = (req: Request) => store.read(req.get("authorization")?.replace(/^Bearer /, "") || "", true);
    router.use((_req, res, next) => {
        res.set("Cache-Control", "private, no-store");
        next();
    });
    router.post("/payment", express.raw({type: "application/json"}), (req, res) => {
        const session = provider().verify(req.body, req.get("stripe-signature") || "");
        const id = confirm(store, session);
        if (id) void launch(store, id);
        res.sendStatus(200);
    });
    router.use(rateLimit({limit: 100, windowMs: 60000}), express.json({limit: "16kb"}));
    router.post("/", rateLimit({limit: 10, windowMs: 60000}), async (req, res) => {
        const brief = await validate(req.body?.brief, registered);
        res.status(201).json(store.submit(brief, req.body.total));
    });
    router.get("/", (req, res) => res.json(project(req)));
    router.get("/pdf", (req, res) => {
        const quote = project(req);
        const document = pdf(quote);
        res.attachment("website-" + quote.id + ".pdf");
        document.pipe(res);
        document.end();
    });
    router.post("/checkout", async (req, res) => {
        res.json({url: await checkout(store, project(req), provider)});
    });
    router.use(errors);
    app.use("/websitequote/quotes", router);
}
