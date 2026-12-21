// npm run widget: puts the "Character of the day" desktop widget into Rainmeter and turns it on.
// Install Rainmeter first (free, rainmeter.net). Run this again after you move the project folder.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const NAME = 'CharacterOfTheDay';
const home = os.homedir();

// where Rainmeter keeps its skins: its own settings file says, otherwise the usual places
const candidates = [];
const ini = path.join(process.env.APPDATA || path.join(home, 'AppData', 'Roaming'), 'Rainmeter', 'Rainmeter.ini');
if (fs.existsSync(ini)) {
  const m = fs.readFileSync(ini, 'utf8').replace(/^\uFEFF/, '').match(/^SkinPath=(.+)$/m);
  if (m) candidates.push(m[1].trim());
}
candidates.push(
  path.join(home, 'Documents', 'Rainmeter', 'Skins'),
  path.join(home, 'OneDrive', 'Documents', 'Rainmeter', 'Skins'),
  ...(process.env.OneDrive ? [path.join(process.env.OneDrive, 'Documents', 'Rainmeter', 'Skins')] : [])
);
const skins = candidates.find((p) => fs.existsSync(p));
if (!skins) {
  console.log('✖ Rainmeter isn’t installed yet (no Documents\\Rainmeter\\Skins folder).');
  console.log('  Install it from https://www.rainmeter.net, open it once, then run  npm run widget  again.');
  process.exit(1);
}

const from = path.join(root, 'widget', NAME);
const to = path.join(skins, NAME);
fs.cpSync(from, to, { recursive: true });
fs.writeFileSync(
  path.join(to, '@Resources', 'settings.inc'),
  `[Variables]\r\n; Where your website project is. Written by "npm run widget".\r\nProjectPath=${root}\r\n`
);
console.log(`✔ Widget copied to ${to}`);

// turn it on (Rainmeter starts if it isn't running)
const exe = [process.env.ProgramFiles, process.env['ProgramFiles(x86)']]
  .filter(Boolean)
  .map((p) => path.join(p, 'Rainmeter', 'Rainmeter.exe'))
  .find((p) => fs.existsSync(p));
if (exe) {
  spawn(exe, ['!RefreshApp'], { detached: true, stdio: 'ignore' }).unref();
  setTimeout(() => {
    spawn(exe, ['!ActivateConfig', NAME, `${NAME}.ini`], { detached: true, stdio: 'ignore' }).unref();
    console.log('✔ Widget turned on. Drag it wherever you like on your desktop.');
  }, 2500);
} else {
  console.log('  Now right-click the Rainmeter icon by the clock > Skins > CharacterOfTheDay > CharacterOfTheDay.ini');
}
