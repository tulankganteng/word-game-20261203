# Vowel Heist — word-game-20261203

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tulankganteng/word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tulankganteng/word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Play it yourself with my code: https://make.fun/r/twyahdnw

A browser word game for make.fun's **"Build a Word Game People Want to Play"**
bounty. The Vowel Thief stole every A, E, I, O and U — restore the words,
catch the thief.

## The wordplay at its heart

You never type a consonant. Each word is shown with its consonants in place
and its vowels as empty slots — `C_M P_T_R` — and you type **only the vowels**,
one per slot, in order. The whole game is hearing the word inside its
skeleton: the category, the length and the consonants are the clues, and your
ear knows the word before your eyes do. A wrong set of vowels costs a heart;
the same word comes back and you try again.

## Rules

- 10 words per heist, 20 seconds per word, 3 hearts.
- Correct word: 10 points per letter + a time bonus (2 per second left).
  A streak of 3 or more adds +25.
- Words 5 and 10 are **VAULT words** (8+ letters) and pay **double**.
- Wrong vowels: lose a heart, streak resets, same word again.
- Time runs out: lose a heart, next word.
- **Hint (H):** reveals the next vowel, −15 points, 3 per heist.
- **Skip (S):** forfeits the word, keeps the heart, breaks the streak.
- Lose all 3 hearts and the thief escapes; finish all 10 words and the
  vowels are home. Final screen shows score, words saved, best streak,
  accuracy and a rank — from Vowel Intern to Legend of the Lost Vowels.

## Controls

- Keyboard: `A E I O U` fill the next empty slot, `Backspace` undoes one,
  `Enter` submits, `H` hint, `S` skip, `M` mute. `Enter` also starts the game.
- Mouse: click the big vowel keys under the tiles, or the Hint / Skip /
  Submit buttons.
- Sound: tiny synthesized WebAudio bleeps (no audio files). Mute with `M`
  or the sound button.

## Play it

No install, no network. Serve `game/` with any static server and open
`game/index.html` in desktop Chrome:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080/index.html
```

Screenshot states (deterministic, same seed every time) for the entry's
screenshots: `index.html?shot=start&seed=7` (title),
`index.html?shot=play&seed=7` (a heist in progress),
`index.html?shot=end&seed=7` (game over). The clock is frozen in shot mode.

## Files

- `game/index.html` — the page: title, play and game-over screens.
- `game/style.css` — all the look: midnight stakeout, amber lamplight.
- `game/src/game.js` — the rules: state machine, scoring, timer (no DOM).
- `game/src/words.js` — the word bank: ~120 hand-written words, 8 categories.
- `game/src/render.js` — everything the player sees and touches.
- `game/src/random.js` — seeded shuffle, so a seed always deals one heist.
- `game/src/audio.js` — WebAudio bleeps, synthesized, no files.
- `game/src/shots.js` — the fixed screenshot states.
- `game/src/main.js` — boot.
- `main.ts` — the hand-in: copies `game/` + `screenshots/` and writes
  `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — 3 JPEGs: title, a heist in progress, game over.

## Local test

- Logic test (Node, plays whole heists through `game.js`): 91 checks,
  all pass — perfect heist, wrong answers, hints, skips, timeouts,
  game-over paths, seeded decks.
- Browser test (headless Chromium via CDP): title / play / game-over all
  render with no console errors, typing fills blanks, submit gives readable
  feedback, hearts and hints update, no off-origin requests.
- Kit check: `makefun check` — see SUBMISSION.md (private notes, not pushed).
