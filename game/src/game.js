// VOWEL HEIST — the game itself: a state machine with no DOM in it.
// The browser renders this state; Node can import this file and play a
// whole heist to test it. Keeping the rules here and the pixels elsewhere
// is what makes the game testable.
//
// THE WORDPLAY: the Vowel Thief stole every A, E, I, O and U. Each word is
// shown with its consonants in place and its vowels as empty slots. The
// player types ONLY vowels, one per slot, in order. Restoring the vowels
// restores the word. The category, the word's length and its consonant
// skeleton are the clues; a wrong set of vowels costs a heart.

import { WORDS, VAULT_WORDS, THIEF_QUIPS } from './words.js';
import { makeRng, shuffle, pickSome } from './random.js';

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];
export const WORDS_PER_HEIST = 10;
export const SECONDS_PER_WORD = 20;
export const START_HEARTS = 3;
export const HINTS_PER_HEIST = 3;
export const HINT_COST = 15;
export const VAULT_POSITIONS = [4, 9]; // word 5 and word 10 pay double

export function isVowel(ch) {
  return VOWELS.includes(ch);
}

// Positions of the vowels inside a word, e.g. COMPUTER -> [1, 5].
export function vowelPositions(word) {
  const out = [];
  for (let i = 0; i < word.length; i++) {
    if (isVowel(word[i])) out.push(i);
  }
  return out;
}

// The skeleton a player sees: consonants shown, vowels as blanks.
export function skeletonOf(word) {
  return word.split('').map((ch) => (isVowel(ch) ? null : ch));
}

export function rankFor(score, solved) {
  if (solved >= 10) return 'Legend of the Lost Vowels';
  if (score >= 1200) return 'Master Wordsmith';
  if (score >= 900) return 'Word Warden';
  if (score >= 600) return 'Vowel Detective';
  if (score >= 300) return 'Rookie Rescuer';
  return 'Vowel Intern';
}

// Deal a heist: 10 words, vault words (8+ letters) at positions 5 and 10.
export function dealHeist(rng) {
  const vaults = pickSome(VAULT_WORDS, VAULT_POSITIONS.length, rng);
  const rest = shuffle(
    WORDS.filter((entry) => !VAULT_WORDS.includes(entry)),
    rng,
  ).slice(0, WORDS_PER_HEIST - VAULT_POSITIONS.length);
  const deck = [];
  let vaultAt = 0;
  let restAt = 0;
  for (let i = 0; i < WORDS_PER_HEIST; i++) {
    if (VAULT_POSITIONS.includes(i)) deck.push(vaults[vaultAt++]);
    else deck.push(rest[restAt++]);
  }
  return deck;
}

export function createGame(options) {
  const opts = options || {};
  const rng = opts.rng || makeRng((Math.random() * 0xffffffff) >>> 0);
  const deck = opts.deck || dealHeist(rng);
  const game = {
    status: 'playing', // 'playing' | 'over'
    deck,
    index: 0,
    hearts: START_HEARTS,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    attempts: 0,
    hintsLeft: HINTS_PER_HEIST,
    hintsUsed: 0,
    skips: 0,
    timeLeft: SECONDS_PER_WORD,
    filled: [], // the vowels typed so far, in slot order
    message: 'The vowels are missing. Put them back!',
    messageKind: 'info', // 'info' | 'good' | 'bad'
    quip: '',
    lastGain: 0,
    rng,
  };
  return game;
}

export function currentWord(game) {
  return game.deck[game.index];
}

export function isVaultWord(game) {
  return VAULT_POSITIONS.includes(game.index);
}

export function blanksOf(game) {
  return vowelPositions(currentWord(game).word);
}

export function isComplete(game) {
  return game.filled.length >= blanksOf(game).length;
}

// The word as the player has rebuilt it so far (blanks shown as _).
export function rebuiltWord(game) {
  const word = currentWord(game).word;
  const blanks = blanksOf(game);
  const chars = word.split('');
  blanks.forEach((pos, i) => {
    chars[pos] = game.filled[i] || '_';
  });
  return chars.join('');
}

function nextWord(game) {
  game.index += 1;
  game.filled = [];
  game.timeLeft = SECONDS_PER_WORD;
  if (game.index >= game.deck.length) {
    game.status = 'over';
  }
}

function scoreFor(game, word, timeLeft) {
  const base = word.length * 10;
  const timeBonus = Math.ceil(timeLeft) * 2;
  let points = base + timeBonus;
  if (isVaultWord(game)) points *= 2;
  if (game.streak >= 3) points += 25; // hot streak bonus
  return points;
}

// Type one vowel into the next empty slot. Returns false when the key
// is not a vowel or every slot is already full.
export function typeVowel(game, letter) {
  if (game.status !== 'playing') return false;
  const upper = String(letter).toUpperCase();
  if (!isVowel(upper)) return false;
  if (isComplete(game)) return false;
  game.filled.push(upper);
  return true;
}

// Clear the last vowel typed.
export function backspace(game) {
  if (game.status !== 'playing') return false;
  if (game.filled.length === 0) return false;
  game.filled.pop();
  return true;
}

// Submit the filled vowels. A right set scores and moves on; a wrong set
// costs a heart and the same word comes back with empty slots.
export function submit(game) {
  if (game.status !== 'playing') return { ok: false, reason: 'over' };
  if (!isComplete(game)) return { ok: false, reason: 'incomplete' };
  const word = currentWord(game).word;
  const blanks = blanksOf(game);
  const right = blanks.every((pos, i) => game.filled[i] === word[pos]);
  game.attempts += 1;
  if (right) {
    const gain = scoreFor(game, word, game.timeLeft);
    game.score += gain;
    game.lastGain = gain;
    game.solved += 1;
    game.streak += 1;
    if (game.streak > game.bestStreak) game.bestStreak = game.streak;
    game.quip = THIEF_QUIPS[game.solved % THIEF_QUIPS.length];
    game.message = isVaultWord(game)
      ? `VAULT CRACKED! +${gain} points — double pay!`
      : `Correct! +${gain} points.`;
    game.messageKind = 'good';
    const wasVault = isVaultWord(game);
    nextWord(game);
    if (game.status === 'over') {
      game.message = `Heist complete! ${game.solved} of ${WORDS_PER_HEIST} words saved.`;
    }
    return { ok: true, correct: true, gain, vault: wasVault };
  }
  game.hearts -= 1;
  game.streak = 0;
  game.filled = [];
  game.lastGain = 0;
  if (game.hearts <= 0) {
    game.status = 'over';
    game.message = 'Out of hearts — the thief got away... this time.';
    game.messageKind = 'bad';
    return { ok: true, correct: false, gameOver: true };
  }
  game.message = 'Wrong vowels! A heart is gone — try the word again.';
  game.messageKind = 'bad';
  return { ok: true, correct: false, hearts: game.hearts };
}

// Reveal the next missing vowel for HINT_COST points. Fills the slot
// with the true vowel, so a hint can never make the answer wrong.
export function useHint(game) {
  if (game.status !== 'playing') return { ok: false, reason: 'over' };
  if (game.hintsLeft <= 0) return { ok: false, reason: 'no-hints' };
  const blanks = blanksOf(game);
  if (game.filled.length >= blanks.length) return { ok: false, reason: 'complete' };
  const word = currentWord(game).word;
  const pos = blanks[game.filled.length];
  game.filled.push(word[pos]);
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - HINT_COST);
  game.message = `Hint: the next vowel is ${word[pos]}. (−${HINT_COST} pts)`;
  game.messageKind = 'info';
  return { ok: true, letter: word[pos] };
}

// Give up on this word: no heart lost, but the streak breaks and the
// word counts as unsolved.
export function skipWord(game) {
  if (game.status !== 'playing') return { ok: false, reason: 'over' };
  game.skips += 1;
  game.streak = 0;
  game.message = `Skipped — the word was ${currentWord(game).word}.`;
  game.messageKind = 'info';
  nextWord(game);
  return { ok: true };
}

// Advance the clock by dt seconds. On zero, the word is lost: a heart
// goes and the next word comes up. Returns 'timeout' when that happens.
export function tick(game, dt) {
  if (game.status !== 'playing') return null;
  game.timeLeft = Math.max(0, game.timeLeft - dt);
  if (game.timeLeft <= 0) {
    game.hearts -= 1;
    game.streak = 0;
    game.filled = [];
    if (game.hearts <= 0) {
      game.status = 'over';
      game.message = "Time ran out on the last heart — the thief escaped.";
      game.messageKind = 'bad';
      return 'timeout-gameover';
    }
    game.message = `Time's up! The word was ${currentWord(game).word}. A heart is gone.`;
    game.messageKind = 'bad';
    nextWord(game);
    return 'timeout';
  }
  return null;
}

export function accuracy(game) {
  if (game.attempts === 0) return 100;
  return Math.round((game.solved / game.attempts) * 100);
}
