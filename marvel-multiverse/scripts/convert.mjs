// Usage: npm run convert
// Reads data/MCU_Timeline_Spreadsheet.xlsx and writes src/data/events.json + meta.json.
// Edit the spreadsheet, re-run this, and the website picks up the changes.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as XLSX from 'xlsx';
import { transform } from './transform.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const input = process.argv[2] || path.join(root, 'data', 'MCU_Timeline_Spreadsheet.xlsx');
const outDir = path.join(root, 'src', 'data');

const wb = XLSX.read(fs.readFileSync(input), { type: 'buffer' });

const timelineSheet = wb.Sheets['Timeline'];
if (!timelineSheet) throw new Error('No sheet named "Timeline" found in ' + input);
const rows = XLSX.utils.sheet_to_json(timelineSheet, { defval: null });

const notesSheet = wb.Sheets['Notes'];
const notesRows = notesSheet
  ? XLSX.utils.sheet_to_json(notesSheet, { header: 1, defval: null }).map((r) => r[0])
  : [];

const { events, meta } = transform(rows, notesRows);

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'events.json'), JSON.stringify(events, null, 1));
fs.writeFileSync(path.join(outDir, 'meta.json'), JSON.stringify(meta, null, 2));

console.log(`✔ ${events.length} events written to src/data/events.json`);
