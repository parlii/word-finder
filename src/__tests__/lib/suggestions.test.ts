import { SUGGESTIONS, nextSuggestion } from '@/lib/suggestions';
import { MAX_DESCRIPTION_LENGTH } from '@/app/constants';

it('has at least 250 different suggestions that fit in the form', () => {
  expect(new Set(SUGGESTIONS).size).toBe(SUGGESTIONS.length);
  expect(SUGGESTIONS.length).toBeGreaterThanOrEqual(250);
  SUGGESTIONS.forEach((s) => expect(s.length).toBeLessThanOrEqual(MAX_DESCRIPTION_LENGTH));
});

it('uses every suggestion before repeating one', () => {
  const seen = SUGGESTIONS.map(() => nextSuggestion());
  expect(new Set(seen).size).toBe(SUGGESTIONS.length);
});
