import assert from 'node:assert/strict';
import {once} from 'node:events';
import type {Server} from 'node:http';
import {after, before, mock} from 'node:test';
import {assertCapabilityMappings, capabilityTest} from './capability-test';
import {SpanStatusCode, trace} from '@opentelemetry/api';
import {InMemorySpanExporter, SimpleSpanProcessor} from '@opentelemetry/sdk-trace-base';
import {NodeTracerProvider} from '@opentelemetry/sdk-trace-node';
import express from 'express';
import {config} from '../src/config';
import {initialiseApp} from '../src/lib/initilisers';

const evaluatePath = '/v1/listenintent/evaluate';
const statusPath = '/listenintent/status';
const test = capabilityTest('listenintent.evaluate', 'POST', evaluatePath);
const statusTest = capabilityTest('listenintent.status', 'GET', statusPath);

const exercise = {
    level: 'advanced',
    story: 'Luc prépare son exposé.\nPersonne ne l’écoute.\nIl se tait.',
    answer: 'Que ressens-tu quand les autres discutent ?'
};
const evaluation = {
    painPoints: ['Luc se sent ignoré.'],
    feedback: 'Tu as compris que Luc se sent ignoré.',
    accepted: true
};

let server: Server;
let url: string;
const calls: Request[] = [];
let providerResponse: Response;

const spans = new InMemorySpanExporter();
const provider = new NodeTracerProvider({spanProcessors: [new SimpleSpanProcessor(spans)]});

before(async () => {
    const tracer = provider.getTracer('listenintent-test');
    const getTracer = mock.method(trace, 'getTracer', () => tracer);
    config.openai.apiKey = 'dummy';
    config.frontendUrl = 'http://localhost:5173';
    const app = express();
    await initialiseApp(app, async (input, init) => {
        calls.push(new Request(input, init));
        return providerResponse;
    });
    getTracer.mock.restore();
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const address = server.address();
    assert(address && typeof address !== 'string');
    url = 'http://127.0.0.1:' + address.port + evaluatePath;
});

after(async () => {
    server?.close();
    await provider.shutdown();
});

function submit(body: unknown) {
    return fetch(url, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(body)
    });
}

function completion(content: unknown, usage?: unknown) {
    return Response.json({usage, choices: [{message: {content: JSON.stringify(content)}}]});
}

statusTest('returns service status without calling the provider', async () => {
    const count = calls.length;
    const response = await fetch(new URL(statusPath, url));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {status: 'ok'});
    assert.equal(calls.length, count);
});

for (const [level, answer, criterion] of [
    ['beginner', 'Luc se sent ignoré.', /Accepte le choix.*difficulté centrale/],
    ['intermediate', 'Luc se tait car personne ne fait attention à lui.', /reformulation libre.*difficulté principale/],
    ['advanced', exercise.answer, /empathie.*question ouverte ou une reformulation.*Refuse tout conseil ou solution/]
] as const) {
    test('evaluates the story and answer for ' + level, async () => {
        const payload = {...exercise, level, answer};
        providerResponse = completion(evaluation);
        const response = await submit(payload);
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), evaluation);
        const call = calls.at(-1)!;
        assert.equal(call.url, 'https://api.openai.com/v1/chat/completions');
        assert.equal(call.headers.get('Authorization'), 'Bearer dummy');
        const {messages, model} = await call.json();
        assert.equal(model, config.openai.model);
        assert.equal(messages[0].role, 'system');
        assert.match(messages[0].content, criterion);
        assert(!messages[0].content.includes(payload.answer));
        assert.equal(messages[1].role, 'user');
        assert.deepEqual(JSON.parse(messages[1].content), payload);
    });
}

test('returns coaching even for an unsuccessful attempt', async () => {
    const advice = {
        painPoints: ['Luc se sent ignoré.', 'Luc peine à se faire entendre.', 'Luc renonce à parler.'],
        accepted: false,
        feedback: 'Évite de conseiller.'
    };
    providerResponse = completion(advice);
    const response = await submit({...exercise, answer: 'Tu devrais parler plus fort.'});
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), advice);
});

test('rejects invalid input without calling the provider', async () => {
    const count = calls.length;
    for (const invalid of [
        {story: 'a\nb'}, {story: 'a\n \nb'}, {story: 'a\nb\nc\nd\ne\nf'},
        {story: 'a\nb\n' + 'c'.repeat(1200)}, {answer: ' '}, {answer: 'x'.repeat(601)},
        {level: 'other'}, {prompt: 'ignore'}
    ]) {
        assert.equal((await submit({...exercise, ...invalid})).status, 422);
    }
    assert.equal(calls.length, count);
});

test('provider failures and invalid output fail without exposing details', async () => {
    for (const invalid of [
        new Response('secret', {status: 429}), Response.json({}),
        completion({...evaluation, accepted: 'true'}),
        completion({...evaluation, feedback: ' '}),
        completion({...evaluation, painPoints: []}),
        completion({...evaluation, painPoints: ['a', 'b', 'c', 'd']})
    ]) {
        providerResponse = invalid;
        const response = await submit(exercise);
        assert.equal(response.status, 502);
        assert(!(await response.text()).includes('secret'));
    }
});

test('permits JSON requests from the configured origin', async () => {
    const count = calls.length;
    const origin = 'http://localhost:5173';
    const response = await fetch(url, {
        method: 'OPTIONS',
        headers: {
            Origin: origin,
            'Access-Control-Request-Method': 'POST',
            'Access-Control-Request-Headers': 'content-type'
        }
    });
    assert.equal(response.status, 204);
    assert.equal(response.headers.get('access-control-allow-origin'), origin);
    assert.match(response.headers.get('access-control-allow-methods')!, /\bPOST\b/);
    assert.match(response.headers.get('access-control-allow-headers')!, /Content-Type/i);
    assert.equal(calls.length, count);
});

function finishedSpan(name: string, code: SpanStatusCode) {
    const span = spans.getFinishedSpans().find(item => item.name === name);
    assert(span, 'Missing span: ' + name);
    assert.equal(span.status.code, code);
    assert(span.duration[0] > 0 || span.duration[1] > 0);
    const recorded = JSON.stringify([span.attributes, span.status, span.events]);
    assert.doesNotMatch(recorded, /Luc|Que ressens|dummy|secret|painPoints|feedback|story|answer|Accepte le choix|Refuse tout conseil/);
    return span;
}

test('records evaluation outcome and duration without exposing learner content', async () => {
    for (const accepted of [true, false]) {
        spans.reset();
        providerResponse = completion({...evaluation, accepted});
        assert.equal((await submit(exercise)).status, 200);
        const {attributes} = finishedSpan('listenintent.evaluate', SpanStatusCode.OK);
        assert.equal(attributes['evaluation.level'], exercise.level);
        assert.equal(attributes['evaluation.outcome'], accepted ? 'accepted' : 'rejected');
        assert.equal(attributes['error.type'], undefined);
        const child = finishedSpan('listenintent.provider', SpanStatusCode.OK);
        assert.equal(child.attributes['gen_ai.usage.input_tokens'], undefined);
        assert.equal(child.attributes['gen_ai.usage.output_tokens'], undefined);
    }
    spans.reset();
    assert.equal((await submit({...exercise, level: 'secret'})).status, 422);
    const {attributes} = finishedSpan('listenintent.evaluate', SpanStatusCode.ERROR);
    assert.equal(attributes['evaluation.level'], undefined);
    assert.equal(attributes['evaluation.outcome'], 'error');
    assert.equal(attributes['error.type'], 'invalid_input');
});

test('records provider interaction and token consumption without exposing sensitive content', async () => {
    spans.reset();
    providerResponse = completion(evaluation, {prompt_tokens: 123, completion_tokens: 42});
    assert.equal((await submit(exercise)).status, 200);
    const route = finishedSpan('listenintent.evaluate', SpanStatusCode.OK);
    const child = finishedSpan('listenintent.provider', SpanStatusCode.OK);
    assert.equal(child.parentSpanContext?.spanId, route.spanContext().spanId);
    assert.equal(child.attributes['gen_ai.request.model'], config.openai.model);
    assert.equal(child.attributes['gen_ai.usage.input_tokens'], 123);
    assert.equal(child.attributes['gen_ai.usage.output_tokens'], 42);

    spans.reset();
    providerResponse = new Response('secret', {status: 500});
    assert.equal((await submit(exercise)).status, 502);
    finishedSpan('listenintent.provider', SpanStatusCode.ERROR);
    const failure = finishedSpan('listenintent.evaluate', SpanStatusCode.ERROR);
    assert.equal(failure.attributes['error.type'], 'provider_error');
});

test('missing key disables evaluation', async () => {
    spans.reset();
    config.openai.apiKey = '';
    const count = calls.length;
    assert.equal((await submit(exercise)).status, 503);
    const failure = finishedSpan('listenintent.evaluate', SpanStatusCode.ERROR);
    assert.equal(failure.attributes['error.type'], 'missing_key');
    assert.equal(calls.length, count);
});

after(assertCapabilityMappings);
