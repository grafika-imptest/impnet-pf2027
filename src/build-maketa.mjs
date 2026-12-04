// Funkční maketa pro GitHub Pages: úvodní stránka = e-mail, jeho odkazy vedou na vstup/ (domek s dveřmi) → hra.
// Ostrá šablona pro rozesílku zůstává pf2027-email.html (odkazy na impnet.cz).
// Spuštění: node src/build-maketa.mjs → index.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let s = fs.readFileSync(path.join(ROOT, 'pf2027-email.html'), 'utf8');

const rep = [
  // vstup do hry: v maketě na náhled vstupní stránky, ve stejném okně
  [/<a href="https:\/\/www\.impnet\.cz\/vanocni-hra" target="_blank"/g, '<a href="vstup/"', 2],
  [/href="https:\/\/www\.impnet\.cz\/vanocni-hra"/g, 'href="vstup/"', 1], // VML tlačítko pro Outlook
  // oslovení: v maketě bez zástupného textu
  [/Dobrý den, <span style="color:#c76fdc;">\{\{osloveni\}\}<\/span>,/g, 'Dobrý den,', 1],
  [/href="\{\{odhlaseni_url\}\}"/g, 'href="#"', 1],
  // maketa se nemá indexovat
  [/<head>/g, '<head>\n<meta name="robots" content="noindex">', 1],
];
for (const [re, to, n] of rep) {
  const c = (s.match(re) || []).length;
  if (c !== n) throw new Error(`${c}× místo ${n}× ${re}`);
  s = s.replace(re, to);
}
fs.writeFileSync(path.join(ROOT, 'index.html'), s);
console.log('index.html ok (maketa: e-mail → vstup/ → hra)');
