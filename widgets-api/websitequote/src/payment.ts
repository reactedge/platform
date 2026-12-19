import Stripe from "stripe";
import {Problem, type ProjectRecord} from "./model";
import type {Projects} from "./store";

type Session = Pick<Stripe.Checkout.Session, "id" | "url" | "status" | "payment_status" | "amount_total" | "currency" | "client_reference_id">;

export interface Payment {
    create(project: ProjectRecord, key: string): Promise<Session>;
    retrieve(id: string): Promise<Session>;
    verify(body: Buffer, signature: string): Session | null;
}

export function stripeCheckout(): Payment {
    const {STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, QUOTE_RETURN_URL} = process.env;
    if (!process.env.BUILDER_URL?.startsWith("https://") || !process.env.BUILDER_TOKEN || !process.env.BUILDER_MODEL) {
        throw new Problem("Website generation is not configured. Please contact the project team.", 503);
    }
    if (!STRIPE_SECRET_KEY || !STRIPE_WEBHOOK_SECRET || !QUOTE_RETURN_URL) {
        throw new Problem("Checkout is not configured. Please contact the project team.", 503);
    }
    const stripe = new Stripe(STRIPE_SECRET_KEY);
    return {
        create: (project, key) => stripe.checkout.sessions.create({
            mode: "payment",
            allowed_payment_method_types: ["card"],
            client_reference_id: project.id,
            customer_email: project.brief.email,
            success_url: QUOTE_RETURN_URL,
            cancel_url: QUOTE_RETURN_URL,
            line_items: [{
                quantity: 1,
                price_data: {
                    currency: "gbp", unit_amount: project.due,
                    product_data: {name: "Website project " + project.id},
                },
            }],
        }, {idempotencyKey: key}),
        retrieve: id => stripe.checkout.sessions.retrieve(id),
        verify(body, signature) {
            try {
                const event = stripe.webhooks.constructEvent(body, signature, STRIPE_WEBHOOK_SECRET);
                return event.type === "checkout.session.completed" ? event.data.object : null;
            } catch {
                throw new Problem("Invalid payment notification.");
            }
        },
    };
}

export async function checkout(store: Projects, project: ProjectRecord, provider: () => Payment) {
    const {session, attempt} = store.checkout(project.id);
    const gateway = provider();
    if (session) {
        const previous = await gateway.retrieve(session);
        if (previous.status === "open" && previous.url) return previous.url;
        if (previous.status !== "expired") throw new Problem("Waiting for payment confirmation.", 409);
    }
    const next = await gateway.create(project, project.id + "-" + attempt);
    if (!next.url) throw new Problem("Checkout unavailable.", 503);
    store.saveSession(project.id, next.id, attempt);
    return next.url;
}

export function confirm(store: Projects, session: Session | null) {
    if (!session?.client_reference_id || session.payment_status !== "paid") return;
    const project = store.read(session.client_reference_id);
    if (project.status !== "approved") return;
    if (session.id !== store.checkout(project.id).session ||
        session.amount_total !== project.due || session.currency !== "gbp") {
        throw new Problem("Payment does not match the approved quote.", 409);
    }
    store.transition(project.id, "approved", "building");
    return project.id;
}
