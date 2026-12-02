// Verdant Valley — staged gardens for the screenshots (?shot=1..4).
// Each state is built only through the game's own state model (newGame,
// setPlot and plain field values the rules produce), so every screenshot is a
// real render of the game's code, of a garden a player can actually reach.
import { newGame, setPlot } from './state.js';

export function stageShot(n) {
  const s = newGame(7);
  if (n === 1) {
    // Cover: Day 6, Spring — every growth stage on show, can in hand.
    s.day = 6; s.coins = 64; s.earned = 48;
    s.seeds = { radish: 2, carrot: 3, tomato: 1, pumpkin: 1 };
    s.harvested = { radish: 4, carrot: 2, tomato: 0, pumpkin: 0 };
    setPlot(s, 0, 'radish', 2, 1); setPlot(s, 1, 'carrot', 2, 2); setPlot(s, 2, 'tomato', 1, 2); setPlot(s, 3, 'pumpkin', 2, 1);
    setPlot(s, 4, 'carrot', 3, 0); setPlot(s, 5, 'radish', 1, 2); setPlot(s, 6, 'tomato', 3, 1); setPlot(s, 7, null, 0, 2);
    setPlot(s, 8, 'pumpkin', 4, 1); setPlot(s, 9, 'tomato', 5, 2); setPlot(s, 10, 'carrot', 1, 1); setPlot(s, 11, 'radish', 2, 0);
    s.selected = 'can'; s.hoverPlot = 6;
  } else if (n === 2) {
    // Planting: Day 3, Spring — sprouts everywhere, a carrot packet in hand.
    s.day = 3; s.coins = 41; s.earned = 12;
    s.seeds = { radish: 2, carrot: 4, tomato: 2, pumpkin: 1 };
    s.harvested = { radish: 2, carrot: 0, tomato: 0, pumpkin: 0 };
    setPlot(s, 0, 'radish', 2, 1); setPlot(s, 1, 'carrot', 1, 2); setPlot(s, 2, 'carrot', 1, 1); setPlot(s, 3, null, 0, 2);
    setPlot(s, 4, 'radish', 1, 0); setPlot(s, 5, 'tomato', 1, 2); setPlot(s, 6, null, 0, 1); setPlot(s, 7, 'carrot', 0, 2);
    setPlot(s, 8, null, 0, 0); setPlot(s, 9, 'radish', 0, 2); setPlot(s, 10, null, 0, 1); setPlot(s, 11, 'tomato', 0, 1);
    s.selected = 'carrot'; s.hoverPlot = 3;
  } else if (n === 3) {
    // Watering: Day 11, Summer — tomatoes rising, can in hand, wet soil.
    s.day = 11; s.coins = 88; s.earned = 86;
    s.seeds = { radish: 1, carrot: 2, tomato: 3, pumpkin: 0 };
    s.harvested = { radish: 4, carrot: 3, tomato: 1, pumpkin: 0 };
    setPlot(s, 0, 'tomato', 3, 2); setPlot(s, 1, 'tomato', 2, 2); setPlot(s, 2, 'pumpkin', 4, 1); setPlot(s, 3, 'carrot', 3, 0);
    setPlot(s, 4, 'tomato', 4, 2); setPlot(s, 5, 'pumpkin', 3, 2); setPlot(s, 6, 'carrot', 2, 1); setPlot(s, 7, 'tomato', 1, 2);
    setPlot(s, 8, 'pumpkin', 5, 1); setPlot(s, 9, 'carrot', 3, 2); setPlot(s, 10, 'tomato', 3, 1); setPlot(s, 11, null, 0, 2);
    s.selected = 'can'; s.hoverPlot = 4;
  } else {
    // Harvest: Day 18, Autumn — pumpkins and tomatoes mature, basket full.
    s.day = 18; s.coins = 142; s.earned = 138;
    s.seeds = { radish: 2, carrot: 1, tomato: 1, pumpkin: 2 };
    s.harvested = { radish: 6, carrot: 5, tomato: 3, pumpkin: 1 };
    setPlot(s, 0, 'pumpkin', 7, 1); setPlot(s, 1, 'tomato', 5, 0); setPlot(s, 2, 'pumpkin', 7, 2); setPlot(s, 3, 'carrot', 1, 1);
    setPlot(s, 4, 'tomato', 5, 1); setPlot(s, 5, 'pumpkin', 6, 2); setPlot(s, 6, 'carrot', 2, 0); setPlot(s, 7, 'tomato', 5, 2);
    setPlot(s, 8, 'pumpkin', 7, 1); setPlot(s, 9, 'carrot', 3, 1); setPlot(s, 10, 'tomato', 4, 2); setPlot(s, 11, 'pumpkin', 1, 0);
    s.selected = 'hand'; s.hoverPlot = 0;
  }
  return s;
}
