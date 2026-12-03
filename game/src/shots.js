// VOWEL HEIST — fixed states for the entry's screenshots.
// `?shot=start` shows the title screen, `?shot=play` a heist in progress
// with feedback on screen, `?shot=end` the game-over screen. `&seed=N`
// picks the deck, so the same link always shows the same game. These
// states play by the same rules as a real heist (the same functions solve
// the words); main.js freezes the clock in shot mode, so a screenshot
// never depends on the second it was taken.

import { typeVowel, submit, WORDS_PER_HEIST } from './game.js';

export function shotParams() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot !== 'start' && shot !== 'play' && shot !== 'end') return null;
  const seed = Number.parseInt(params.get('seed') || '7', 10) || 7;
  return { shot, seed };
}

// Solve word 1 with its true vowels, then start word 2 and fill its
// first vowel slot, leaving the timer at 14 seconds.
export function playOpening(game) {
  const word1 = game.deck[0].word;
  for (const ch of word1) {
    if ('AEIOU'.includes(ch)) typeVowel(game, ch);
  }
  const first = submit(game);
  if (!first.ok || !first.correct) return false;
  const word2 = game.deck[game.index].word;
  for (const ch of word2) {
    if ('AEIOU'.includes(ch)) {
      typeVowel(game, ch);
      break;
    }
  }
  game.timeLeft = 14;
  game.message = `Correct! +${first.gain} points. The vowels are back where they belong.`;
  game.messageKind = 'good';
  return true;
}

// Play a whole heist by the rules and stop on the game-over screen:
// solve all 10 words, missing words 4 and 8 once first, so the final
// screen shows a real score, a real rank and a real accuracy.
export function playFullHeist(game) {
  const missAt = new Set([3, 7]);
  const alreadyMissed = new Set();
  let guard = 0;
  while (game.status === 'playing' && guard < 40) {
    guard += 1;
    const word = game.deck[game.index].word;
    const vowels = [...word].filter((ch) => 'AEIOU'.includes(ch));
    if (missAt.has(game.index) && !alreadyMissed.has(game.index)) {
      // A wrong set of vowels on purpose, once per marked word: swap
      // the first two, so the word comes back and gets solved properly.
      alreadyMissed.add(game.index);
      // A wrong set of vowels on purpose, once per marked word: change
      // the first vowel to a different one, so the set cannot be right.
      const attempt = vowels.slice();
      attempt[0] = vowels[0] === 'A' ? 'E' : 'A';
      attempt.forEach((v) => typeVowel(game, v));
      submit(game); // costs a heart; the same word comes back empty
      continue;
    }
    vowels.forEach((v) => typeVowel(game, v));
    submit(game);
  }
  return game.status === 'over';
}

export { WORDS_PER_HEIST };
