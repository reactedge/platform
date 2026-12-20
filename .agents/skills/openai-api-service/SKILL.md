---
name: openai-api-service
description: Trace how a CDN prompt drives an OpenAI request and implement that flow in a ReactEdge TypeScript API, with structured outputs and optional GitHub project delivery.
---

# OpenAI in widget APIs

Use the [Express service skill](../express-service/SKILL.md) for routes,
authentication and Operational Intelligence tracing. Apply the project delivery
section only when the requested output is a code repository.

## Trace the prompt from asset to service result

Intent Discovery is a read-only Python reference. Use it to understand the
data flow. Implement the workflow in the target Express service using
TypeScript. No Python process, port of the engine or Python dependency is needed.

When available, inspect these files under `services/intent-engine/`:

1. Compare `cdn/intent/prompt.v7.json` with `app/config.py` and
   `app/services/cdn_loader/interpretation_prompt.py`. The loader fetches
   JSON from the configured `intent_prompt_url` with a timeout. The example
   filename does not determine the active URL.
2. Follow `app/routes/interpret.py` into `app/services/interpret.py`. Trace
   how the service selects the prompt, passes it and the input text to
   `call_model_with_cache`, then processes the result with `IntentEngine`.
3. Inspect `app/clients/openai_client.py`. The client joins the ordered
   `instructions` with newlines for the system message, sends the input text
   separately as the user message and parses the JSON response.

## Apply the pattern in TypeScript

- Choose the prompt source from trusted service configuration. A local
  `cdn/` directory is an asset layout. Remote loading requires a configured
  HTTPS URL, a timeout and an HTTP status check. Never accept a prompt URL
  from customer input. Validate the JSON before calling the model.
- Website Quote uses one local, unversioned `cdn/website/prompt.json` under
  `widgets-api/websitequote/`. In `src/model/build/builder.ts`, `instructions()`
  joins the array and `prompt()` pairs it with the approved brief.
  In `src/model/build/build.ts`,
  `build()` saves a private snapshot, verifies it with `readPrompt()` and
  calls `generate()`. Only a validated plan reaches the renderer.
- Test the connection with a mocked provider. Change an instruction in a
  fixture and verify the outgoing system message changes while the user
  payload stays the same. A missing or malformed asset must stop the call.
  If model responses are cached, include the prompt content in the cache key.

## Prompt and output contract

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
