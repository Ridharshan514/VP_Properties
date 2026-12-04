/**
 * Formal title-case formatter for property titles.
 *
 * Rules:
 *  - Capitalize the first letter of every word.
 *  - Keep small words (in, of, the, and, ...) lowercase UNLESS they are the
 *    first or last word.
 *  - Preserve all-caps acronyms of 2-4 letters (BOI, UN, USA, etc).
 *  - Capitalize after `-`, `/`, `(`.
 *
 * Apply onBlur and inside handleSubmit — never onChange (it breaks editing).
 */
const SMALL_WORDS = new Set([
  'in', 'of', 'the', 'and', 'for', 'with', 'at', 'on', 'to', 'a', 'an',
]);

const isAcronym = (word: string) =>
  /^[A-Z]{2,4}$/.test(word);

const capitalizeWord = (word: string) => {
  if (!word) return word;
  // Handle internal punctuation: split, capitalize each chunk, rejoin.
  return word
    .split(/([-/(])/g)
    .map((part) => {
      if (part === '-' || part === '/' || part === '(') return part;
      if (!part) return part;
      if (isAcronym(part)) return part;
      return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
    })
    .join('');
};

export function formatPropertyTitle(input: string): string {
  if (!input) return '';
  const words = input.split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';

  return words
    .map((word, idx) => {
      if (isAcronym(word)) return word;
      const lower = word.toLowerCase();
      const isFirstOrLast = idx === 0 || idx === words.length - 1;
      if (SMALL_WORDS.has(lower) && !isFirstOrLast) return lower;
      return capitalizeWord(word);
    })
    .join(' ');
}
