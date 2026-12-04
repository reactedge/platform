import {readFile} from 'node:fs/promises';
import type {VocabularyLevel, VocabularyWord} from './types';
import {RANK_CUTOFF_BY_LEVEL, VocabularyDataError} from './types';

export class WordStore {
    constructor(
        private readonly filePath: string,
        private readonly random: () => number = Math.random,
    ) {}

    async getRandomWord(level?: VocabularyLevel): Promise<VocabularyWord> {
        const records = await this.readRecords();
        const words = level === undefined
            ? records.map(validateWord)
            : wordsForLevel(records, level);
        const index = Math.min(Math.floor(this.random() * words.length), words.length - 1);
        return words[index];
    }

    private async readRecords(): Promise<readonly unknown[]> {
        let fileContents: string;
        try {
            fileContents = await readFile(this.filePath, 'utf8');
        } catch (error) {
            throw new VocabularyDataError(
                'unreadable',
                'Vocabulary data file could not be read.',
                {cause: error},
            );
        }

        let parsed: unknown;
        try {
            parsed = JSON.parse(fileContents);
        } catch (error) {
            throw new VocabularyDataError(
                'invalid',
                'Vocabulary data file must contain valid JSON.',
                {cause: error},
            );
        }

        if (!Array.isArray(parsed)) {
            throw new VocabularyDataError('invalid', 'Vocabulary data must be a JSON array.');
        }
        if (parsed.length === 0) {
            throw new VocabularyDataError('empty', 'Vocabulary data contains no words.');
        }

        return parsed;
    }
}

function wordsForLevel(records: readonly unknown[], level: VocabularyLevel): VocabularyWord[] {
    // In words.v2.json, rank 1 is the most frequent word.
    const cutoff = RANK_CUTOFF_BY_LEVEL[level];
    const eligibleWords = records.map((record, index) => ({
        word: validateWord(record, index),
        rank: readRank(record, index),
    })).filter(({rank}) => rank <= cutoff).map(({word}) => word);
    if (eligibleWords.length === 0) {
        throw new VocabularyDataError('empty', 'Vocabulary data contains no words for this level.');
    }
    return eligibleWords;
}

function readRank(value: unknown, index: number): number {
    if (!isRecord(value) || typeof value.rank !== 'number' ||
        !Number.isSafeInteger(value.rank) || value.rank < 1) {
        throw new VocabularyDataError(
            'invalid',
            `Vocabulary record at index ${index} must have a positive integer rank.`,
        );
    }
    return value.rank;
}

function validateWord(value: unknown, index: number): VocabularyWord {
    if (!isRecord(value) || !isNonEmptyString(value.english) || !isNonEmptyString(value.french)) {
        throw new VocabularyDataError(
            'invalid',
            `Vocabulary record at index ${index} must have non-empty english and french strings.`,
        );
    }
    return {english: value.english.trim(), french: value.french.trim()};
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0;
}
