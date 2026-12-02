// Verdant Valley — tuning: crops, seasons, economy, layout.
// One file, one job: every number the game balances on lives here.
export const CROPS = {
  radish:  { id: 'radish',  name: 'Radish',  days: 2, seedCost: 2, sell: 6,  leaf: '#e85d75', fruit: '#d6336c', stem: '#2f9e44', blurb: 'Quick and hardy' },
  carrot:  { id: 'carrot',  name: 'Carrot',  days: 3, seedCost: 3, sell: 10, leaf: '#f08c00', fruit: '#e8590c', stem: '#2f9e44', blurb: 'Steady earner' },
  tomato:  { id: 'tomato',  name: 'Tomato',  days: 5, seedCost: 5, sell: 18, leaf: '#c2255c', fruit: '#e03131', stem: '#2b8a3e', blurb: 'Summer favourite' },
  pumpkin: { id: 'pumpkin', name: 'Pumpkin', days: 7, seedCost: 8, sell: 30, leaf: '#e8590c', fruit: '#f08c00', stem: '#2b8a3e', blurb: 'Slow but rich' },
};
export const CROP_ORDER = ['radish', 'carrot', 'tomato', 'pumpkin'];

export const SEASONS = [
  { id: 'spring', name: 'Spring', firstDay: 1,  lastDay: 7,  featured: 'carrot',  skyTop: '#a8dcff', skyBot: '#eaf7ff', grass: '#79c94f', accent: '#ff8fa3' },
  { id: 'summer', name: 'Summer', firstDay: 8,  lastDay: 14, featured: 'tomato',  skyTop: '#7ec8ff', skyBot: '#dff3ff', grass: '#54b844', accent: '#ffb703' },
  { id: 'autumn', name: 'Autumn', firstDay: 15, lastDay: 21, featured: 'pumpkin', skyTop: '#ffd9a0', skyBot: '#fff3d6', grass: '#a9b545', accent: '#e8590c' },
  { id: 'winter', name: 'Winter', firstDay: 22, lastDay: 28, featured: 'radish',  skyTop: '#cfd8ea', skyBot: '#eef2f9', grass: '#8aa86b', accent: '#74c0fc' },
];

export const GRID_COLS = 4;
export const GRID_ROWS = 3;
export const TOTAL_DAYS = 28;
export const GOAL_COINS = 150;
export const START_COINS = 30;
export const START_SEEDS = { radish: 3, carrot: 2, tomato: 2, pumpkin: 1 };

export function seasonForDay(day) {
  for (const s of SEASONS) {
    if (day >= s.firstDay && day <= s.lastDay) return s;
  }
  return SEASONS[SEASONS.length - 1];
}

// A crop's sale price on a given day: double when it is the season's star.
export function salePrice(cropId, day) {
  const crop = CROPS[cropId];
  return seasonForDay(day).featured === cropId ? crop.sell * 2 : crop.sell;
}
