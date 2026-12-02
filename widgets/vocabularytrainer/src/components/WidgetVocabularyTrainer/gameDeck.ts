import type { VocabularyWord } from '../../services/vocabulary/word.ts';

export function createGameDeck(
    words: VocabularyWord[],
    cardsPerGame: number,
): VocabularyWord[] {
    const deck: VocabularyWord[] = [];
    while (deck.length < cardsPerGame) {
        const round = [...words];
        for (let index = round.length - 1; index > 0; index -= 1) {
            const swapIndex = Math.floor(Math.random() * (index + 1));
            [round[index], round[swapIndex]] = [round[swapIndex]!, round[index]!];
        }
        for (const word of round.slice(0, cardsPerGame - deck.length)) {
            deck.push(word);
        }
    }
    return deck;
}
