import assert from 'node:assert/strict';
import {once} from 'node:events';
import type {Server} from 'node:http';
import {after, before, test} from 'node:test';
import express from 'express';
import {config} from '../src/config';
import {initialiseApp} from '../src/lib/initilisers';

const exercise = {
    level: 'advanced',
    story: 'Luc prépare son exposé.\nPersonne ne l’écoute.\nIl se tait.',
    answer: 'Que ressens-tu quand les autres discutent ?'
};
const evaluation = {
    painPoints: ['Luc se sent ignoré.'],
    feedback: 'Ta question lui permet de préciser sa difficulté.',
    accepted: true
};

let server: Server;
let url: string;
const calls: Request[] = [];
let providerResponse: Response;

before(async () => {
    config.openai.apiKey = 'dummy';
    config.frontendUrl = 'http://localhost:5173';
    const app = express();
    await initialiseApp(app, async (input, init) => {
        calls.push(new Request(input, init));
        return providerResponse;
    });
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const address = server.address();
    assert(address && typeof address !== 'string');
    url = 'http://127.0.0.1:' + address.port + '/v1/listenintent/evaluate';
});

after(() => server.close());

function submit(body: unknown) {
    return fetch(url, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(body)
    });
}

function completion(content: unknown) {
    return Response.json({choices: [{message: {content: JSON.stringify(content)}}]});
}

for (const [level, criterion] of [
    ['beginner', 'Accepte le choix'],
    ['intermediate', 'reformulation libre'],
    ['advanced', 'Refuse tout conseil']
]) {
    test('evaluates the story and answer for ' + level, async () => {
        const payload = {...exercise, level};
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
        assert(messages[0].content.includes(criterion));
        assert(!messages[0].content.includes(payload.answer));
        assert.equal(messages[1].role, 'user');
        assert.deepEqual(JSON.parse(messages[1].content), payload);
    });
}

test('returns coaching even for an unsuccessful attempt', async () => {
    const advice = {...evaluation, accepted: false, feedback: 'Évite de conseiller.'};
    providerResponse = completion(advice);
    const response = await submit({...exercise, answer: 'Tu devrais parler plus fort.'});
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
        completion({...evaluation, painPoints: []})
    ]) {
        providerResponse = invalid;
        const response = await submit(exercise);
        assert.equal(response.status, 502);
        assert(!(await response.text()).includes('secret'));
    }
});

test('permits JSON requests from the configured origin', async () => {
    const origin = 'http://localhost:5173';
    const response = await fetch(url, {
        method: 'OPTIONS',
        headers: {
            Origin: origin,
            'Access-Control-Request-Method': 'POST',
            'Access-Control-Request-Headers': 'content-type'
        }
    });
    assert.equal(response.headers.get('access-control-allow-origin'), origin);
    assert.match(response.headers.get('access-control-allow-headers')!, /Content-Type/i);
});

test('missing key disables evaluation', async () => {
    config.openai.apiKey = '';
    const count = calls.length;
    assert.equal((await submit(exercise)).status, 503);
    assert.equal(calls.length, count);
});
