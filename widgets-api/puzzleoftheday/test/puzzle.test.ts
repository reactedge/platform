import assert from 'node:assert/strict';
import {once} from 'node:events';
import test from 'node:test';
import express from 'express';
import {initialiseApp} from '../src/lib/initilisers';
import {config} from '../src/config';
import {puzzleForDate} from '../src/model/puzzle';
import puzzles from '../src/model/puzzles.json' with {type: 'json'};

test('The catalogue contains playable French words with clues and hints', () => {
    assert.equal(puzzles.length, 21);
    for (const {word, clue, hint} of puzzles) {
        assert.match(word.toUpperCase(), /^[A-ZÀÂÆÇÉÈÊËÎÏÔŒÙÛÜŸ]{3,8}$/u);
        assert.ok(new Set(word).size > 1);
        assert.ok(clue.trim() && hint.trim());
    }
});

test('Calendar days rotate in order and wrap, including before 1970', () => {
    assert.deepEqual(puzzleForDate('1969-12-31'), puzzles.at(-1));
    assert.deepEqual(puzzleForDate('1970-01-01'), puzzles[0]);
    assert.deepEqual(puzzleForDate('1970-01-02'), puzzles[1]);
    assert.deepEqual(puzzleForDate('1970-01-22'), puzzles[0]);
});

test('HTTP service serves the same puzzle all day and rejects invalid dates', async context => {
    const app = express();
    await initialiseApp(app);
    const server = app.listen(0, '127.0.0.1');
    context.after(() => { server.close(); });
    await once(server, 'listening');
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const base = `http://127.0.0.1:${address.port}`;
    const status = await fetch(base + '/status');
    assert.deepEqual(await status.json(), {status: 'ok'});
    assert.ok(status.headers.has('x-ratelimit-limit'));

    const origin = config.frontendUrl.split(',')[0].trim();
    const url = base + '/puzzle?date=2024-02-29';
    const first = await fetch(url, {headers: {origin}});
    assert.equal(first.status, 200);
    assert.equal(first.headers.get('access-control-allow-origin'), origin);
    assert.ok(first.headers.has('x-ratelimit-limit'));
    const repeat = await fetch(url, {headers: {origin: 'https://other.example'}});
    assert.equal(repeat.headers.get('access-control-allow-origin'), null);
    assert.deepEqual(await repeat.json(), await first.json());

    for (const query of ['', 'date=tomorrow', 'date=2025-02-29', 'date=2024-02-01&date=2024-02-02']) {
        const response = await fetch(base + '/puzzle?' + query);
        assert.equal(response.status, 400);
        assert.deepEqual(await response.json(), {error: {code: 'invalid_date'}});
    }
});
