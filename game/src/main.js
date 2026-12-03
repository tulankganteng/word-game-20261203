// VOWEL HEIST — boot the game.
// A normal visit opens the title screen. `?shot=play` or `?shot=end`
// opens a staged state for the entry's screenshots (see shots.js).
// Restarting a heist builds a fresh game and a fresh renderer, so no
// state from the last heist can leak into the next one.

import { createGame, tick } from './game.js';
import { createRenderer } from './render.js';
import { shotParams, playOpening, playFullHeist } from './shots.js';
import { makeRng } from './random.js';

function boot() {
  const shot = shotParams();
  let game = createGame();
  if (shot && shot.shot !== 'start') {
    game = createGame({ rng: makeRng(shot.seed) });
    if (shot.shot === 'play') playOpening(game);
    if (shot.shot === 'end') playFullHeist(game);
  }

  const renderer = createRenderer(game, () => {
    // A fresh heist: new deck, new score, new hearts.
    window.location.href = window.location.pathname;
  });

  // The clock: game.js owns the rules, this interval only drives it.
  renderer.bindTick((dt) => {
    tick(game, dt);
  });

  if (shot) {
    renderer.freezeClock();
    if (shot.shot === 'start') {
      // Title only: render() would switch to the play screen, since a
      // fresh game is 'playing', so the title screen just shows as-is.
      renderer.show('title');
    } else {
      renderer.render();
    }
  } else {
    renderer.show('title');
  }
}

document.addEventListener('DOMContentLoaded', boot);
