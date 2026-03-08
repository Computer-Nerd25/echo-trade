const BULLISH_WORDS = ['surge', 'beat', 'profit', 'up', 'rise', 'gain', 'soar', 'rally', 'strong', 'bullish'];
const BEARISH_WORDS = ['drop', 'miss', 'loss', 'down', 'fall', 'decline', 'plunge', 'weak', 'bearish'];

function countWords(text, words) {
  const lower = text.toLowerCase();
  return words.reduce((acc, w) => acc + (lower.includes(w) ? 1 : 0), 0);
}

export function useHypeMeter(headlines) {
  if (!headlines || headlines.length === 0) return 50;

  const last10 = headlines.slice(0, 10);
  let bullish = 0;
  let bearish = 0;

  last10.forEach((item) => {
    const text = [item.headline, item.summary].filter(Boolean).join(' ');
    bullish += countWords(text, BULLISH_WORDS);
    bearish += countWords(text, BEARISH_WORDS);
  });

  const total = bullish + bearish;
  if (total === 0) return 50;
  const score = Math.round((bullish / total) * 100);
  return Math.max(0, Math.min(100, score));
}
