// Úprava hry z impnet.cz/www/pf2027: logo IMP+BRAVE, místo teček a pilulek lomítko „/“.
// Spuštění nad původním souborem: node src/patch-hra.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = path.join(ROOT, 'hra/index.html');
let s = fs.readFileSync(P, 'utf8');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(ROOT, 'img/imp-brave-logo.svg')).toString('base64');

const SL = '<span aria-hidden="true" class="text-[#a239b7]">/</span>';
const label = (color, inner, id = '') =>
  `<span${id ? ` id="${id}"` : ''} class="mono inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[.14em] ${color}">${inner}</span>`;

const rep = [
  // logo: IMPnet / BRAVE lockup místo PNG loga + pilulky „Be Brave · PF 2027“
  [/<img src="data:image\/png;base64,[^"]+" alt="IMPnet" width="196" height="54" class="h-8 w-auto sm:h-9">\s*<span class="pill hidden[^>]*>Be Brave · PF 2027<\/span>/,
   `<img src="${logo}" alt="IMPnet / BRAVE" width="271" height="48" class="h-8 w-auto sm:h-9">`],
  // stavový řádek: bez pilulky a tečky
  [/<div class="mono pill hidden items-center gap-2 border border-\[#3f3e3e\] bg-\[#1c1c1c\] px-3 py-1\.5 text-\[11px\] text-\[#bebebf\] md:flex">\s*<span id="statusDot" class="statusDot h-2 w-2 rounded-full bg-\[#ff4d6d\]"><\/span>\s*<span id="statusTxt">vanoce v2026\.12 · 5 chyb<\/span>\s*<\/div>/,
   `<div class="mono hidden items-center gap-2 text-[12px] text-[#bebebf] md:flex">
        <span id="statusDot" class="statusDot font-bold text-[#ff4d6d]" aria-hidden="true">/</span>
        <span id="statusTxt">vanoce v2026.12 / 5 chyb</span>
      </div>`],
  // štítek nad nadpisem
  [/<span id="badge" class="mono pill[^"]*">\s*<span class="h-1\.5 w-1\.5 rounded-full bg-current"><\/span><span id="badgeTxt">Kritická aktualizace k dispozici<\/span>\s*<\/span>/,
   label('text-[#ff8fa3]', `${SL}<span id="badgeTxt">Kritická aktualizace k dispozici</span>`, 'badge')],
  // štítek ve výsledné kartě
  [/<span class="mono pill inline-flex[^"]*"><span class="h-1\.5 w-1\.5 rounded-full bg-current"><\/span>Deploy successful · PF 2027<\/span>/,
   label('text-[#6fe08f]', `${SL}Deploy successful ${SL} PF 2027`)],
  // stav v JS
  ["'vanoce v2026.12 · ' + bugs", "'vanoce v2026.12 / ' + bugs"],
  ["'vanoce v2027.0 · 0 chyb ✓'", "'vanoce v2027.0 / 0 chyb ✓'"],
  ["$('#statusDot').style.background = bugs", "$('#statusDot').style.color = bugs"],
  // blikání lomítka místo pulzujícího stínu tečky
  ['@keyframes dot{0%{box-shadow:0 0 0 0 rgba(255,77,109,.6)}100%{box-shadow:0 0 0 8px rgba(255,77,109,0)}}',
   '@keyframes dot{0%,100%{opacity:1}50%{opacity:.25}}'],
  // texty se středovou tečkou
  ['>PF 2027 · BE BRAVE</text>', '>PF 2027 / BE BRAVE</text>'],
  ['IMPnet</a> · weby, aplikace a chytré systémy', 'IMPnet</a> / weby, aplikace a chytré systémy'],
  ["sub:'doporučeno · nulová latence'", "sub:'doporučeno / nulová latence'"],
  ['<title>Vánoce potřebují update! · PF 2027 · IMPnet</title>', '<title>Vánoce potřebují update! / PF 2027 / IMPnet</title>'],
  ['content="Vánoce potřebují update! · Be Brave"', 'content="Vánoce potřebují update! / Be Brave"'],
];
for (const [a, b] of rep) {
  const n = typeof a === 'string' ? s.split(a).length - 1 : (s.match(new RegExp(a.source, 'g')) || []).length;
  if (n !== 1) throw new Error(`${n}× ${String(a).slice(0, 80)}`);
  s = s.replace(a, () => b);
}
fs.writeFileSync(P, s);
console.log('hra ok');
