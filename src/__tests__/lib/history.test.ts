import { getHistory, saveToHistory } from '@/lib/history';

const item = (word: string, language = 'English') => ({
  word, language, description: `about ${word}`, timestamp: 1, completion: `**${word}**`
});
const words = () => getHistory().map(({ word }) => word);

describe('history', () => {
  beforeEach(() => localStorage.clear());

  it('puts the newest first and replaces repeats of a word', () => {
    ['Apple', 'Pear', 'apple'].forEach((word) => saveToHistory(item(word)));
    expect(words()).toEqual(['apple', 'Pear']);
  });

  it('keeps the same word in different languages', () => {
    saveToHistory(item('Animal'));
    saveToHistory(item('Animal', 'Spanish'));
    expect(words()).toHaveLength(2);
  });

  it('keeps the 50 most recent items', () => {
    for (let i = 0; i < 60; i++) saveToHistory(item(`word${i}`));
    expect(words()).toHaveLength(50);
    expect(words()[0]).toBe('word59');
  });

  it('treats corrupt data as empty', () => {
    localStorage.setItem('wordHistory', '{oops');
    expect(getHistory()).toEqual([]);
  });

  it('does not throw when storage is blocked', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const setItem = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => saveToHistory(item('Apple'))).not.toThrow();
    setItem.mockRestore();
    warn.mockRestore();
  });
});
