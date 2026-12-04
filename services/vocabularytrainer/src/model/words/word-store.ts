import type {VocabularyLevel, VocabularyWord} from './types';
import {WordDataset} from './word-dataset';

export class WordStore {
    private readonly dataset: WordDataset;

    constructor(filePath: string, private readonly random: () => number = Math.random) {
        this.dataset = new WordDataset(filePath);
    }

    async getRandomWord(level?: VocabularyLevel): Promise<VocabularyWord> {
        const words = await this.dataset.readWords(level);
        const index = Math.min(Math.floor(this.random() * words.length), words.length - 1);
        return words[index];
    }
}
