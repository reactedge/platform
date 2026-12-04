import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {WordStore} from '../src/model/words/word-store';
import type {VocabularyLevel} from '../src/model/words/types';
import {VocabularyDataError} from '../src/model/words/types';

async function withWordsFile<T>(contents: string, action: (filePath: string) => Promise<T>): Promise<T> {
    const directory = await mkdtemp(path.join(os.tmpdir(), 'vocabularytrainer-'));
    const filePath = path.join(directory, 'words.json');
    try {
        await writeFile(filePath, contents, 'utf8');
        return await action(filePath);
    } finally {
        await rm(directory, {recursive: true, force: true});
    }
}

test('selects a random word and validates the complete data file', async () => {
    const data = JSON.stringify([
        {english: ' hello ', french: ' bonjour '},
        {english: 'goodbye', french: 'au revoir'},
    ]);
    await withWordsFile(data, async filePath => {
        const first = await new WordStore(filePath, () => 0).getRandomWord();
        const second = await new WordStore(filePath, () => 0.99).getRandomWord();
        assert.deepEqual(first, {english: 'hello', french: 'bonjour'});
        assert.deepEqual(second, {english: 'goodbye', french: 'au revoir'});
    });
});

test('reads file changes on every request without a process restart', async () => {
    await withWordsFile(JSON.stringify([{english: 'one', french: 'un'}]), async filePath => {
        const store = new WordStore(filePath);
        assert.deepEqual(await store.getRandomWord(), {english: 'one', french: 'un'});
        await writeFile(filePath, JSON.stringify([{english: 'two', french: 'deux'}]), 'utf8');
        assert.deepEqual(await store.getRandomWord(), {english: 'two', french: 'deux'});
    });
});

test('rejects empty, malformed and invalid vocabulary data', async t => {
    const cases = [
        {name: 'empty list', data: '[]', code: 'empty'},
        {name: 'invalid JSON', data: '{', code: 'invalid'},
        {name: 'invalid record', data: '[{"english":"hello","french":" "}]', code: 'invalid'},
    ] as const;
    for (const item of cases) {
        await t.test(item.name, async () => {
            await withWordsFile(item.data, async filePath => {
                await assert.rejects(
                    new WordStore(filePath).getRandomWord(),
                    error => error instanceof VocabularyDataError && error.code === item.code,
                );
            });
        });
    }
});

test('reports unreadable data files', async () => {
    await assert.rejects(
        new WordStore(path.join(os.tmpdir(), 'missing-vocabularytrainer-words.json')).getRandomWord(),
        error => error instanceof VocabularyDataError && error.code === 'unreadable',
    );
});

test('selects the first and last eligible record for each cumulative v2 level', async () => {
    const dataFile = new URL('../cdn/vocabularytrainer/words.v2.json', import.meta.url);
    const records: { english: string; french: string }[] = JSON.parse(await readFile(dataFile, 'utf8'));
    const first = new WordStore(fileURLToPath(dataFile), () => 0);
    const last = new WordStore(fileURLToPath(dataFile), () => 0.99999);
    const levels: [VocabularyLevel, number][] = [
        ['beginner', 250],
        ['intermediate', 600],
        ['advanced', records.length],
    ];

    for (const [level, cutoff] of levels) {
        const {english, french} = records[cutoff - 1];
        assert.deepEqual(await first.getRandomWord(level), {
            english: records[0].english.trim(),
            french: records[0].french.trim(),
        });
        assert.deepEqual(await last.getRandomWord(level), {english: english.trim(), french: french.trim()});
    }
});
