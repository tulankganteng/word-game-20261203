// VOWEL HEIST — everything the player sees and touches.
// Renders the game state into the page's three screens (title, play,
// game over) and turns keyboard and mouse input into game actions.
// The rules live in game.js; this file only shows them and listens.

import {
  VOWELS,
  WORDS_PER_HEIST,
  SECONDS_PER_WORD,
  blanksOf,
  currentWord,
  isVaultWord,
  rebuiltWord,
  skeletonOf,
  typeVowel,
  backspace,
  submit,
  useHint,
  skipWord,
  rankFor,
  accuracy,
} from './game.js';
import * as sfx from './audio.js';

const $ = (id) => document.getElementById(id);

export function createRenderer(game, onRestart) {
  const els = {
    title: $('screen-title'),
    play: $('screen-play'),
    over: $('screen-over'),
    hearts: $('hearts'),
    score: $('score'),
    streak: $('streak'),
    wordCount: $('word-count'),
    category: $('category'),
    vaultTag: $('vault-tag'),
    tiles: $('tiles'),
    timerFill: $('timer-fill'),
    timerText: $('timer-text'),
    message: $('message'),
    quip: $('quip'),
    hintsLeft: $('hints-left'),
    hintBtn: $('hint-btn'),
    skipBtn: $('skip-btn'),
    submitBtn: $('submit-btn'),
    startBtn: $('start-btn'),
    againBtn: $('again-btn'),
    titleBtn: $('title-btn'),
    muteBtn: $('mute-btn'),
    vowelKeys: $('vowel-keys'),
    finalScore: $('final-score'),
    finalRank: $('final-rank'),
    finalSolved: $('final-solved'),
    finalStreak: $('final-streak'),
    finalAccuracy: $('final-accuracy'),
    finalMessage: $('final-message'),
  };

  let frozen = false; // screenshot mode: no ticking clock

  function show(screen) {
    els.title.classList.toggle('hidden', screen !== 'title');
    els.play.classList.toggle('hidden', screen !== 'play');
    els.over.classList.toggle('hidden', screen !== 'over');
  }

  function heartsLine() {
    const full = '♥'.repeat(Math.max(0, game.hearts));
    const empty = '♡'.repeat(Math.max(0, 3 - game.hearts));
    return full + empty;
  }

  function renderTiles() {
    const word = currentWord(game).word;
    const skeleton = skeletonOf(word);
    const blanks = blanksOf(game);
    const blankAt = new Map(blanks.map((pos, i) => [pos, i]));
    els.tiles.innerHTML = '';
    skeleton.forEach((ch, pos) => {
      const tile = document.createElement('span');
      if (ch === null) {
        const slot = blankAt.get(pos);
        tile.className = 'tile blank';
        tile.textContent = game.filled[slot] || '';
        tile.dataset.slot = String(slot);
      } else {
        tile.className = 'tile given';
        tile.textContent = ch;
      }
      els.tiles.appendChild(tile);
    });
  }

  function render() {
    if (game.status === 'over') {
      show('over');
      els.finalScore.textContent = String(game.score);
      els.finalRank.textContent = rankFor(game.score, game.solved);
      els.finalSolved.textContent = `${game.solved} / ${WORDS_PER_HEIST}`;
      els.finalStreak.textContent = String(game.bestStreak);
      els.finalAccuracy.textContent = `${accuracy(game)}%`;
      els.finalMessage.textContent = game.message;
      return;
    }
    show('play');
    const word = currentWord(game);
    els.hearts.textContent = heartsLine();
    els.hearts.classList.toggle('low', game.hearts === 1);
    els.score.textContent = String(game.score);
    els.streak.textContent = game.streak >= 2 ? `🔥 x${game.streak}` : '—';
    els.wordCount.textContent = `Word ${game.index + 1} of ${WORDS_PER_HEIST}`;
    els.category.textContent = word.category;
    els.vaultTag.classList.toggle('hidden', !isVaultWord(game));
    renderTiles();
    const pct = Math.max(0, (game.timeLeft / SECONDS_PER_WORD) * 100);
    els.timerFill.style.width = `${pct}%`;
    els.timerFill.classList.toggle('danger', game.timeLeft <= 5);
    els.timerText.textContent = `${Math.ceil(game.timeLeft)}s`;
    els.message.textContent = game.message;
    els.message.className = `message ${game.messageKind}`;
    els.quip.textContent = game.quip ? `“${game.quip}”` : '';
    els.hintsLeft.textContent = String(game.hintsLeft);
    els.hintBtn.disabled = game.hintsLeft <= 0;
    els.submitBtn.disabled = game.filled.length < blanksOf(game).length;
    // The rebuilt word, for screen readers and for the eye: what the
    // player has put back together so far.
    els.play.setAttribute(
      'aria-label',
      `Word ${game.index + 1}: ${rebuiltWord(game)}, category ${word.category}`,
    );
  }

  function buildVowelKeys() {
    els.vowelKeys.innerHTML = '';
    VOWELS.forEach((letter) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vowel-key';
      btn.textContent = letter;
      btn.setAttribute('aria-label', `Type vowel ${letter}`);
      btn.addEventListener('click', () => {
        if (typeVowel(game, letter)) {
          sfx.blip();
          render();
        }
      });
      els.vowelKeys.appendChild(btn);
    });
  }

  function doSubmit() {
    const result = submit(game);
    if (!result.ok) return;
    if (result.correct) {
      if (result.vault) sfx.fanfare();
      else sfx.correct();
    } else {
      sfx.wrong();
    }
    if (game.status === 'over') sfx.gameOver(game.solved >= 7);
    render();
  }

  function doHint() {
    const result = useHint(game);
    if (result.ok) {
      sfx.blip();
      render();
    }
  }

  function doSkip() {
    if (skipWord(game).ok) render();
  }

  function onKey(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (els.title.classList.contains('hidden') === false) {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        els.startBtn.click();
      }
      return;
    }
    if (els.over.classList.contains('hidden') === false) {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        els.againBtn.click();
      }
      return;
    }
    if (key === 'Backspace') {
      event.preventDefault();
      if (backspace(game)) render();
      return;
    }
    if (key === 'Enter') {
      doSubmit();
      return;
    }
    const lower = key.toLowerCase();
    if (lower === 'h') {
      doHint();
      return;
    }
    if (lower === 's') {
      doSkip();
      return;
    }
    if (lower === 'm') {
      toggleMute();
      return;
    }
    if (VOWELS.includes(key.toUpperCase()) && key.length === 1) {
      if (typeVowel(game, key)) {
        sfx.blip();
        render();
      }
    }
  }

  function toggleMute() {
    const muted = sfx.toggleMute();
    els.muteBtn.textContent = muted ? '🔇 Sound: off' : '🔊 Sound: on';
  }

  function startClock() {
    if (frozen) return;
    window.setInterval(() => {
      if (game.status !== 'playing') return;
      if (els.play.classList.contains('hidden')) return;
      const before = Math.ceil(game.timeLeft);
      // The clock lives in game.js; this interval only drives it.
      const drive = window.__vowelHeistTick;
      if (typeof drive === 'function') drive(0.1);
      const after = Math.ceil(game.timeLeft);
      if (after !== before && after <= 5 && after > 0) sfx.tick();
      if (after !== before) render();
      if (game.status === 'over') {
        sfx.gameOver(game.solved >= 7);
        render();
      }
    }, 100);
  }

  // The tick callback main.js wires up (kept separate so shots mode can
  // freeze the clock without touching this file).
  function bindTick(fn) {
    window.__vowelHeistTick = fn;
  }

  function freezeClock() {
    frozen = true;
  }

  els.startBtn.addEventListener('click', () => {
    // From the game-over screen's "How to play" the title button leads
    // back here with a finished game: starting again must deal a fresh
    // heist instead of re-showing the old game-over screen.
    if (game.status === 'over') {
      onRestart();
      return;
    }
    show('play');
    render();
    startClock();
  });
  els.againBtn.addEventListener('click', () => onRestart());
  els.titleBtn.addEventListener('click', () => {
    show('title');
  });
  els.hintBtn.addEventListener('click', doHint);
  els.skipBtn.addEventListener('click', doSkip);
  els.submitBtn.addEventListener('click', doSubmit);
  els.muteBtn.addEventListener('click', toggleMute);
  document.addEventListener('keydown', onKey);

  buildVowelKeys();
  return { render, show, bindTick, freezeClock, startClock };
}
