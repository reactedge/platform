# Website quote service

Run in widgets-api/websitequote alongside widgets/websitequote on Node 22.22 or later. Run npm ci in the service and install the platform dependencies at the root. Copy .env.sample to a private .env and run npm start. Start the widget with npm run dev in widgets/websitequote. Production needs a same-origin reverse proxy for /websitequote/quotes and its subpaths to port 8096 over an HTTPS site. No browser runtime keys are needed. Keep authorization headers out of logs.

Use one service instance per private, persistent QUOTE_DATA folder. SQLite contains personal details. Restrict access to reviewers, back it up and define a retention policy. The customer browser stores a private bearer token for one current quote. Clearing browser storage loses online access. Keep the downloaded PDF for follow-up. Contact and notifications are manual. QUOTE_CONTRACT can point to the same contract served to the widget. Prices are calculated on the server and saved with the brief.

## Reviewer checklist

Run these commands in the service directory on the trusted server.

    npm run review -- list
    npm run review -- show REFERENCE
    npm run review -- approve REFERENCE --verified

Check the email, purpose, problem, approved content, website brief, palette, selected features and automatically inferred ReactEdge integration instructions, quoted price and scope. Check selected widgets are installed under widgets/ with their default contracts. Follow up by email for missing information before approval. For hosting, verify the registered domain, spelling, customer's control and agreement to the hosting terms. The automatic nameserver check only verifies delegation. Approval records the local OS username. No public approval endpoint exists.

## Payment and generation

Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET on the server, configure the checkout.session.completed webhook at /websitequote/quotes/payment and set QUOTE_RETURN_URL to the widget page. Start in test mode. The full quoted amount in GBP includes the starting fee and first year of any hosting. Annual renewals and refunds are handled separately. Configure BUILDER_URL, BUILDER_MODEL and BUILDER_TOKEN for a trusted HTTPS Chat Completions endpoint supporting JSON objects. Only the project purpose, problem, website brief, integration instructions, colours and selected widget IDs go into the prompt. Tell customers how their information will be used. Never include secrets in the brief.

A matching signed paid session moves the project into building. Each project directory contains a private prompt.json, index.html, registry.json and selected ReactEdge contract templates. Review the generated text, replace sample widget content, supply approved assets, build the selected widgets and mount the ReactEdge runtime at /reactedge-runtime.js. Check that the generated site works before delivery. Only the reviewed site and its public runtime assets belong on the public host. Keep prompt.json and the database private.

A reviewer supplies deployment credentials in the hosting provider's secret manager and deploys separately if hosting was purchased. Otherwise hand off the agreed deliverable. Only provide source access when included. Mark delivery manually. A failed or interrupted build is marked blocked for retry without another charge.

    npm run review -- retry REFERENCE
    npm run review -- delivered REFERENCE

## HTTP contract

- GET /websitequote/status reports service health.
- POST /websitequote/quotes accepts brief and total in pence, returning project and token.
- GET /websitequote/quotes and GET /websitequote/quotes/pdf require the bearer token.
- POST /websitequote/quotes/checkout requires the same token and returns the Stripe URL after approval.
- POST /websitequote/quotes/payment accepts signed Stripe notifications only.

Run npm test and npm run typecheck. Tests use temporary databases and simulated provider responses.
