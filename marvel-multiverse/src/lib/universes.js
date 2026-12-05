// One colour per "Universe" value in the spreadsheet.
// Add a line here if you add a new universe to the sheet.
export const UNIVERSE_COLORS = {
  MCU: '#e23636',
  'MCU - Netflix': '#b0263a',
  'MCU - ABC': '#3b82f6',
  'MCU - Hulu': '#22c55e',
  'MCU - Freeform': '#ec4899',
  Multiverse: '#a855f7',
  'X-verse': '#facc15',
  SSU: '#14b8a6',
  'Spider-Verse': '#f97316',
  LEGO: '#eab308',
};

export const colorFor = (universe) => UNIVERSE_COLORS[universe] || '#94a3b8';

// Picks the sync note from the spreadsheet's "Notes" tab that applies to an event.
export function syncNoteFor(event, notes) {
  const find = (word) => notes.find((n) => n.toLowerCase().includes(word.toLowerCase()) && /timeline/i.test(n));
  if (event.universe === 'SSU') return find('SSU');
  if (event.universe === 'Spider-Verse') return find('Spider-Verse');
  if (event.universe === 'X-verse') return find('X-Verse');
  if (event.designation === 'Earth-828') return find('Fantastic Four');
  if (/838/.test(event.designation || '')) return find('838');
  if (/Raimi|Webb|Amazing Spider-Man/i.test(event.title)) return find('Raimi');
  return null;
}
