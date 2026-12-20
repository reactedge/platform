---
name: openai-api-service
description: Add or maintain server-side OpenAI workflows in ReactEdge widget APIs, including prompt assets, structured outputs, dry runs and optional GitHub project delivery.
---

# OpenAI in widget APIs

Use the [Express service skill](../express-service/SKILL.md) for routes,
authentication and Operational Intelligence tracing. Apply the project delivery
section only when the requested output is a code repository.

## Prompt and output contract

- Inspect the existing service and the model's supported schema features. For
  Website Quote, see `widgets-api/websitequote/src/builder.ts` and
  `cdn/website/prompt.json` in that API. The asset follows Intent Discovery's
  `cdn/intent/` convention with a single unversioned instructions array.
- Keep reusable instructions in `cdn/<task>/prompt.json`. Validate the asset
  before use. Keep the generated request in a private per-job folder outside
  the CDN and publishable tree. Verify any persisted input against the approved
  request before sending. Never serve a customer brief as a shared prompt.
- Separate trusted instructions from a JSON user message containing only
  approved fields. Treat user input and model output as untrusted. Keep keys,
  payment identifiers, contact details and repository credentials out of prompts.
- Request a strict [structured output](https://developers.openai.com/api/docs/guides/structured-outputs)
  with bounded fields, explicit enums, required properties and closed objects.
  Use nullable properties where needed. Validate again locally, including
  cross-field rules such as one placement per selected widget.
- Use server-side credentials, a trusted HTTPS endpoint, a timeout and safe
  errors for refusals, incomplete responses, invalid JSON and provider failures.
  Record stages, elapsed time and results without logging raw prompts or keys.

## Website project delivery

1. Compile validated content and layout into a trusted template. The API owns
   paths, dependencies, JSX imports, workflows, commands and GitHub targets.
   Keep generated text in data files and render it as text.
2. Follow the florist project's layout using the sanitized
   `widgets-api/websitequote/templates/site/` template. Adapt `AGENTS.md`,
   project skills, selected widget contracts, lockfile and PR build workflow.
   Exclude client branding, credentials, private prompts and build caches.
3. Exercise the authenticated dry-run route with isolated data. Validate the
   generated project and run its CI commands in a disposable copy. Mock OpenAI
   and GitHub in routine tests. Keep dry runs free of payments, paid generation,
   publishing and deployment.
4. For authorized publication, verify the completed build and intended owner.
   Create a private repository or verify a previous provision by immutable ID.
   Clone it, stage only allowed files and push a review branch. Reject links,
   unexpected files and conflicting remote changes. Save the commit and pull
   request URL. On failure retry publication independently of generation.
5. Check the CI result and report any required configuration. Keep synthetic
   verification on a clearly labelled draft branch. Leave approval, merge and
   deployment to the authorized workflow.
