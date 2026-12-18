// Theme metadata for the picker and command palette.
// The actual color values live in index.css under [data-theme="..."].
export const themes = [
  { id: 'midnight', name: 'Midnight', note: 'Terminal green', swatch: ['#060809', '#3dff9a', '#22d3ee'] },
  { id: 'aurora', name: 'Aurora', note: 'Deep ocean blue', swatch: ['#050814', '#60a5fa', '#a78bfa'] },
  { id: 'ember', name: 'Ember', note: 'Warm dusk', swatch: ['#0d0907', '#ff7a45', '#ffc857'] },
  { id: 'synth', name: 'Synthwave', note: 'Neon violet', swatch: ['#0a0614', '#e879f9', '#2dd4bf'] },
  { id: 'paper', name: 'Paper', note: 'Light mode', swatch: ['#f6f4ef', '#0d7d4e', '#2563eb'] },
];

export const themeIds = themes.map((t) => t.id);
